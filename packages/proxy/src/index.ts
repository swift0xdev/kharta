import { createHash } from "node:crypto";
import { createServer, type IncomingMessage, type Server } from "node:http";
import { redactPII, rehydratePII, type PiiKind } from "@kharta/ma-standards";

export interface AuditChainRecord {
  seq: number;
  ts: string;
  method: string;
  path: string;
  matchCount: number;
  kinds: PiiKind[];
  prevHash: string;
  hash: string;
}

/**
 * Tamper-evident SHA-256 hash-chained audit log.
 * Records ONLY metadata (counts, kinds, hashes) — never raw PII values.
 */
export class HashChainedAuditLog {
  private readonly records: AuditChainRecord[] = [];
  private prevHash = "0".repeat(64);

  append(method: string, path: string, matchCount: number, kinds: readonly PiiKind[]): AuditChainRecord {
    const seq = this.records.length + 1;
    const ts = new Date().toISOString();
    const sortedKinds = [...new Set(kinds)].sort();
    const payload = JSON.stringify({ seq, ts, method, path, matchCount, kinds: sortedKinds, prevHash: this.prevHash });
    const hash = createHash("sha256").update(payload).digest("hex");
    const rec: AuditChainRecord = {
      seq,
      ts,
      method,
      path,
      matchCount,
      kinds: sortedKinds,
      prevHash: this.prevHash,
      hash,
    };
    this.prevHash = hash;
    this.records.push(rec);
    return rec;
  }

  entries(): readonly AuditChainRecord[] {
    return this.records;
  }

  verify(): boolean {
    let expectedPrev = "0".repeat(64);
    for (const r of this.records) {
      if (r.prevHash !== expectedPrev) return false;
      const payload = JSON.stringify({
        seq: r.seq,
        ts: r.ts,
        method: r.method,
        path: r.path,
        matchCount: r.matchCount,
        kinds: r.kinds,
        prevHash: r.prevHash,
      });
      const calc = createHash("sha256").update(payload).digest("hex");
      if (calc !== r.hash) return false;
      expectedPrev = r.hash;
    }
    return true;
  }
}

/**
 * Sliding holdback rehydrator capable of restoring `<MA_KIND_N>` tokens even when
 * an upstream SSE stream splits a placeholder across arbitrary chunk boundaries.
 */
export class StreamRehydrator {
  private pending = "";
  private readonly maxTokenLen: number;

  constructor(private readonly vault: Record<string, string>) {
    this.maxTokenLen = Object.keys(vault).reduce((m, k) => Math.max(m, k.length), 16);
  }

  push(chunk: string): string {
    const combined = this.pending + chunk;
    const lastOpen = combined.lastIndexOf("<MA_");
    if (lastOpen !== -1 && combined.indexOf(">", lastOpen) === -1 && combined.length - lastOpen <= this.maxTokenLen + 4) {
      const safePart = combined.slice(0, lastOpen);
      this.pending = combined.slice(lastOpen);
      return rehydratePII(safePart, this.vault);
    }
    // Check partial `<` / `<M` / `<MA` tail at end of chunk
    const tailMatch = /<(?:M(?:A(?:_)?)?)?$/.exec(combined);
    if (tailMatch) {
      const cut = tailMatch.index;
      this.pending = combined.slice(cut);
      return rehydratePII(combined.slice(0, cut), this.vault);
    }
    this.pending = "";
    return rehydratePII(combined, this.vault);
  }

  flush(): string {
    const out = rehydratePII(this.pending, this.vault);
    this.pending = "";
    return out;
  }
}

/** Recursively redact all string values inside a JSON payload while preserving a shared token vault. */
export function redactJsonPayload(value: unknown): {
  sanitized: unknown;
  vault: Record<string, string>;
  matchCount: number;
  kinds: PiiKind[];
} {
  const globalVault: Record<string, string> = {};
  const reverse = new Map<string, string>();
  const counters: Partial<Record<PiiKind, number>> = {};
  const kinds: PiiKind[] = [];
  let matchCount = 0;

  const walk = (node: unknown): unknown => {
    if (typeof node === "string") {
      const res = redactPII(node);
      if (res.matches.length === 0) return node;
      let rewritten = res.redacted;
      for (const [localTok, raw] of Object.entries(res.vault)) {
        const m = /^<MA_([A-Z_]+)_\d+>$/.exec(localTok);
        const kind = (m?.[1] ?? "EMAIL") as PiiKind;
        const revKey = `${kind}:${raw}`;
        let stableTok = reverse.get(revKey);
        if (!stableTok) {
          counters[kind] = (counters[kind] ?? 0) + 1;
          stableTok = `<MA_${kind}_${counters[kind]}>`;
          reverse.set(revKey, stableTok);
          globalVault[stableTok] = raw;
        }
        rewritten = rewritten.split(localTok).join(stableTok);
      }
      matchCount += res.matches.length;
      for (const mt of res.matches) kinds.push(mt.kind);
      return rewritten;
    }
    if (Array.isArray(node)) return node.map(walk);
    if (node && typeof node === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
        out[k] = walk(v);
      }
      return out;
    }
    return node;
  };

  return { sanitized: walk(value), vault: globalVault, matchCount, kinds };
}

function readRawBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

export interface PrivacyProxyOptions {
  upstreamBaseUrl: string;
  auditLog?: HashChainedAuditLog;
}

/**
 * Create a local HTTP reverse-proxy protecting outbound LLM requests under CNDP Loi 09-08.
 * Supports both JSON responses and chunked SSE streams.
 */
export function createPrivacyProxy(options: PrivacyProxyOptions): {
  server: Server;
  auditLog: HashChainedAuditLog;
} {
  const auditLog = options.auditLog ?? new HashChainedAuditLog();
  const base = options.upstreamBaseUrl.replace(/\/+$/, "");

  const server = createServer(async (req, res) => {
    try {
      const reqPath = req.url ?? "/";
      if (reqPath === "/__kharta/audit") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ chainValid: auditLog.verify(), records: auditLog.entries() }, null, 2));
        return;
      }

      const rawBody = await readRawBody(req);
      let vault: Record<string, string> = {};
      let outboundBody = rawBody;

      if (rawBody && String(req.headers["content-type"] ?? "").includes("application/json")) {
        const parsed = JSON.parse(rawBody);
        const red = redactJsonPayload(parsed);
        outboundBody = JSON.stringify(red.sanitized);
        vault = red.vault;
        auditLog.append(req.method ?? "POST", reqPath, red.matchCount, red.kinds);
      }

      const fwdHeaders: Record<string, string> = {
        "Content-Type": String(req.headers["content-type"] ?? "application/json"),
      };
      if (req.headers.authorization) fwdHeaders.Authorization = String(req.headers.authorization);

      const upstreamRes = await fetch(`${base}${reqPath}`, {
        method: req.method ?? "POST",
        headers: fwdHeaders,
        ...(req.method === "GET" || req.method === "HEAD" ? {} : { body: outboundBody }),
      });

      const contentType = upstreamRes.headers.get("content-type") ?? "application/json";
      res.setHeader("Content-Type", contentType);
      res.setHeader("X-Kharta-PII-Tokens", String(Object.keys(vault).length));

      if (contentType.includes("text/event-stream") && upstreamRes.body) {
        res.writeHead(upstreamRes.status);
        const rehydrator = new StreamRehydrator(vault);
        const decoder = new TextDecoder();
        const reader = upstreamRes.body.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const text = decoder.decode(value, { stream: true });
          const clean = rehydrator.push(text);
          if (clean) res.write(clean);
        }
        const tail = rehydrator.flush();
        if (tail) res.write(tail);
        res.end();
        return;
      }

      const text = await upstreamRes.text();
      res.writeHead(upstreamRes.status);
      res.end(rehydratePII(text, vault));
    } catch (err) {
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
    }
  });

  return { server, auditLog };
}

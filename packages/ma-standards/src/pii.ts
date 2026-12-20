import { validateCin } from "./cin.js";
import { validateIce } from "./ice.js";
import { parseMoroccanPhone } from "./phone.js";
import { validateMoroccanIban, validateRib } from "./rib.js";

export type PiiKind = "RIB" | "IBAN_MA" | "ICE" | "CIN" | "PHONE_MA" | "EMAIL";

export interface PiiMatch {
  kind: PiiKind;
  value: string;
  start: number;
  end: number;
  confidence: number;
  contextMatched: boolean;
}

export interface RedactionResult {
  redacted: string;
  matches: PiiMatch[];
  vault: Record<string, string>;
}

const CONTEXT_RE: Record<PiiKind, RegExp> = {
  RIB: /\b(rib|relev[eé]|compte|bancaire|virement|banque|bank|حساب|بنكي|الريب)\b/i,
  IBAN_MA: /\b(iban|swift|bic|virement|آيبان)\b/i,
  ICE: /\b(ice|identifiant|entreprise|soci[eé]t[eé]|facture|tax|شركة|ضريب)\b/i,
  CIN: /\b(cin|cnie|carte|identit[eé]|bita9a|wataniya|بطاقة|الوطنية|هوية|رقم البطاقة)\b/i,
  PHONE_MA: /\b(t[eé]l|phone|gsm|num[eé]ro|whatsapp|call|appeler|هاتف|تيليفون|نمرة|nemra|رقم)\b/i,
  EMAIL: /@/,
};

function hasNearbyContext(text: string, start: number, end: number, kind: PiiKind): boolean {
  const winStart = Math.max(0, start - 48);
  const winEnd = Math.min(text.length, end + 32);
  return CONTEXT_RE[kind].test(text.slice(winStart, winEnd));
}

function overlaps(a: PiiMatch, b: { start: number; end: number }): boolean {
  return a.start < b.end && a.end > b.start;
}

/**
 * Deterministic CNDP Loi 09-08 scanner detecting Moroccan personal & banking identifiers
 * with mathematical checksum checks and Arabic/French/Darija context scoring.
 */
export function scanMoroccanPII(text: string): PiiMatch[] {
  const found: PiiMatch[] = [];
  const pushIfFree = (m: PiiMatch) => {
    if (!found.some((existing) => overlaps(existing, m))) {
      found.push(m);
    }
  };

  // 1. Moroccan IBAN (28 chars)
  const ibanRe = /\bMA\d{2}[\s-]?(?:\d{4}[\s-]?){5}\d{4}\b/gi;
  for (const m of text.matchAll(ibanRe)) {
    const start = m.index!;
    const end = start + m[0].length;
    const valid = validateMoroccanIban(m[0]).valid;
    if (valid) {
      pushIfFree({ kind: "IBAN_MA", value: m[0], start, end, confidence: 0.99, contextMatched: true });
    }
  }

  // 2. Moroccan RIB (24 digits, optionally grouped)
  const ribRe = /(?<!\d)\d{3}[\s-]?\d{3}[\s-]?\d{16}[\s-]?\d{2}(?!\d)/g;
  for (const m of text.matchAll(ribRe)) {
    const start = m.index!;
    const end = start + m[0].length;
    const check = validateRib(m[0]);
    const ctx = hasNearbyContext(text, start, end, "RIB");
    if (check.valid || ctx) {
      pushIfFree({
        kind: "RIB",
        value: m[0],
        start,
        end,
        confidence: check.valid ? 0.98 : 0.72,
        contextMatched: ctx,
      });
    }
  }

  // 3. Moroccan ICE (15 digits)
  const iceRe = /(?<!\d)\d{9}[\s-]?\d{4}[\s-]?\d{2}(?!\d)/g;
  for (const m of text.matchAll(iceRe)) {
    const start = m.index!;
    const end = start + m[0].length;
    const check = validateIce(m[0]);
    const ctx = hasNearbyContext(text, start, end, "ICE");
    if (check.valid || ctx) {
      pushIfFree({
        kind: "ICE",
        value: m[0],
        start,
        end,
        confidence: check.valid ? 0.95 : 0.7,
        contextMatched: ctx,
      });
    }
  }

  // 4. Moroccan Phone (+212 / 00212 / 05 / 06 / 07)
  const phoneRe = /(?:\+|00)212[\s.-]?[567](?:[\s.-]?\d){8}\b|\b0[567](?:[\s.-]?\d){8}\b/g;
  for (const m of text.matchAll(phoneRe)) {
    const start = m.index!;
    const end = start + m[0].length;
    if (parseMoroccanPhone(m[0]).valid) {
      const ctx = hasNearbyContext(text, start, end, "PHONE_MA");
      pushIfFree({
        kind: "PHONE_MA",
        value: m[0],
        start,
        end,
        confidence: ctx ? 0.97 : 0.88,
        contextMatched: ctx,
      });
    }
  }

  // 5. Email
  const emailRe = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  for (const m of text.matchAll(emailRe)) {
    const start = m.index!;
    pushIfFree({
      kind: "EMAIL",
      value: m[0],
      start,
      end: start + m[0].length,
      confidence: 0.99,
      contextMatched: true,
    });
  }

  // 6. Moroccan CIN / CNIE (require known issuing series or nearby CIN context to suppress phrases like "on 2026")
  const cinRe = /\b([A-Za-z]{1,2}\s?\d{4,7})\b/g;
  for (const m of text.matchAll(cinRe)) {
    const start = m.index!;
    const end = start + m[0].length;
    const res = validateCin(m[0]);
    if (!res.valid) continue;
    const ctx = hasNearbyContext(text, start, end, "CIN");
    const hasSpace = /\s/.test(m[0]);
    const knownSeries = res.regionHint !== null;
    if ((ctx && (!hasSpace || knownSeries)) || (knownSeries && !hasSpace && res.series!.length === 2)) {
      pushIfFree({
        kind: "CIN",
        value: m[0],
        start,
        end,
        confidence: ctx ? 0.95 : 0.8,
        contextMatched: ctx,
      });
    }
  }

  return found.sort((a, b) => a.start - b.start);
}

/**
 * Replace detected Moroccan PII with deterministic reversible tokens (`<MA_RIB_1>`, etc.).
 * Keeps a vault map so local clients can re-hydrate LLM responses without exposing customer data.
 */
export function redactPII(text: string): RedactionResult {
  const matches = scanMoroccanPII(text);
  const vault: Record<string, string> = {};
  const valueToToken = new Map<string, string>();
  const counters: Partial<Record<PiiKind, number>> = {};

  let out = "";
  let cursor = 0;
  for (const m of matches) {
    out += text.slice(cursor, m.start);
    const cacheKey = `${m.kind}:${m.value}`;
    let token = valueToToken.get(cacheKey);
    if (!token) {
      const next = (counters[m.kind] ?? 0) + 1;
      counters[m.kind] = next;
      token = `<MA_${m.kind}_${next}>`;
      valueToToken.set(cacheKey, token);
      vault[token] = m.value;
    }
    out += token;
    cursor = m.end;
  }
  out += text.slice(cursor);
  return { redacted: out, matches, vault };
}

/** Restore original values from a vault produced by `redactPII`. */
export function rehydratePII(redactedText: string, vault: Record<string, string>): string {
  let out = redactedText;
  for (const [token, raw] of Object.entries(vault)) {
    out = out.split(token).join(raw);
  }
  return out;
}

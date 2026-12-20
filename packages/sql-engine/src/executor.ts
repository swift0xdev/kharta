import { haversineKm } from "@kharta/core";
import { encodeGeoHash, writeCsv } from "@kharta/formats";
import { parseSql, type Expr, type SelectStatement } from "./parser.js";

export type SqlRow = Record<string, unknown>;
export type SqlDatabase = Record<string, readonly SqlRow[]>;

export interface SqlQueryResult {
  columns: string[];
  rows: SqlRow[];
  rowCount: number;
  elapsedMs: number;
  table: string;
}

const AGG_FNS = new Set(["COUNT", "SUM", "AVG", "MIN", "MAX"]);

function hasAggregate(expr: Expr): boolean {
  switch (expr.kind) {
    case "call":
      return AGG_FNS.has(expr.fn) || expr.args.some(hasAggregate);
    case "binary":
      return hasAggregate(expr.left) || hasAggregate(expr.right);
    case "unary":
      return hasAggregate(expr.expr);
    case "in":
      return hasAggregate(expr.expr) || expr.list.some(hasAggregate);
    case "between":
      return hasAggregate(expr.expr) || hasAggregate(expr.low) || hasAggregate(expr.high);
    case "isNull":
      return hasAggregate(expr.expr);
    case "like":
      return hasAggregate(expr.expr) || hasAggregate(expr.pattern);
    default:
      return false;
  }
}

function getField(row: SqlRow, path: string): unknown {
  if (path in row) return row[path];
  // Case-insensitive top-level fallback
  const lower = path.toLowerCase();
  for (const k of Object.keys(row)) {
    if (k.toLowerCase() === lower) return row[k];
  }
  // Dot traversal
  if (path.includes(".")) {
    let curr: unknown = row;
    for (const seg of path.split(".")) {
      if (curr && typeof curr === "object") {
        curr = (curr as Record<string, unknown>)[seg];
      } else {
        return null;
      }
    }
    return curr ?? null;
  }
  return null;
}

function likeToRegex(pattern: string, caseInsensitive: boolean): RegExp {
  const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = "^" + escaped.replace(/%/g, ".*").replace(/_/g, ".") + "$";
  return new RegExp(re, caseInsensitive ? "iu" : "u");
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  const na = Number(a);
  const nb = Number(b);
  if (Number.isFinite(na) && Number.isFinite(nb) && a !== "" && b !== "") return na - nb;
  return String(a).localeCompare(String(b));
}

function exprLabel(expr: Expr): string {
  switch (expr.kind) {
    case "ident": return expr.name;
    case "call": return `${expr.fn.toLowerCase()}(${expr.args.map(exprLabel).join(",")})`;
    case "star": return "*";
    default: return "expr";
  }
}

function evalScalarFn(fn: string, args: unknown[]): unknown {
  switch (fn) {
    case "LOWER": return args[0] == null ? null : String(args[0]).toLowerCase();
    case "UPPER": return args[0] == null ? null : String(args[0]).toUpperCase();
    case "LENGTH":
    case "LEN": return args[0] == null ? 0 : String(args[0]).length;
    case "ROUND": {
      const v = Number(args[0]);
      const d = Number(args[1] ?? 0);
      return Number.isFinite(v) ? Number(v.toFixed(Math.max(0, Math.min(8, d)))) : null;
    }
    case "ABS": {
      const raw = args[0];
      if (raw === undefined || raw === null || (typeof raw === "string" && raw.trim() === "")) return null;
      return Number.isFinite(Number(raw)) ? Math.abs(Number(raw)) : null;
    }
    case "COALESCE": return args.find((x) => x !== null && x !== undefined) ?? null;
    case "CONCAT": return args.map((x) => (x == null ? "" : String(x))).join("");
    case "ST_DISTANCE_KM": {
      const [lon1, lat1, lon2, lat2] = args.map(Number);
      if (![lon1, lat1, lon2, lat2].every(Number.isFinite)) return null;
      return Number(haversineKm([lon1!, lat1!], [lon2!, lat2!]).toFixed(2));
    }
    case "ST_GEOHASH": {
      const [lon, lat, prec] = args.map(Number);
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
      return encodeGeoHash([lon!, lat!], Number.isFinite(prec) ? prec! : 7);
    }
    case "ARABIZI_MATCH": {
      const fold = (s: string) =>
        s
          .toLowerCase()
          .replace(/3/g, "a")
          .replace(/7/g, "h")
          .replace(/9/g, "k")
          .replace(/5/g, "kh")
          .replace(/8/g, "gh")
          .replace(/ch|sh/g, "s")
          .replace(/ou/g, "u")
          .replace(/q/g, "k");
      const a = fold(String(args[0] ?? ""));
      const b = fold(String(args[1] ?? ""));
      if (a.includes(b)) return true;
      const skel = (s: string) => s.replace(/[^a-z0-9]/g, "").replace(/(.)\1+/g, "$1").replace(/[aeiou]/g, "");
      const sb = skel(b);
      return sb.length >= 2 && skel(a).includes(sb);
    }
    default:
      throw new Error(`Unsupported SQL function: ${fn}`);
  }
}

function evalExpr(expr: Expr, row: SqlRow, groupRows?: readonly SqlRow[]): unknown {
  switch (expr.kind) {
    case "literal": return expr.value;
    case "star": return "*";
    case "ident": return getField(row, expr.name);
    case "unary": {
      const v = evalExpr(expr.expr, row, groupRows);
      return expr.op === "NOT" ? !v : -Number(v);
    }
    case "isNull": {
      const v = evalExpr(expr.expr, row, groupRows);
      const isNull = v === null || v === undefined;
      return expr.negated ? !isNull : isNull;
    }
    case "in": {
      const target = evalExpr(expr.expr, row, groupRows);
      const hit = expr.list.some((item) => compareValues(target, evalExpr(item, row, groupRows)) === 0);
      return expr.negated ? !hit : hit;
    }
    case "between": {
      const val = evalExpr(expr.expr, row, groupRows);
      const lo = evalExpr(expr.low, row, groupRows);
      const hi = evalExpr(expr.high, row, groupRows);
      const ok = compareValues(val, lo) >= 0 && compareValues(val, hi) <= 0;
      return expr.negated ? !ok : ok;
    }
    case "like": {
      const val = String(evalExpr(expr.expr, row, groupRows) ?? "");
      const pat = String(evalExpr(expr.pattern, row, groupRows) ?? "");
      const ok = likeToRegex(pat, expr.caseInsensitive).test(val);
      return expr.negated ? !ok : ok;
    }
    case "binary": {
      if (expr.op === "AND") return Boolean(evalExpr(expr.left, row, groupRows)) && Boolean(evalExpr(expr.right, row, groupRows));
      if (expr.op === "OR") return Boolean(evalExpr(expr.left, row, groupRows)) || Boolean(evalExpr(expr.right, row, groupRows));
      const l = evalExpr(expr.left, row, groupRows);
      const r = evalExpr(expr.right, row, groupRows);
      switch (expr.op) {
        case "=": return compareValues(l, r) === 0;
        case "!=":
        case "<>": return compareValues(l, r) !== 0;
        case "<": return compareValues(l, r) < 0;
        case "<=": return compareValues(l, r) <= 0;
        case ">": return compareValues(l, r) > 0;
        case ">=": return compareValues(l, r) >= 0;
        case "+": return Number(l) + Number(r);
        case "-": return Number(l) - Number(r);
        case "*": return Number(l) * Number(r);
        case "/": return Number(r) === 0 ? null : Number(l) / Number(r);
        case "%": return Number(r) === 0 ? null : Number(l) % Number(r);
        case "||": return `${l ?? ""}${r ?? ""}`;
        default: throw new Error(`Unsupported operator: ${expr.op}`);
      }
    }
    case "call": {
      if (AGG_FNS.has(expr.fn)) {
        const src = groupRows ?? [row];
        if (expr.fn === "COUNT" && expr.args[0]?.kind === "star") return src.length;
        const vals = src
          .map((gr) => evalExpr(expr.args[0]!, gr))
          .filter((v) => v !== null && v !== undefined);
        const eff = expr.distinct ? [...new Set(vals.map((v) => JSON.stringify(v)))].map((s) => JSON.parse(s)) : vals;
        if (expr.fn === "COUNT") return eff.length;
        const nums = eff.map(Number).filter(Number.isFinite);
        if (nums.length === 0) return null;
        if (expr.fn === "SUM") return Number(nums.reduce((a, b) => a + b, 0).toFixed(4));
        if (expr.fn === "AVG") return Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(4));
        if (expr.fn === "MIN") return Math.min(...nums);
        if (expr.fn === "MAX") return Math.max(...nums);
      }
      const argVals = expr.args.map((a) => evalExpr(a, row, groupRows));
      return evalScalarFn(expr.fn, argVals);
    }
  }
}

/** Execute a Kharta SQL query over any in-memory `SqlDatabase`. */
export function executeSql(query: string, db: SqlDatabase): SqlQueryResult {
  if (!query || !query.trim()) throw new Error("SQL query cannot be empty.");
  const t0 = performance.now();
  const ast: SelectStatement = parseSql(query);
  const tableRows = db[ast.from];
  if (!tableRows) {
    throw new Error(`Unknown table "${ast.from}". Available: ${Object.keys(db).join(", ")}`);
  }

  // 1. WHERE filter
  const filtered = ast.where
    ? tableRows.filter((r) => Boolean(evalExpr(ast.where!, r)))
    : [...tableRows];

  // 2. GROUP BY / global aggregation detection
  const usesAgg = ast.groupBy.length > 0 || ast.items.some((it) => hasAggregate(it.expr));
  let groups: Array<{ sample: SqlRow; rows: SqlRow[] }>;

  if (usesAgg) {
    if (ast.groupBy.length === 0) {
      groups = [{ sample: filtered[0] ?? {}, rows: filtered }];
    } else {
      const map = new Map<string, { sample: SqlRow; rows: SqlRow[] }>();
      for (const r of filtered) {
        const keyParts = ast.groupBy.map((g) => JSON.stringify(evalExpr(g, r)));
        const k = keyParts.join("\u0001");
        let bucket = map.get(k);
        if (!bucket) {
          bucket = { sample: r, rows: [] };
          map.set(k, bucket);
        }
        bucket.rows.push(r);
      }
      groups = [...map.values()];
    }
    if (ast.having) {
      groups = groups.filter((g) => {
        const merged: SqlRow = { ...g.sample };
        for (const item of ast.items) {
          if (item.expr.kind !== "star" && item.alias) {
            merged[item.alias] = evalExpr(item.expr, g.sample, g.rows);
          }
        }
        return Boolean(evalExpr(ast.having!, merged, g.rows));
      });
    }
  } else {
    groups = filtered.map((r) => ({ sample: r, rows: [r] }));
  }

  // 3. Projection
  const projected: Array<{ out: SqlRow; sample: SqlRow; rows: SqlRow[] }> = [];
  const columnOrder: string[] = [];

  for (const g of groups) {
    const out: SqlRow = {};
    for (const item of ast.items) {
      if (item.expr.kind === "star") {
        for (const [k, v] of Object.entries(g.sample)) {
          out[k] = v;
          if (!columnOrder.includes(k)) columnOrder.push(k);
        }
      } else {
        const name = item.alias ?? exprLabel(item.expr);
        out[name] = evalExpr(item.expr, g.sample, g.rows);
        if (!columnOrder.includes(name)) columnOrder.push(name);
      }
    }
    projected.push({ out, sample: g.sample, rows: g.rows });
  }

  // 4. ORDER BY (checks projected aliases first, then raw row fields)
  if (ast.orderBy.length > 0) {
    projected.sort((a, b) => {
      for (const ord of ast.orderBy) {
        const va =
          ord.expr.kind === "ident" && ord.expr.name in a.out
            ? a.out[ord.expr.name]
            : evalExpr(ord.expr, a.sample, a.rows);
        const vb =
          ord.expr.kind === "ident" && ord.expr.name in b.out
            ? b.out[ord.expr.name]
            : evalExpr(ord.expr, b.sample, b.rows);
        const cmp = compareValues(va, vb);
        if (cmp !== 0) return ord.dir === "DESC" ? -cmp : cmp;
      }
      return 0;
    });
  }

  // 5. DISTINCT
  let rows = projected.map((p) => p.out);
  if (ast.distinct) {
    const seen = new Set<string>();
    rows = rows.filter((r) => {
      const k = JSON.stringify(r);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  // 6. OFFSET / LIMIT
  const start = ast.offset ?? 0;
  const end = ast.limit !== undefined ? start + ast.limit : rows.length;
  rows = rows.slice(start, end);

  return {
    columns: columnOrder,
    rows,
    rowCount: rows.length,
    elapsedMs: Number((performance.now() - t0).toFixed(3)),
    table: ast.from,
  };
}

/** Format SQL results as Markdown table, ASCII table, CSV, or JSON. */
export function formatSqlResult(
  result: SqlQueryResult,
  format: "markdown" | "table" | "csv" | "json" = "markdown"
): string {
  if (format === "json") return JSON.stringify(result.rows, null, 2);
  if (format === "csv") return writeCsv(result.columns, result.rows, { bom: true });
  const cols = result.columns;
  if (cols.length === 0) return "(0 columns)";
  const cell = (v: unknown) => (v === null || v === undefined ? "" : String(v));
  const widths = cols.map((c) => Math.max(c.length, ...result.rows.map((r) => cell(r[c]).length)));
  if (format === "markdown") {
    const header = `| ${cols.map((c) => c).join(" | ")} |`;
    const sep = `| ${cols.map(() => "---").join(" | ")} |`;
    const body = result.rows.map((r) => `| ${cols.map((c) => cell(r[c])).join(" | ")} |`);
    return [header, sep, ...body].join("\n");
  }
  const pad = (s: string, w: number) => s + " ".repeat(Math.max(0, w - s.length));
  const line = "+" + widths.map((w) => "-".repeat(w + 2)).join("+") + "+";
  const hdr = "| " + cols.map((c, i) => pad(c, widths[i]!)).join(" | ") + " |";
  const body = result.rows.map((r) => "| " + cols.map((c, i) => pad(cell(r[c]), widths[i]!)).join(" | ") + " |");
  return [line, hdr, line, ...body, line].join("\n");
}

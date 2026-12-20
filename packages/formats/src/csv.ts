/** RFC 4180 CSV parser with automatic delimiter detection (, / ; / tab) and UTF-8 BOM handling. */
export function parseCsv(input: string): { headers: string[]; rows: Record<string, string>[] } {
  const clean = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const firstNl = clean.indexOf("\n");
  const headSample = firstNl === -1 ? clean : clean.slice(0, firstNl);
  const count = (ch: string) => headSample.split(ch).length - 1;
  const delim = count(";") > count(",") ? ";" : count("\t") > count(",") ? "\t" : ",";

  const matrix: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]!;
    const next = clean[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) matrix.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((c) => c.length > 0)) matrix.push(row);

  if (matrix.length === 0) return { headers: [], rows: [] };
  const headers = matrix[0]!;
  const rows = matrix.slice(1).map((cols) => {
    const obj: Record<string, string> = {};
    for (let i = 0; i < headers.length; i++) {
      obj[headers[i]!] = cols[i] ?? "";
    }
    return obj;
  });
  return { headers, rows };
}

/** Serialize rows to RFC 4180 CSV with optional UTF-8 BOM (ensures Excel renders Arabic cleanly). */
export function writeCsv(
  headers: readonly string[],
  rows: ReadonlyArray<Record<string, unknown>>,
  options: { delimiter?: string; bom?: boolean } = {}
): string {
  const delim = options.delimiter ?? ",";
  const escCell = (val: unknown): string => {
    const s = val === undefined || val === null ? "" : String(val);
    if (s.includes(delim) || s.includes('"') || s.includes("\n") || s.includes("\r")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const lines = [headers.map(escCell).join(delim)];
  for (const r of rows) {
    lines.push(headers.map((h) => escCell(r[h])).join(delim));
  }
  return (options.bom ? "\uFEFF" : "") + lines.join("\r\n") + "\r\n";
}

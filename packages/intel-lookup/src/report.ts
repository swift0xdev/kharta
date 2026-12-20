import type { IntelCard, OmniLookupResult } from "./types.js";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** Format an omni-lookup result into crisp, human-readable CLI/terminal text. */
export function formatIntelAscii(result: OmniLookupResult): string {
  const lines: string[] = [];
  lines.push(`Kharta Intel Lookup · type=${result.detectedKind} (${Math.round(result.confidence * 100)}%) · ${result.elapsedMs}ms`);
  lines.push("─".repeat(72));
  for (const card of result.cards) {
    lines.push(`[${card.badge}] ${card.title}`);
    if (card.subtitle) lines.push(`  ${card.subtitle}`);
    for (const f of card.fields) {
      lines.push(`  • ${f.label}: ${f.value}`);
    }
    for (const n of card.notes) {
      lines.push(`  ℹ ${n}`);
    }
    if (card.links.length > 0) {
      lines.push(`  → ${card.links.map((l) => `${l.label}: ${l.url}`).join(" | ")}`);
    }
    lines.push("");
  }
  if (result.privacyMaskedText && result.maskedCount > 0) {
    lines.push(`Privacy-masked (${result.maskedCount} redacted): ${result.privacyMaskedText}`);
  }
  return lines.join("\n").trimEnd();
}

/** Format cards into a clean GitHub-Flavored Markdown dossier. */
export function formatIntelMarkdown(result: OmniLookupResult): string {
  const parts: string[] = [
    `## Kharta Intelligence Report`,
    ``,
    `- **Query type:** \`${result.detectedKind}\` (${Math.round(result.confidence * 100)}% confidence)`,
    `- **Matches:** ${result.cards.length} card(s)`,
    `- **Elapsed:** ${result.elapsedMs} ms`,
    ``,
  ];
  for (const card of result.cards) {
    parts.push(`### ${card.title} \`[${card.badge}]\``);
    if (card.subtitle) parts.push(`*${card.subtitle}*`);
    parts.push(``);
    if (card.fields.length > 0) {
      parts.push(`| Field | Value |`);
      parts.push(`| --- | --- |`);
      for (const f of card.fields) {
        parts.push(`| ${f.label} | ${f.value.replace(/\|/g, "\\|")} |`);
      }
      parts.push(``);
    }
    for (const n of card.notes) parts.push(`> ${n}`);
    if (card.links.length > 0) {
      parts.push(``);
      parts.push(`Links: ${card.links.map((l) => `[${l.label}](${l.url})`).join(" · ")}`);
    }
    parts.push(``);
  }
  return parts.join("\n").trimEnd();
}

/** Export batch lookup results to formula-safe CSV. */
export function formatBatchIntelCsv(results: readonly OmniLookupResult[]): string {
  const header = ["query", "detected_kind", "confidence", "badge", "title", "subtitle", "primary_details"];
  const rows: string[] = [header.join(",")];
  for (const r of results) {
    const first: IntelCard | undefined = r.cards[0];
    const details = first ? first.fields.map((f) => `${f.label}=${f.value}`).join("; ") : "";
    rows.push(
      [
        escapeCsvCell(r.query),
        escapeCsvCell(r.detectedKind),
        escapeCsvCell(String(r.confidence)),
        escapeCsvCell(first?.badge ?? ""),
        escapeCsvCell(first?.title ?? ""),
        escapeCsvCell(first?.subtitle ?? ""),
        escapeCsvCell(details),
      ].join(",")
    );
  }
  return rows.join("\r\n");
}

/** Generate a standalone, XSS-escaped printable HTML intelligence dossier. */
export function formatIntelHtmlReport(result: OmniLookupResult): string {
  const cardsHtml = result.cards
    .map((card) => {
      const border = escapeHtml(card.accentColor ?? "#0f766e");
      const rows = card.fields
        .map(
          (f) =>
            `<tr><th>${escapeHtml(f.label)}</th><td${f.dir ? ` dir="${f.dir}"` : ""}>${escapeHtml(f.value)}</td></tr>`
        )
        .join("");
      const notes = card.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join("");
      const links = card.links
        .filter((l) => /^https?:|^tel:/i.test(l.url))
        .map((l) => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a>`)
        .join(" ");
      return `<article class="card" style="border-top:4px solid ${border}">
        <header><h2>${escapeHtml(card.title)}</h2><span class="badge">${escapeHtml(card.badge)}</span></header>
        ${card.subtitle ? `<p class="sub">${escapeHtml(card.subtitle)}</p>` : ""}
        <table>${rows}</table>
        ${notes ? `<ul class="notes">${notes}</ul>` : ""}
        ${links ? `<div class="links">${links}</div>` : ""}
      </article>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Kharta Intelligence Dossier</title>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:32px;line-height:1.45}
  .wrap{max-width:860px;margin:0 auto}
  h1{margin:0 0 6px;font-size:24px}
  .meta{color:#475569;font-size:13px;margin-bottom:20px}
  .card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:18px;margin-bottom:16px;box-shadow:0 2px 10px rgba(15,23,42,.04)}
  header{display:flex;justify-content:space-between;align-items:center;gap:12px}
  header h2{margin:0;font-size:18px}
  .badge{font-size:11px;font-weight:700;padding:4px 9px;border-radius:999px;background:#e2e8f0;color:#0f172a}
  .sub{margin:4px 0 12px;color:#475569;font-size:14px}
  table{width:100%;border-collapse:collapse;font-size:13px}
  th,td{text-align:left;padding:7px 8px;border-bottom:1px solid #f1f5f9;vertical-align:top}
  th{width:34%;color:#475569;font-weight:600}
  .notes{margin:12px 0 0;padding-left:18px;font-size:12px;color:#475569}
  .links{margin-top:12px;display:flex;flex-wrap:wrap;gap:10px}
  .links a{font-size:12px;font-weight:600;color:#0f766e;text-decoration:none;border:1px solid #cbd5e1;padding:4px 10px;border-radius:8px}
</style>
</head>
<body>
<div class="wrap">
  <h1>Kharta Intelligence Dossier</h1>
  <div class="meta">Detected: <strong>${escapeHtml(result.detectedKind)}</strong> (${Math.round(result.confidence * 100)}%) · ${result.cards.length} card(s) · ${result.elapsedMs} ms · 100% offline</div>
  ${cardsHtml}
</div>
</body>
</html>`;
}

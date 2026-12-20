import type { IntelCard } from "@kharta/intel-lookup";

export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const PLATE_SEG_RE = /^(\d{1,6})\s*([|/\\-])\s*([أابدهوحطيABDHTWY])\s*([|/\\-])\s*(\d{1,2})$/;
const PLATE_INLINE_RE = /(\d{1,6})\s*([|/\\-])\s*([أابدهوحطي])\s*([|/\\-])\s*(\d{1,2})/g;

/** Format mixed Latin + Arabic Moroccan plate strings with strict BiDi LTR isolation. */
export function formatBidiHtml(value: string): string {
  const exact = PLATE_SEG_RE.exec(value.trim());
  if (exact) {
    const sep = esc(exact[2]!);
    return `<bdi dir="ltr" style="display:inline-flex;align-items:center;gap:5px;unicode-bidi:isolate"><span>${esc(exact[1]!)}</span><span style="opacity:.65">${sep}</span><bdi dir="rtl">${esc(exact[3]!)}</bdi><span style="opacity:.65">${sep}</span><span>${esc(exact[5]!)}</span></bdi>`;
  }
  let out = "";
  let last = 0;
  for (const m of value.matchAll(PLATE_INLINE_RE)) {
    const idx = m.index ?? 0;
    out += esc(value.slice(last, idx));
    const sep = esc(m[2]!);
    out += `<bdi dir="ltr" style="display:inline-flex;align-items:center;gap:5px;unicode-bidi:isolate"><span>${esc(m[1]!)}</span><span style="opacity:.65">${sep}</span><bdi dir="rtl">${esc(m[3]!)}</bdi><span style="opacity:.65">${sep}</span><span>${esc(m[5]!)}</span></bdi>`;
    last = idx + m[0].length;
  }
  out += esc(value.slice(last));
  return out;
}

function safeUrl(url: string): string | null {
  return /^https?:|^tel:/i.test(url) ? url : null;
}

/** Render a Moroccan plate visual mockup when displaying civil vehicle plate cards. */
function renderPlateMockup(card: IntelCard): string {
  if (card.kind !== "plate" || card.status !== "ok") return "";
  const formatted = card.fields.find((f) => f.label === "Formatted Plate")?.value;
  if (!formatted || !formatted.includes("|")) return "";
  const parts = formatted.split("|").map((p) => p.trim());
  if (parts.length !== 3) return "";
  return `<div class="plate-mockup" dir="ltr" aria-label="Moroccan registration plate visual">
    <span>${esc(parts[0]!)}</span>
    <span class="sep">|</span>
    <bdi dir="rtl">${esc(parts[1]!)}</bdi>
    <span class="sep">|</span>
    <span>${esc(parts[2]!)}</span>
  </div>`;
}

export function renderIntelCard(card: IntelCard): string {
  const accent = card.accentColor ? esc(card.accentColor) : "#10b981";
  const plateHtml = renderPlateMockup(card);

  const rowsHtml = card.fields
    .map((f) => {
      const dirAttr = f.dir ? ` dir="${f.dir}"` : "";
      const copyBtn = f.copyable
        ? `<button type="button" class="copy-btn" data-copy="${esc(f.value)}">Copy</button>`
        : "";
      return `<tr>
        <th>${esc(f.label)}</th>
        <td><div class="field-val"><span${dirAttr}>${formatBidiHtml(f.value)}</span>${copyBtn}</div></td>
      </tr>`;
    })
    .join("");

  const notesHtml = card.notes.length > 0
    ? `<ul class="notes-list">${card.notes.map((n) => `<li>${formatBidiHtml(n)}</li>`).join("")}</ul>`
    : "";

  const linksHtml = card.links
    .map((l) => {
      const href = safeUrl(l.url);
      if (!href) return "";
      const ext = href.startsWith("http") ? ` target="_blank" rel="noopener noreferrer"` : "";
      return `<a class="action-link" href="${esc(href)}"${ext}>${esc(l.label)}</a>`;
    })
    .filter(Boolean)
    .join("");

  const badgeStyle = card.accentColor && card.status === "ok" ? ` style="background:${accent}"` : "";

  return `<article class="intel-card" style="border-top-color:${accent}">
    <div class="intel-card-head">
      <div>
        <h3>${formatBidiHtml(card.title)}</h3>
        ${card.subtitle ? `<div class="intel-card-sub">${formatBidiHtml(card.subtitle)}</div>` : ""}
      </div>
      <span class="badge ${esc(card.status)}"${badgeStyle}>${esc(card.badge)}</span>
    </div>
    ${plateHtml}
    <table class="field-table"><tbody>${rowsHtml}</tbody></table>
    ${notesHtml}
    ${linksHtml ? `<div class="link-row">${linksHtml}</div>` : ""}
  </article>`;
}

export interface RenderTableOptions {
  readonly sortable?: boolean;
  readonly sortCol?: number;
  readonly sortDir?: "asc" | "desc";
  readonly rowInspectQueries?: readonly (string | null)[];
}

export function renderTable(
  headers: readonly string[],
  rows: readonly (readonly string[])[],
  opts: RenderTableOptions = {}
): string {
  const thead = headers
    .map((h, i) => {
      if (!opts.sortable) return `<th>${esc(h)}</th>`;
      const arrow = opts.sortCol === i ? (opts.sortDir === "asc" ? " ▲" : " ▼") : "";
      return `<th class="sortable" data-sort-col="${i}">${esc(h)}${arrow}</th>`;
    })
    .join("");
  const tbody = rows
    .map((row, ri) => {
      const q = opts.rowInspectQueries?.[ri];
      const cls = q ? ` class="clickable-row" data-inspect="${esc(q)}" title="Click to inspect in Omni Search"` : "";
      return `<tr${cls}>${row.map((cell) => `<td>${formatBidiHtml(cell)}</td>`).join("")}</tr>`;
    })
    .join("");
  return `<table class="data-table"><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table>`;
}

export interface KhartaSuiteLink {
  readonly id: "home" | "studio" | "intel-hub" | "mobility" | "fiscal-lab" | "explorer" | "zellige-lab" | "docs";
  readonly label: string;
  readonly href: string;
}

export const KHARTA_SUITE_LINKS: readonly KhartaSuiteLink[] = [
  { id: "home", label: "Suite", href: "/" },
  { id: "studio", label: "Studio", href: "/studio/" },
  { id: "intel-hub", label: "Intel Hub", href: "/intel-hub/" },
  { id: "mobility", label: "Mobility", href: "/mobility/" },
  { id: "fiscal-lab", label: "Fiscal Lab", href: "/fiscal-lab/" },
  { id: "explorer", label: "Explorer", href: "/explorer/" },
  { id: "zellige-lab", label: "Zellige Lab", href: "/zellige-lab/" },
  { id: "docs", label: "API Docs", href: "/v1/docs" },
];

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const PLATE_EXACT_RE = /^(\d{1,6})\s*([|/\\-])\s*([أابدهوحطيABDHTWY])\s*([|/\\-])\s*(\d{1,2})$/;
export function formatPlateBidiHtml(value: string): string {
  const m = PLATE_EXACT_RE.exec(value.trim());
  if (!m) return escapeHtml(value);
  const sep = escapeHtml(m[2]!);
  return `<bdi dir="ltr" style="display:inline-flex;align-items:center;gap:5px;unicode-bidi:isolate"><span>${escapeHtml(m[1]!)}</span><span style="opacity:.65">${sep}</span><bdi dir="rtl">${escapeHtml(m[3]!)}</bdi><span style="opacity:.65">${sep}</span><span>${escapeHtml(m[5]!)}</span></bdi>`;
}

export function formatMad(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "0 MAD";
  return `${value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} MAD`;
}

export function formatDurationMin(totalMin: number): string {
  const m = Math.max(0, Math.round(totalMin));
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (h === 0) return `${rem}m`;
  return rem === 0 ? `${h}h` : `${h}h ${rem}m`;
}

export function buildSuiteNavHtml(activeId: KhartaSuiteLink["id"]): string {
  return KHARTA_SUITE_LINKS.filter((l) => l.id !== activeId)
    .map((l) => `<a class="k-nav-pill" href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`)
    .join("");
}

export * from "./components.js";
export * from "./motion.js";

export function downloadBlobSafe(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyToClipboardSafe(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export const SHARED_THEME_CSS = `
:root {
  --k-bg: #070e18;
  --k-surface: #0f1b2b;
  --k-surface-2: #142538;
  --k-border: rgba(212, 175, 55, 0.24);
  --k-text: #f1f5f9;
  --k-muted: #94a3b8;
  --k-gold: #d4af37;
  --k-emerald: #10b981;
  --k-cyan: #0ea5e9;
  --k-red: #ef4444;
}
html[data-theme="light"] {
  --k-bg: #f4f7fb;
  --k-surface: #ffffff;
  --k-surface-2: #edf2f8;
  --k-border: rgba(15, 23, 42, 0.14);
  --k-text: #0f172a;
  --k-muted: #475569;
  --k-gold: #b45309;
  --k-emerald: #059669;
  --k-cyan: #0284c7;
}
.k-nav-pill {
  font-size: 12px; font-weight: 600; color: var(--k-text); text-decoration: none;
  padding: 6px 11px; border-radius: 999px; background: var(--k-surface-2);
  border: 1px solid var(--k-border); white-space: nowrap;
}
.k-nav-pill:hover { border-color: var(--k-emerald); color: var(--k-emerald); }
`;

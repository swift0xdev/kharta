/**
 * Zero-dependency UI utility primitives for Kharta Studio OS v1.0.
 */

export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatMad(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "0 MAD";
  return `${value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} MAD`;
}

export function formatNum(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function formatDuration(totalMin: number): string {
  const m = Math.max(0, Math.round(totalMin));
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (h === 0) return `${rem}m`;
  return rem === 0 ? `${h}h` : `${h}h ${rem}m`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(3)}°${ns} ${Math.abs(lon).toFixed(3)}°${ew}`;
}

export function renderPlateHtml(raw: string): string {
  const m = /^(\d{1,6})\s*([|/\\-])\s*([أابدهوحطيABDHTWY])\s*([|/\\-])\s*(\d{1,2})$/.exec(raw.trim());
  if (!m) return `<span class="k-plate"><span class="k-plate-num">${escapeHtml(raw)}</span></span>`;
  return `<bdi dir="ltr" class="k-plate"><span class="k-plate-num">${escapeHtml(m[1]!)}</span><span class="k-plate-sep">|</span><span class="k-plate-ar" dir="rtl">${escapeHtml(m[3]!)}</span><span class="k-plate-sep">|</span><span class="k-plate-code">${escapeHtml(m[5]!)}</span></bdi>`;
}

export function renderPlateInlineHtml(raw: string): string {
  const m = /^(\d{1,6})(\s*[|/\\-]\s*)([أابدهوحطيABDHTWY])(\s*[|/\\-]\s*)(\d{1,2})$/.exec(raw.trim());
  if (!m) return `<bdi dir="ltr">${escapeHtml(raw)}</bdi>`;
  return `<bdi dir="ltr" style="display:inline-flex;align-items:center;white-space:nowrap;unicode-bidi:isolate"><span dir="ltr">${escapeHtml(m[1]!)}</span><span dir="ltr">${escapeHtml(m[2]!)}</span><span dir="rtl">${escapeHtml(m[3]!)}</span><span dir="ltr">${escapeHtml(m[4]!)}</span><span dir="ltr">${escapeHtml(m[5]!)}</span></bdi>`;
}

export function showToast(
  message: string,
  options: { readonly tone?: "info" | "ok" | "warn" | "error"; readonly durationMs?: number } = {}
): void {
  if (typeof document === "undefined") return;
  let host = document.getElementById("k-toast-host");
  if (!host) {
    host = document.createElement("div");
    host.id = "k-toast-host";
    host.className = "k-toast-host";
    document.body.appendChild(host);
  }
  const el = document.createElement("div");
  el.className = `k-toast k-toast-${options.tone ?? "info"}`;
  el.setAttribute("role", "status");
  el.textContent = message;
  host.appendChild(el);
  window.setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(6px)";
    window.setTimeout(() => el.remove(), 180);
  }, options.durationMs ?? 2400);
}

export async function copyText(text: string, label = "Copied to clipboard"): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label, { tone: "ok", durationMs: 1800 });
    return true;
  } catch {
    showToast("Clipboard unavailable", { tone: "warn" });
    return false;
  }
}

export function downloadFile(filename: string, content: string, mime: string): void {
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

export const K_TOKENS_SUMMARY = {
  obsidian: {
    bgApp: "#08090c",
    bgRail: "#0c0e13",
    bgPanel: "#111319",
    bgElevated: "#171a23",
    accent: "#10b981",
    brass: "#c9a962",
  },
  atelier: {
    bgApp: "#f4f5f7",
    bgRail: "#ebedf2",
    bgPanel: "#ffffff",
    bgElevated: "#ffffff",
    accent: "#059669",
    brass: "#9a7424",
  },
} as const;

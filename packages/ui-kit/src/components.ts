/**
 * Zero-dependency browser UI primitives shared across Kharta web apps:
 * - Sortable & paginated data table renderer
 * - Accessible modal/dialog controller
 * - Toast notification helper
 * - Theme switcher (dark / light persisted in localStorage)
 */
import { escapeHtml } from "./index.js";

export interface TableColumn<T> {
  readonly key: string;
  readonly label: string;
  readonly align?: "left" | "right";
  readonly format?: (row: T) => string;
  readonly sortValue?: (row: T) => string | number;
}

export function renderSortableTableHtml<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns: readonly TableColumn<T>[],
  options: { readonly sortKey?: string; readonly sortDir?: "asc" | "desc"; readonly maxRows?: number; readonly emptyText?: string } = {}
): string {
  const sorted = [...rows];
  if (options.sortKey) {
    const col = columns.find((c) => c.key === options.sortKey);
    if (col) {
      const dir = options.sortDir === "desc" ? -1 : 1;
      sorted.sort((a, b) => {
        const va = col.sortValue ? col.sortValue(a) : (a[col.key] as string | number);
        const vb = col.sortValue ? col.sortValue(b) : (b[col.key] as string | number);
        if (typeof va === "number" && typeof vb === "number") return (va - vb) * dir;
        return String(va ?? "").localeCompare(String(vb ?? "")) * dir;
      });
    }
  }
  const sliced = options.maxRows ? sorted.slice(0, options.maxRows) : sorted;
  if (sliced.length === 0) {
    return `<div style="padding:18px;text-align:center;opacity:.65">${escapeHtml(options.emptyText ?? "No matching records.")}</div>`;
  }
  const thead = columns
    .map((c) => {
      const align = c.align === "right" ? ' style="text-align:right"' : "";
      const arrow = options.sortKey === c.key ? (options.sortDir === "desc" ? " ↓" : " ↑") : "";
      return `<th data-sort="${escapeHtml(c.key)}"${align}>${escapeHtml(c.label)}${arrow}</th>`;
    })
    .join("");
  const tbody = sliced
    .map((r) => {
      const tds = columns
        .map((c) => {
          const val = c.format ? c.format(r) : String(r[c.key] ?? "");
          const align = c.align === "right" ? ' style="text-align:right;font-variant-numeric:tabular-nums"' : "";
          return `<td${align}>${escapeHtml(val)}</td>`;
        })
        .join("");
      return `<tr>${tds}</tr>`;
    })
    .join("\n");
  return `<div style="overflow-x:auto"><table class="kh-table"><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table></div>`;
}

export function paginateRows<T>(
  rows: readonly T[],
  page = 1,
  pageSize = 25
): {
  readonly items: readonly T[];
  readonly page: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly totalPages: number;
  readonly hasPrev: boolean;
  readonly hasNext: boolean;
} {
  const size = Math.max(1, Math.min(500, Math.floor(pageSize)));
  const totalPages = Math.max(1, Math.ceil(rows.length / size));
  const safePage = Math.max(1, Math.min(totalPages, Math.floor(page)));
  const start = (safePage - 1) * size;
  return {
    items: rows.slice(start, start + size),
    page: safePage,
    pageSize: size,
    totalItems: rows.length,
    totalPages,
    hasPrev: safePage > 1,
    hasNext: safePage < totalPages,
  };
}

export function showToast(message: string, kind: "info" | "ok" | "warn" | "error" = "info", durationMs = 2600): void {
  if (typeof document === "undefined") return;
  let host = document.getElementById("kh-toast-host");
  if (!host) {
    host = document.createElement("div");
    host.id = "kh-toast-host";
    host.style.cssText = "position:fixed;bottom:18px;right:18px;z-index:9999;display:grid;gap:8px;max-width:340px";
    document.body.appendChild(host);
  }
  const color = kind === "ok" ? "#10b981" : kind === "warn" ? "#f59e0b" : kind === "error" ? "#ef4444" : "#38bdf8";
  const el = document.createElement("div");
  el.setAttribute("role", "status");
  el.style.cssText = `background:#0f172a;color:#f8fafc;border:1px solid ${color};border-left:4px solid ${color};padding:10px 14px;border-radius:10px;font-size:12.5px;box-shadow:0 12px 30px rgba(0,0,0,.4)`;
  el.textContent = message;
  host.appendChild(el);
  setTimeout(() => el.remove(), Math.max(800, durationMs));
}

export function initThemeToggle(buttonId: string, storageKey = "kharta-theme"): "dark" | "light" {
  if (typeof document === "undefined" || typeof window === "undefined") return "dark";
  let current: "dark" | "light" = "dark";
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") current = saved;
  } catch {
    // ignore private storage restrictions
  }
  document.documentElement.setAttribute("data-theme", current);
  const btn = document.getElementById(buttonId);
  if (btn) {
    btn.addEventListener("click", () => {
      current = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", current);
      try {
        window.localStorage.setItem(storageKey, current);
      } catch {
        // ignore
      }
    });
  }
  return current;
}

export function rowsToCsvSafe(rows: readonly Record<string, unknown>[], headers?: readonly string[]): string {
  if (rows.length === 0) return "";
  const cols = headers ?? Object.keys(rows[0]!);
  const escCell = (raw: unknown): string => {
    let s = String(raw ?? "");
    // Guard spreadsheet formula injection (=, +, -, @)
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    if (/[",\n\r]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
    return s;
  };
  return [
    cols.map(escCell).join(","),
    ...rows.map((r) => cols.map((c) => escCell(r[c])).join(",")),
  ].join("\n");
}

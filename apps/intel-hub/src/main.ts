import {
  formatHijriLabel,
  getMoroccanHolidays,
  gregorianToHijri,
  estimateCodSettlement,
  getMoroccanWorkingHoursNote,
  parseIsoDate,
} from "@kharta/calendar-ma";
import {
  analyzeBatchIntelligence,
  formatBatchIntelCsv,
  formatIntelHtmlReport,
  formatIntelMarkdown,
  omniLookup,
  scanTextIntelligence,
  type OmniLookupResult,
} from "@kharta/intel-lookup";
import { compareCarrierQuotes, resolveShippingZone } from "@kharta/logistics";
import {
  BAM_QUOTED_CURRENCIES,
  INTERNATIONAL_DIAL_CODES,
  MOROCCAN_BANKS,
  MOROCCO_ACRONYMS,
  MOROCCO_AIRPORTS,
  MOROCCO_CIN_SERIES,
  MOROCCO_CORPORATE_FORMS,
  MOROCCO_DIPLOMATIC_MISSIONS,
  MOROCCO_E_SERVICES,
  MOROCCO_HERITAGE_SITES,
  MOROCCO_HOSPITALS,
  MOROCCO_HS_CHAPTERS,
  MOROCCO_INDUSTRIAL_ZONES,
  MOROCCO_MINISTRIES,
  MOROCCO_OPERATOR_USSD,
  MOROCCO_PLATE_CODES,
  MOROCCO_PORTS,
  MOROCCO_POSTAL_SECTORS,
  MOROCCO_PUBLIC_ENTITIES,
  MOROCCO_RAIL_STATIONS,
  MOROCCO_RC_COURTS,
  MOROCCO_RIB_LOCALITIES,
  MOROCCO_SHORT_CODES,
  OFFICIAL_MOROCCO_PORTALS,
} from "@kharta/ma-directory";
import { esc, formatBidiHtml, renderIntelCard, renderTable } from "./renderers.js";

function $(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;
function showToast(msg: string): void {
  const el = $("toast");
  el.textContent = msg;
  el.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2200);
}

async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    showToast("Copied to clipboard");
  } catch {
    showToast("Clipboard unavailable — copy manually");
  }
}

function downloadFile(name: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Theme toggle
$("theme-toggle").addEventListener("click", () => {
  const html = document.documentElement;
  const next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
  html.setAttribute("data-theme", next);
});

// Delegated copy buttons inside rendered cards
document.addEventListener("click", (ev) => {
  const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>("[data-copy]");
  if (btn?.dataset.copy) {
    void copyText(btn.dataset.copy);
  }
});

// Tab navigation helper
const tabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".tab-btn"));
function activateTab(target: string): void {
  tabButtons.forEach((b) => {
    const active = b.dataset.tab === target;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll<HTMLElement>("main > section").forEach((sec) => {
    sec.hidden = sec.id !== `tab-${target}`;
  });
}
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => activateTab(btn.dataset.tab!));
});

// ---------------------------------------------------------------------------
// TAB 1: OMNI SEARCH
// ---------------------------------------------------------------------------
let lastOmni: OmniLookupResult | null = null;
const omniInput = $("omni-input") as HTMLInputElement;

function runOmni(raw: string): void {
  const res = omniLookup(raw);
  lastOmni = res;

  const meta = $("omni-meta");
  meta.hidden = false;
  meta.innerHTML = `<span>Detected: <strong>${esc(res.detectedKind.replace("_", " "))}</strong></span>
    <span>Confidence: <strong>${Math.round(res.confidence * 100)}%</strong></span>
    <span>Cards: <strong>${res.cards.length}</strong></span>
    <span>Time: <strong>${res.elapsedMs} ms</strong></span>`;

  $("omni-actions").hidden = res.cards.length === 0 || res.detectedKind === "unknown";
  $("omni-results").innerHTML = res.cards.map(renderIntelCard).join("");
}

$("omni-form").addEventListener("submit", (ev) => {
  ev.preventDefault();
  runOmni(omniInput.value);
});

$("omni-clear").addEventListener("click", () => {
  omniInput.value = "";
  lastOmni = null;
  $("omni-meta").hidden = true;
  $("omni-actions").hidden = true;
  $("omni-results").innerHTML = "";
  omniInput.focus();
});

document.querySelectorAll<HTMLButtonElement>(".chip[data-sample]").forEach((chip) => {
  chip.addEventListener("click", () => {
    omniInput.value = chip.dataset.sample ?? "";
    runOmni(omniInput.value);
  });
});

$("btn-export-md").addEventListener("click", () => {
  if (!lastOmni) return;
  void copyText(formatIntelMarkdown(lastOmni));
});

$("btn-export-html").addEventListener("click", () => {
  if (!lastOmni) return;
  downloadFile("kharta-intel-dossier.html", formatIntelHtmlReport(lastOmni), "text/html; charset=utf-8");
  showToast("Downloaded HTML dossier");
});

$("btn-export-json").addEventListener("click", () => {
  if (!lastOmni) return;
  void copyText(JSON.stringify(lastOmni, null, 2));
});

// ---------------------------------------------------------------------------
// TAB 2: TEXT SCANNER
// ---------------------------------------------------------------------------
const scanInput = $("scan-input") as HTMLTextAreaElement;
let lastRedacted = "";

$("scan-sample").addEventListener("click", () => {
  scanInput.value =
    "Salam 3afak confirmer commande Marrakech 40000. Tel: 0661234567 aw 0700987654. Matricule: 12345-أ-26. Email: client@example.ma. CIN: BE123456.";
});

$("scan-run").addEventListener("click", () => {
  const txt = scanInput.value.trim();
  if (!txt) {
    showToast("Paste a message first");
    return;
  }
  const scan = scanTextIntelligence(txt);
  const maskPlates = ($("scan-mask-plates") as HTMLInputElement).checked;
  let safeText = scan.privacySafeText;
  let maskedPlates = 0;
  if (maskPlates) {
    safeText = safeText.replace(
      /(?<![A-Za-z0-9])\d{1,6}\s*[|/\\-]\s*[أابدهوحطيABDHTWY]\s*[|/\\-]\s*\d{1,2}(?![A-Za-z0-9])/gi,
      () => `<MA_PLATE_${++maskedPlates}>`
    );
  }
  lastRedacted = safeText;

  const summary = $("scan-summary");
  summary.hidden = false;
  summary.innerHTML = `
    <div class="stat-tile"><div class="k">Entities Found</div><div class="v">${scan.cards.length}</div></div>
    <div class="stat-tile"><div class="k">Masked PII</div><div class="v">${scan.maskedCount + maskedPlates}</div></div>
    <div class="stat-tile"><div class="k">Language</div><div class="v">${esc(scan.language)}</div></div>
    <div class="stat-tile"><div class="k">COD Intent</div><div class="v">${esc(scan.codIntent ?? "none")}</div></div>`;

  const redBox = $("scan-redacted-box");
  redBox.hidden = false;
  redBox.innerHTML = formatBidiHtml(safeText);

  $("scan-results").innerHTML = scan.cards.map(renderIntelCard).join("");
});

$("scan-copy-safe").addEventListener("click", () => {
  if (!lastRedacted) return;
  void copyText(lastRedacted);
});

// ---------------------------------------------------------------------------
// TAB 3: BATCH LOOKUP
// ---------------------------------------------------------------------------
const batchInput = $("batch-input") as HTMLTextAreaElement;
const batchCsvBtn = $("batch-download-csv") as HTMLButtonElement;
let lastBatch: OmniLookupResult[] = [];

$("batch-sample").addEventListener("click", () => {
  batchInput.value = [
    "0661234567",
    "0663123456",
    "0700123456",
    "0522201122",
    "12345-أ-26",
    "WW 98421",
    "BE123456",
    "007",
    "CIH",
    "CMN",
    "MAPTM",
    "UM5",
    "40000",
  ].join("\n");
});

$("batch-run").addEventListener("click", () => {
  const lines = batchInput.value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 500);
  if (lines.length === 0) {
    showToast("Add at least one item");
    return;
  }
  const summary = analyzeBatchIntelligence(lines);
  const results = [...summary.results];
  lastBatch = results;
  batchCsvBtn.disabled = false;

  const stats = $("batch-stats");
  stats.hidden = false;
  stats.innerHTML =
    `<span>Processed <strong>${summary.totalRows}</strong> (${summary.uniqueRows} unique, ${summary.duplicateCount} duplicates)</span>` +
    `<span>Mobile share: <strong>IAM ${summary.operatorSharePct.iam}%</strong> · <strong>Orange ${summary.operatorSharePct.orange}%</strong> · <strong>Inwi ${summary.operatorSharePct.inwi}%</strong></span>` +
    `<span>CNDP Risk: <strong>${esc(summary.piiRisk.riskLevel.toUpperCase())}</strong></span>`;

  const wrap = $("batch-table-wrap");
  wrap.hidden = false;
  wrap.innerHTML = renderTable(
    ["Input", "Type", "Badge", "Title", "Summary"],
    results.map((r) => {
      const c = r.cards[0];
      return [r.query, r.detectedKind, c?.badge ?? "—", c?.title ?? "—", c?.subtitle ?? "—"];
    })
  );
});

batchCsvBtn.addEventListener("click", () => {
  if (lastBatch.length === 0) return;
  downloadFile("kharta-batch-lookup.csv", formatBatchIntelCsv(lastBatch), "text/csv; charset=utf-8");
  showToast("Exported formula-safe CSV");
});

// Drag-and-drop plain text / CSV import on Batch Lookup (IH4)
const batchSection = $("tab-batch");
batchSection.addEventListener("dragover", (e) => {
  e.preventDefault();
  batchInput.classList.add("drag-over");
});
batchSection.addEventListener("dragleave", () => {
  batchInput.classList.remove("drag-over");
});
batchSection.addEventListener("drop", async (e) => {
  e.preventDefault();
  batchInput.classList.remove("drag-over");
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  const text = await file.text();
  batchInput.value = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 500).join("\n");
  showToast(`Loaded ${file.name} — running batch lookup`);
  $("batch-run").click();
});

// ---------------------------------------------------------------------------
// TAB 4: REGISTRY BROWSER (sortable + click-to-inspect in Omni Search)
// ---------------------------------------------------------------------------
const dirCategory = $("dir-category") as HTMLSelectElement;
const dirFilter = $("dir-filter") as HTMLInputElement;
let dirSortCol: number | null = null;
let dirSortDir: "asc" | "desc" = "asc";

function buildInspectQuery(cat: string, row: readonly string[]): string | null {
  switch (cat) {
    case "banks": return row[0] ?? null;
    case "plates": return `12345-أ-${row[0] ?? "26"}`;
    case "cin": return `${row[0] ?? "BE"}123456`;
    case "short": return row[0] ?? null;
    case "airports": return row[0] ?? null;
    case "ports": return row[0] ?? null;
    case "stations": return row[1] ?? null;
    case "tribunals": return row[3] ?? null;
    case "zones": return row[1] ?? null;
    case "entities": return row[0] && row[0] !== "—" ? row[0] : row[1] ?? null;
    case "postal": return row[0] ?? null;
    case "forms": return row[0] ?? null;
    case "acronyms": return row[0] ?? null;
    case "eservices": return row[0] ?? null;
    case "ministries": return row[0] ?? null;
    case "dialcodes": return `${row[0] ?? "+33"}612345678`;
    default: return row[1] ?? row[0] ?? null;
  }
}

function renderDirectoryTable(): void {
  const cat = dirCategory.value;
  const q = dirFilter.value.trim().toLowerCase();
  const match = (cols: readonly string[]) => !q || cols.some((c) => c.toLowerCase().includes(q));

  let headers: string[] = [];
  let rows: string[][] = [];

  switch (cat) {
    case "banks":
      headers = ["Code", "Short Name", "Institution (FR)", "Arabic", "SWIFT/BIC", "Category", "HQ", "Support"];
      rows = MOROCCAN_BANKS.map((b) => [b.code, b.shortName, b.nameFr, b.nameAr, b.swiftBic ?? "—", b.category, b.headquarters, b.supportPhone ?? "—"]);
      break;
    case "plates":
      headers = ["Code", "City / Prefecture (FR)", "Arabic", "Amazigh", "Region"];
      rows = MOROCCO_PLATE_CODES.map((p) => [String(p.code), p.cityFr, p.cityAr, p.cityZgh, p.regionCode]);
      break;
    case "cin":
      headers = ["Prefix", "City / Prefecture (FR)", "Arabic", "Region"];
      rows = MOROCCO_CIN_SERIES.map((c) => [c.prefix, c.cityFr, c.cityAr, c.regionCode]);
      break;
    case "ussd":
      headers = ["Operator", "Action", "Code", "Description (FR)", "Description (AR)"];
      rows = MOROCCO_OPERATOR_USSD.map((u) => [u.operator.toUpperCase(), u.action, u.code, u.descriptionFr, u.descriptionAr]);
      break;
    case "short":
      headers = ["Code", "Category", "English", "French", "Arabic"];
      rows = MOROCCO_SHORT_CODES.map((s) => [s.code, s.category, s.labelEn, s.labelFr, s.labelAr]);
      break;
    case "airports":
      headers = ["IATA", "ICAO", "Name (FR)", "Arabic", "City", "Kind", "Coords"];
      rows = MOROCCO_AIRPORTS.map((a) => [a.iata, a.icao, a.nameFr, a.nameAr, a.city, a.kind, `${a.lat.toFixed(3)}, ${a.lon.toFixed(3)}`]);
      break;
    case "ports":
      headers = ["UN/LOCODE", "Name (FR)", "Arabic", "City", "Coast", "Primary Role"];
      rows = MOROCCO_PORTS.map((p) => [p.unlocode, p.nameFr, p.nameAr, p.city, p.coast, p.primaryRole]);
      break;
    case "stations":
      headers = ["ID", "Station (FR)", "Arabic", "City", "LGV", "Coords"];
      rows = MOROCCO_RAIL_STATIONS.map((s) => [s.id, s.nameFr, s.nameAr, s.city, s.lgv ? "Al Boraq" : "Classic", `${s.lat.toFixed(3)}, ${s.lon.toFixed(3)}`]);
      break;
    case "tribunals":
      headers = ["ID", "Court (FR)", "Arabic", "City", "Type", "Region"];
      rows = MOROCCO_RC_COURTS.map((t) => [t.id, t.nameFr, t.nameAr, t.city, t.courtType, t.regionCode]);
      break;
    case "zones":
      headers = ["ID", "Name (FR)", "Arabic", "City", "Sector", "Free Zone", "Website"];
      rows = MOROCCO_INDUSTRIAL_ZONES.map((z) => [z.id, z.nameFr, z.nameAr, z.city, z.sector, z.freeZone ? "Yes" : "No", z.website]);
      break;
    case "entities":
      headers = ["Acronym", "Name (FR)", "Category", "City", "Ticker", "Website"];
      rows = MOROCCO_PUBLIC_ENTITIES.map((e) => [e.acronym ?? "—", e.nameFr, e.category, e.city, e.ticker ?? "—", e.website]);
      break;
    case "postal":
      headers = ["Code", "City", "District / Quarter (FR)", "Arabic", "Region"];
      rows = MOROCCO_POSTAL_SECTORS.map((p) => [p.code, p.city, p.districtFr, p.districtAr, p.regionCode]);
      break;
    case "forms":
      headers = ["Code", "Name (FR)", "Law", "Min Capital", "Partners", "Tax"];
      rows = MOROCCO_CORPORATE_FORMS.map((f) => [f.code, f.nameFr, f.law, f.minCapital, f.minPartners, f.defaultTax]);
      break;
    case "acronyms":
      headers = ["Term", "Category", "Full Name (FR)", "Arabic", "Explanation"];
      rows = MOROCCO_ACRONYMS.map((a) => [a.term, a.category, a.fullFr, a.fullAr, a.explanation]);
      break;
    case "eservices":
      headers = ["Name", "Arabic", "Category", "URL", "Purpose"];
      rows = MOROCCO_E_SERVICES.map((s) => [s.name, s.nameAr, s.category, s.url, s.purpose]);
      break;
    case "hospitals":
      headers = ["Name (FR)", "Arabic", "City", "Kind", "Region"];
      rows = MOROCCO_HOSPITALS.map((h) => [h.nameFr, h.nameAr, h.city, h.kind, h.regionCode]);
      break;
    case "ministries":
      headers = ["Short", "Ministry (FR)", "Arabic", "Website", "Domain"];
      rows = MOROCCO_MINISTRIES.map((m) => [m.shortName, m.nameFr, m.nameAr, m.website, m.domain]);
      break;
    case "embassies":
      headers = ["Country", "Arabic", "City", "Type", "Phone Hint", "Website"];
      rows = MOROCCO_DIPLOMATIC_MISSIONS.map((d) => [d.country, d.countryAr, d.city, d.missionType, d.phoneHint ?? "—", d.website ?? "—"]);
      break;
    case "heritage":
      headers = ["Site (FR)", "Arabic", "City", "Category", "UNESCO", "Coords"];
      rows = MOROCCO_HERITAGE_SITES.map((s) => [s.nameFr, s.nameAr, s.city, s.category, s.unescoYear ? String(s.unescoYear) : "—", `${s.lat.toFixed(3)}, ${s.lon.toFixed(3)}`]);
      break;
    case "localities":
      headers = ["Code", "City (FR)", "Arabic", "Region"];
      rows = MOROCCO_RIB_LOCALITIES.map((l) => [l.code, l.cityFr, l.cityAr, l.regionCode]);
      break;
    case "dialcodes":
      headers = ["+CC", "Country", "Arabic", "Offset vs MA", "Note"];
      rows = INTERNATIONAL_DIAL_CODES.map((d) => [`+${d.cc}`, d.country, d.countryAr, `${d.tzDiffHoursFromMa >= 0 ? "+" : ""}${d.tzDiffHoursFromMa}h`, d.note]);
      break;
    case "currencies":
      headers = ["ISO", "Name (FR)", "Arabic", "Symbol", "Notes"];
      rows = BAM_QUOTED_CURRENCIES.map((c) => [c.iso, c.nameFr, c.nameAr, c.symbol, c.notes]);
      break;
    case "hs":
      headers = ["HS Ch.", "Label (FR)", "Label (EN)", "Typ. TVA %", "Regulatory Hint"];
      rows = MOROCCO_HS_CHAPTERS.map((c) => [c.chapter, c.labelFr, c.labelEn, `${c.typicalVatPct}%`, c.regulatoryHint]);
      break;
    case "portals":
      headers = ["ID", "Portal", "URL", "Purpose"];
      rows = OFFICIAL_MOROCCO_PORTALS.map((p) => [p.id, p.label, p.url, p.purpose]);
      break;
  }

  const filtered = rows.filter(match);
  if (dirSortCol !== null) {
    const col = dirSortCol;
    const mul = dirSortDir === "asc" ? 1 : -1;
    filtered.sort((a, b) => {
      const av = a[col] ?? "";
      const bv = b[col] ?? "";
      const an = Number(av);
      const bn = Number(bv);
      if (av !== "" && bv !== "" && Number.isFinite(an) && Number.isFinite(bn)) return (an - bn) * mul;
      return av.localeCompare(bv) * mul;
    });
  }
  const inspectQueries = filtered.map((r) => buildInspectQuery(cat, r));
  const wrap = $("dir-table-wrap");
  wrap.innerHTML = filtered.length > 0
    ? renderTable(headers, filtered, {
        sortable: true,
        ...(dirSortCol !== null ? { sortCol: dirSortCol, sortDir: dirSortDir } : {}),
        rowInspectQueries: inspectQueries,
      })
    : `<div class="muted" style="padding:14px">No rows match "${esc(dirFilter.value)}".</div>`;

  wrap.querySelectorAll<HTMLElement>("th[data-sort-col]").forEach((th) => {
    th.addEventListener("click", () => {
      const idx = Number(th.dataset.sortCol);
      if (dirSortCol === idx) dirSortDir = dirSortDir === "asc" ? "desc" : "asc";
      else { dirSortCol = idx; dirSortDir = "asc"; }
      renderDirectoryTable();
    });
  });

  wrap.querySelectorAll<HTMLElement>("tr[data-inspect]").forEach((tr) => {
    tr.addEventListener("click", () => {
      const q = tr.dataset.inspect;
      if (!q) return;
      omniInput.value = q;
      activateTab("omni");
      runOmni(q);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

dirCategory.addEventListener("change", () => {
  dirSortCol = null;
  renderDirectoryTable();
});
dirFilter.addEventListener("input", renderDirectoryTable);

// ---------------------------------------------------------------------------
// TAB 5: SHIPPING & CALENDAR SLA
// ---------------------------------------------------------------------------
function renderShippingQuotes(): void {
  const origin = ($("log-origin") as HTMLInputElement).value;
  const destination = ($("log-dest") as HTMLInputElement).value;
  const weightKg = Number(($("log-weight") as HTMLInputElement).value) || 0.5;
  const codAmountMad = Number(($("log-cod") as HTMLInputElement).value) || 0;
  const lengthCm = Number(($("log-l") as HTMLInputElement).value) || 0;
  const widthCm = Number(($("log-w") as HTMLInputElement).value) || 0;
  const heightCm = Number(($("log-h") as HTMLInputElement).value) || 0;
  const shipDateIso = ($("log-date") as HTMLInputElement).value;
  const fragile = ($("log-fragile") as HTMLInputElement).checked;

  const zone = resolveShippingZone(origin, destination);
  const quotes = compareCarrierQuotes({ origin, destination, weightKg, lengthCm, widthCm, heightCm, codAmountMad, fragile, shipDateIso });

  const headerHtml = `<div class="meta-bar">
    <span>Zone: <strong>Zone ${zone.zone}</strong></span>
    <span>Distance: <strong>${zone.distanceKm !== null ? `${zone.distanceKm} km` : "—"}</strong></span>
    <span>${esc(zone.rationale)}</span>
  </div>`;

  const cards = quotes
    .map((q, idx) => `<div class="quote-card${idx === 0 && q.feasible ? " best" : ""}">
      <div>
        <strong>${esc(q.carrierName)}</strong>
        <div class="muted" style="margin:3px 0 0;font-size:12px">
          Billable ${q.billableWeightKg} kg (actual ${q.actualWeightKg} / vol ${q.volumetricWeightKg}) ·
          SLA ${q.slaRangeDays[0]}–${q.slaRangeDays[1]} bus. days${q.etaLatestIso ? ` (ETA ${esc(q.etaEarliestIso ?? "")} → ${esc(q.etaLatestIso)})` : ""} ·
          Return ${q.estimatedReturnFeeMad} DH
        </div>
        ${q.reason ? `<div style="color:#f59e0b;font-size:11.5px;margin-top:3px">${esc(q.reason)}</div>` : ""}
      </div>
      <div class="quote-price">${q.totalMad.toFixed(2)} DH</div>
    </div>`)
    .join("");

  $("log-output").innerHTML = headerHtml + cards;
}

function renderCalendar(): void {
  const year = Math.min(2040, Math.max(2020, Number(($("cal-year") as HTMLInputElement).value) || 2026));
  const refIso = ($("cal-date") as HTMLInputElement).value || "2026-12-20";
  const policy = ($("cal-policy") as HTMLSelectElement).value as "t_plus_2" | "t_plus_3" | "weekly_friday" | "weekly_monday";
  const parsed = parseIsoDate(refIso);
  const hijriStr = parsed ? formatHijriLabel(gregorianToHijri(parsed.year, parsed.month, parsed.day), "fr") : "—";
  const hours = parsed ? getMoroccanWorkingHoursNote(refIso) : null;
  const payout = parsed ? estimateCodSettlement(refIso, policy) : null;

  $("cal-summary").innerHTML = `<div class="summary-grid">
    <div class="stat-tile"><div class="k">Hijri (Est.)</div><div class="v" style="font-size:15px">${esc(hijriStr)}</div></div>
    <div class="stat-tile"><div class="k">Working Day</div><div class="v" style="font-size:15px">${hours ? (hours.isWorkingDay ? "Open" : "Closed") : "—"}</div></div>
    <div class="stat-tile"><div class="k">COD Payout</div><div class="v" style="font-size:15px">${esc(payout?.settlementDate ?? "—")}</div></div>
    <div class="stat-tile"><div class="k">Admin Hours</div><div class="v" style="font-size:14px">${esc(hours?.adminHours ?? "—")}</div></div>
  </div>`;

  const holidays = getMoroccanHolidays(year);
  $("cal-table-wrap").innerHTML = renderTable(
    ["Date", "Holiday (FR)", "Arabic", "Type", "Days", "Lunar Est."],
    holidays.map((h) => [h.date, h.nameFr, h.nameAr, h.category, String(h.durationDays), h.isEstimatedLunar ? "Yes (±1d)" : "Fixed"])
  );
}

$("log-calc").addEventListener("click", renderShippingQuotes);
$("cal-calc").addEventListener("click", renderCalendar);

// Initial render
runOmni("0661234567");
renderDirectoryTable();
renderShippingQuotes();
renderCalendar();

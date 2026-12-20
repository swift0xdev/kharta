import { getMoroccanHolidays } from "@kharta/calendar-ma";
import { copyText, escapeHtml, formatMad, renderPlateHtml, renderPlateInlineHtml } from "@kharta/design-system";
import { omniLookup, scanTextIntelligence, type IntelCard } from "@kharta/intel-lookup";
import { compareCarrierQuotes } from "@kharta/logistics";
import {
  MOROCCAN_BANKS,
  MOROCCO_AIRPORTS,
  MOROCCO_CIN_SERIES,
  MOROCCO_INDUSTRIAL_ZONES,
  MOROCCO_PLATE_CODES,
  MOROCCO_PORTS,
  MOROCCO_RAIL_STATIONS,
  MOROCCO_RC_COURTS,
} from "@kharta/ma-directory";
import type { ShellStore } from "@kharta/shell-core";

function extractRegionCode(card: IntelCard): string | null {
  for (const f of card.fields) {
    if (f.label.toLowerCase().includes("region")) {
      const m = /\b(0[1-9]|1[0-2])\b/.exec(f.value);
      if (m?.[1]) return m[1];
    }
  }
  return null;
}

export function mountIntelView(root: HTMLElement, store: ShellStore): void {
  root.classList.add("flush");
  root.innerHTML = `<div class="k-col" style="flex:1;min-height:0;gap:0">
    <div class="k-row-between" style="padding:12px 16px;border-bottom:1px solid var(--k-border);background:var(--k-bg-panel);flex-wrap:wrap">
      <div class="k-seg" id="ih-tabs">
        <button class="active" data-tab="omni">Omni Search</button>
        <button data-tab="scanner">Text Scanner</button>
        <button data-tab="registry">Registries</button>
        <button data-tab="sla">Shipping &amp; Holidays</button>
      </div>
      <span class="k-badge ok">CNDP Loi 09-08 Safe</span>
    </div>

    <div id="ih-omni" class="k-split">
      <div class="k-split-side wide">
        <div class="k-pad" style="border-bottom:1px solid var(--k-border);display:flex;flex-direction:column;gap:8px">
          <form id="ih-form" class="k-row" autocomplete="off">
            <input id="ih-input" class="k-input" dir="ltr" spellcheck="false" type="text" placeholder="0661234567 · 12345-أ-26 · BE123456 · CMN · 007" />
            <button class="k-btn k-btn-primary" type="submit">Go</button>
          </form>
          <div class="k-row-wrap" style="gap:5px">
            ${["0661234567", "0700123456", "12345-أ-26", "BE123456", "007", "CMN", "MAPTM", "40000"]
              .map((s) => `<button class="k-btn k-btn-sm" data-sample="${escapeHtml(s)}">${renderPlateInlineHtml(s)}</button>`)
              .join("")}
          </div>
          <div class="k-dim mono" id="ih-meta">Type any Moroccan identifier</div>
        </div>
        <div id="ih-list" style="flex:1;overflow:auto"></div>
      </div>
      <div class="k-split-main k-pad" id="ih-detail">
        <div class="k-empty"><strong>Select or search an identifier</strong><span>Decodes IAM/Orange/Inwi telecom, plates (1–89), CNIE, banks/SWIFT, postcodes &amp; airports locally.</span></div>
      </div>
    </div>

    <div id="ih-scanner" class="k-view-scroll" hidden>
      <div class="k-page-head">
        <div>
          <h2 class="k-page-title">Message &amp; Invoice Scanner</h2>
          <p class="k-page-sub">Extracts structured entities locally and masks PII per CNDP Loi 09-08.</p>
        </div>
      </div>
      <textarea id="ih-scan-in" class="k-textarea" rows="5" spellcheck="false" placeholder="Paste any Darija/FR/AR message...">Salam bghit commande l 45 Bd Anfa Maarif 20060 Casa. Tel 0661234567, CIN BE123456, plate 12345-أ-26</textarea>
      <div class="k-row" style="margin:12px 0">
        <button id="ih-scan-run" class="k-btn k-btn-primary">Scan &amp; Redact</button>
        <button id="ih-scan-copy" class="k-btn">Copy Redacted</button>
      </div>
      <div id="ih-scan-out" class="k-col"></div>
    </div>

    <div id="ih-registry" class="k-view-scroll" hidden>
      <div class="k-row-between" style="margin-bottom:14px;flex-wrap:wrap">
        <div class="k-row">
          <select id="ih-reg-cat" class="k-select" style="width:240px">
            <option value="banks">BAM Banks &amp; SWIFT (${MOROCCAN_BANKS.length})</option>
            <option value="plates">Vehicle Plates 1–89 (${MOROCCO_PLATE_CODES.length})</option>
            <option value="cin">CNIE Prefixes (${MOROCCO_CIN_SERIES.length})</option>
            <option value="airports">ONDA Airports (${MOROCCO_AIRPORTS.length})</option>
            <option value="ports">Maritime Ports (${MOROCCO_PORTS.length})</option>
            <option value="stations">ONCF Rail Stations (${MOROCCO_RAIL_STATIONS.length})</option>
            <option value="zones">Free Zones &amp; Technoparks (${MOROCCO_INDUSTRIAL_ZONES.length})</option>
            <option value="tribunals">RC Tribunals (${MOROCCO_RC_COURTS.length})</option>
          </select>
          <input id="ih-reg-q" class="k-input" style="width:240px" placeholder="Filter registry..." />
        </div>
        <span class="k-dim mono" id="ih-reg-count">—</span>
      </div>
      <div id="ih-reg-table" class="k-table-wrap" style="max-height:calc(100vh - 200px)"></div>
    </div>

    <div id="ih-sla" class="k-view-scroll" hidden>
      <div class="k-grid-2">
        <div class="k-card k-col">
          <h3 style="margin:0;font-size:15px">COD Shipping Quote Estimator</h3>
          <div class="k-grid-2">
            <div class="k-field"><label>Origin</label><input id="sla-orig" class="k-input" value="Casablanca" /></div>
            <div class="k-field"><label>Destination</label><input id="sla-dest" class="k-input" value="Agadir" /></div>
            <div class="k-field"><label>Weight (kg)</label><input id="sla-kg" class="k-input" type="number" min="0.1" step="0.1" value="1.5" /></div>
            <div class="k-field"><label>COD (MAD)</label><input id="sla-cod" class="k-input" type="number" min="0" value="350" /></div>
          </div>
          <button id="sla-run" class="k-btn k-btn-primary">Compare Rate Templates</button>
          <div id="sla-out" class="k-col"></div>
        </div>
        <div class="k-card k-col">
          <h3 style="margin:0;font-size:15px">Moroccan Public Holidays (2026)</h3>
          <div id="sla-hol" class="k-table-wrap" style="max-height:380px"></div>
        </div>
      </div>
    </div>
  </div>`;

  let currentCards: readonly IntelCard[] = [];
  let selectedIdx = 0;

  const listHost = root.querySelector("#ih-list") as HTMLElement;
  const detailHost = root.querySelector("#ih-detail") as HTMLElement;
  const metaEl = root.querySelector("#ih-meta") as HTMLElement;
  const inputEl = root.querySelector("#ih-input") as HTMLInputElement;

  const renderDetail = () => {
    const card = currentCards[selectedIdx];
    if (!card) {
      detailHost.innerHTML = `<div class="k-empty"><strong>No matching Moroccan identifier</strong><span>Try 0661234567, 12345-أ-26, BE123456, 007, CMN, or 40000.</span></div>`;
      return;
    }
    const isPlate = card.kind === "plate";
    const tone = card.status === "ok" ? "ok" : card.status === "bad" ? "bad" : card.status === "warn" ? "warn" : "info";
    const regionCode = extractRegionCode(card);
    detailHost.innerHTML = `<div class="k-col" style="max-width:740px">
      <div class="k-card k-col">
        <div class="k-row-between" style="flex-wrap:wrap">
          <div>
            <div class="k-row" style="gap:10px;flex-wrap:wrap">
              <h2 style="margin:0;font-size:18px;letter-spacing:-0.02em">${escapeHtml(card.title)}</h2>
              <span class="k-badge ${tone}">${escapeHtml(card.badge)}</span>
            </div>
            ${card.subtitle ? `<div class="k-muted" style="margin-top:3px">${isPlate ? renderPlateInlineHtml(card.subtitle) : `<bdi dir="auto">${escapeHtml(card.subtitle)}</bdi>`}</div>` : ""}
          </div>
          <div class="k-row">
            ${regionCode ? `<button id="ih-open-map" class="k-btn k-btn-sm k-btn-primary">Open in Map</button>` : ""}
            <button id="ih-copy-json" class="k-btn k-btn-sm">Copy JSON</button>
          </div>
        </div>
        ${isPlate && card.subtitle ? `<div style="padding:6px 0">${renderPlateHtml(card.subtitle)}</div>` : ""}
        <div class="k-kv">
          ${card.fields
            .map((f) => {
              const isRtl = f.dir === "rtl";
              const isPlateVal = isPlate && f.label === "Formatted Plate";
              const valHtml = isPlateVal
                ? renderPlateInlineHtml(f.value)
                : isRtl
                ? `<span dir="rtl">${escapeHtml(f.value)}</span>`
                : escapeHtml(f.value);
              return `<div class="k-kv-row"><span class="k-kv-key">${escapeHtml(f.label)}</span><span class="k-kv-val${f.copyable ? " mono" : ""}">${valHtml}</span></div>`;
            })
            .join("")}
        </div>
        ${
          card.notes.length
            ? `<div style="padding-top:8px;border-top:1px solid var(--k-border)">${card.notes.map((n) => `<div class="k-dim" style="margin-bottom:3px">• ${escapeHtml(n)}</div>`).join("")}</div>`
            : ""
        }
      </div>
    </div>`;
    detailHost.querySelector("#ih-copy-json")?.addEventListener("click", () => copyText(JSON.stringify(card, null, 2), "Card JSON copied"));
    if (regionCode) {
      detailHost.querySelector("#ih-open-map")?.addEventListener("click", () => store.navigate("studio", { regionCode }));
    }
  };

  const runSearch = (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    inputEl.value = q;
    store.recordQuery(q);
    const t0 = performance.now();
    const res = omniLookup(q);
    const dt = (performance.now() - t0).toFixed(1);
    store.setState({ statusLatencyMs: Number(dt) });
    const confPct = Math.round(res.confidence <= 1 ? res.confidence * 100 : res.confidence);
    metaEl.textContent = `${res.detectedKind} · ${confPct}% · ${res.cards.length} card(s) · ${dt}ms`;
    currentCards = res.cards;
    selectedIdx = 0;

    listHost.innerHTML = currentCards
      .map(
        (c, i) => `<div class="ih-item${i === 0 ? " active" : ""}" data-idx="${i}">
          <div class="ih-item-top"><strong>${escapeHtml(c.title)}</strong><span class="k-badge ${c.status === "ok" ? "ok" : c.status === "bad" ? "bad" : c.status === "warn" ? "warn" : "info"}">${escapeHtml(c.badge)}</span></div>
          <small>${c.kind === "plate" && c.subtitle ? renderPlateInlineHtml(c.subtitle) : `<bdi dir="auto">${escapeHtml(c.subtitle ?? c.kind)}</bdi>`}</small>
        </div>`
      )
      .join("");
    listHost.querySelectorAll<HTMLElement>(".ih-item").forEach((el) =>
      el.addEventListener("click", () => {
        selectedIdx = Number(el.dataset.idx);
        listHost.querySelectorAll(".ih-item").forEach((x) => x.classList.toggle("active", x === el));
        renderDetail();
      })
    );
    renderDetail();
  };

  // Tabs
  const panels: Record<string, HTMLElement> = {
    omni: root.querySelector("#ih-omni")!,
    scanner: root.querySelector("#ih-scanner")!,
    registry: root.querySelector("#ih-registry")!,
    sla: root.querySelector("#ih-sla")!,
  };
  root.querySelectorAll<HTMLButtonElement>("#ih-tabs button").forEach((btn) =>
    btn.addEventListener("click", () => {
      const t = btn.dataset.tab!;
      root.querySelectorAll("#ih-tabs button").forEach((b) => b.classList.toggle("active", b === btn));
      Object.entries(panels).forEach(([k, el]) => {
        el.hidden = k !== t;
      });
    })
  );

  root.querySelector("#ih-form")!.addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch(inputEl.value);
  });
  root.querySelectorAll<HTMLButtonElement>("[data-sample]").forEach((b) =>
    b.addEventListener("click", () => runSearch(b.dataset.sample!))
  );

  // Scanner
  let lastRedacted = "";
  const runScan = () => {
    const txt = (root.querySelector("#ih-scan-in") as HTMLTextAreaElement).value;
    const out = scanTextIntelligence(txt);
    lastRedacted = out.privacySafeText;
    root.querySelector("#ih-scan-out")!.innerHTML = `
      <div class="k-card">
        <div class="k-section-title">CNDP-Safe Redacted Output (${out.cards.length} entities · ${out.maskedCount} masked)</div>
        <pre class="k-code">${escapeHtml(out.privacySafeText || "—")}</pre>
      </div>
      <div class="k-grid-2">
        ${out.cards
          .map(
            (c) => `<div class="k-card k-col" style="gap:6px">
              <div class="k-row-between"><strong>${escapeHtml(c.title)}</strong><span class="k-badge ${c.status === "ok" ? "ok" : c.status === "bad" ? "bad" : c.status === "warn" ? "warn" : "info"}">${escapeHtml(c.badge)}</span></div>
              <div class="k-dim">${c.kind === "plate" && c.subtitle ? renderPlateInlineHtml(c.subtitle) : `<bdi dir="auto">${escapeHtml(c.subtitle ?? "")}</bdi>`}</div>
            </div>`
          )
          .join("")}
      </div>`;
  };
  root.querySelector("#ih-scan-run")!.addEventListener("click", runScan);
  root.querySelector("#ih-scan-copy")!.addEventListener("click", () => {
    if (!lastRedacted) runScan();
    copyText(lastRedacted, "Redacted text copied");
  });

  // Registries
  const regDatasets: Record<string, () => Array<Record<string, unknown>>> = {
    banks: () => MOROCCAN_BANKS.map((b) => ({ code: b.code, name: b.nameFr, swift: b.swiftBic ?? "—", hq: b.headquarters })),
    plates: () => MOROCCO_PLATE_CODES.map((p) => ({ code: p.code, city: p.cityFr, arabic: p.cityAr, region: p.regionCode })),
    cin: () => MOROCCO_CIN_SERIES.map((c) => ({ prefix: c.prefix, city: c.cityFr, arabic: c.cityAr, region: c.regionCode })),
    airports: () => MOROCCO_AIRPORTS.map((a) => ({ iata: a.iata, icao: a.icao, name: a.nameFr, city: a.city })),
    ports: () => MOROCCO_PORTS.map((p) => ({ locode: p.unlocode, name: p.nameFr, city: p.city, coast: p.coast })),
    stations: () => MOROCCO_RAIL_STATIONS.map((s) => ({ id: s.id, name: s.nameFr, city: s.city, service: s.lgv ? "Al Boraq" : "Classic" })),
    zones: () => MOROCCO_INDUSTRIAL_ZONES.map((z) => ({ name: z.nameFr, city: z.city, sector: z.sector, zone: z.freeZone ? "Free Zone" : "Industrial" })),
    tribunals: () => MOROCCO_RC_COURTS.map((t) => ({ city: t.city, court: t.nameFr, type: t.courtType, region: t.regionCode })),
  };
  const renderRegistry = () => {
    const cat = (root.querySelector("#ih-reg-cat") as HTMLSelectElement).value;
    const q = (root.querySelector("#ih-reg-q") as HTMLInputElement).value.trim().toLowerCase();
    const all = regDatasets[cat]?.() ?? [];
    const rows = q ? all.filter((r) => Object.values(r).some((v) => String(v ?? "").toLowerCase().includes(q))) : all;
    (root.querySelector("#ih-reg-count") as HTMLElement).textContent = `${rows.length} / ${all.length} rows`;
    if (rows.length === 0) {
      root.querySelector("#ih-reg-table")!.innerHTML = `<div class="k-empty"><strong>No matching rows</strong></div>`;
      return;
    }
    const cols = Object.keys(rows[0]!);
    root.querySelector("#ih-reg-table")!.innerHTML = `<table class="k-table"><thead><tr>${cols.map((c) => `<th>${escapeHtml(c)}</th>`).join("")}</tr></thead><tbody>${rows
      .slice(0, 200)
      .map((r) => `<tr>${cols.map((c) => `<td${c === "arabic" ? ' dir="rtl"' : ""}>${escapeHtml(String(r[c] ?? ""))}</td>`).join("")}</tr>`)
      .join("")}</tbody></table>`;
  };
  root.querySelector("#ih-reg-cat")!.addEventListener("change", renderRegistry);
  root.querySelector("#ih-reg-q")!.addEventListener("input", renderRegistry);
  renderRegistry();

  // Shipping & Holidays
  const runSla = () => {
    const quotes = compareCarrierQuotes({
      origin: (root.querySelector("#sla-orig") as HTMLInputElement).value,
      destination: (root.querySelector("#sla-dest") as HTMLInputElement).value,
      weightKg: Number((root.querySelector("#sla-kg") as HTMLInputElement).value) || 1,
      codAmountMad: Number((root.querySelector("#sla-cod") as HTMLInputElement).value) || 0,
    });
    root.querySelector("#sla-out")!.innerHTML = quotes
      .map(
        (q, i) => `<div class="k-row-between" style="padding:9px 11px;border-radius:8px;border:1px solid ${i === 0 ? "var(--k-accent)" : "var(--k-border)"};background:var(--k-bg-control)">
          <div style="min-width:0"><strong>${escapeHtml(q.carrierName)}</strong><div class="k-dim">Zone ${q.zone} · ${q.slaRangeDays[0]}–${q.slaRangeDays[1]}d</div></div>
          <span class="mono" style="color:var(--k-accent);font-weight:700;white-space:nowrap">${formatMad(q.totalMad, 2)}</span>
        </div>`
      )
      .join("");
  };
  root.querySelector("#sla-run")!.addEventListener("click", runSla);
  runSla();
  const hols = getMoroccanHolidays(2026);
  root.querySelector("#sla-hol")!.innerHTML = `<table class="k-table"><thead><tr><th>Date</th><th>Holiday</th><th>Type</th></tr></thead><tbody>${hols
    .map((h) => `<tr><td class="mono">${escapeHtml(h.date)}</td><td style="white-space:normal">${escapeHtml(h.nameFr)}</td><td><span class="k-badge ${h.category === "national" ? "brass" : "ok"}">${escapeHtml(h.category)}</span></td></tr>`)
    .join("")}</tbody></table>`;

  store.subscribe((s, p) => {
    if (s.lastIntent !== p.lastIntent && s.lastIntent?.view === "intel" && s.lastIntent.payload?.query) {
      root.querySelector<HTMLButtonElement>('#ih-tabs button[data-tab="omni"]')?.click();
      runSearch(String(s.lastIntent.payload.query));
    }
  });

  runSearch("0661234567");
}

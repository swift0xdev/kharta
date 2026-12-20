import {
  renderWaterfallChart,
} from "@kharta/charts";
import { simulateCodEconomics } from "@kharta/morocco-finance";
import {
  arabicToArabizi,
  arabiziToArabic,
  classifyCodIntent,
  detectMoroccanLanguage,
  parseMoroccanAddress,
} from "@kharta/nlp-darija";
import { renderMoroccanInvoiceHtml } from "@kharta/rtl-pdf";
import { buildIce, buildRib } from "@kharta/ma-standards";
import {
  buildZelligeRosette,
  exportZelligeDxf,
  exportZelligeGlsl,
  exportZelligeObj,
  exportZelligeSvg,
  type SymmetryFold,
  type ZelligePaletteId,
} from "@kharta/zellige";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function download(name: string, body: string, mime: string): void {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: mime }));
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Mount interactive v0.4 Workbench Drawer tabs inside Kharta Studio (zero Node deps). */
export function initStudioWorkbench(
  toast: (msg: string) => void,
  getThemeId: () => string = () => "zellige"
): { syncTheme: () => void } {
  const drawer = $("wb-drawer");
  const openBtn = $("btn-workbench");
  const closeBtn = $("wb-close");

  openBtn.addEventListener("click", () => {
    drawer.hidden = false;
    renderCod();
    renderZellige();
    renderNlp();
  });
  closeBtn.addEventListener("click", () => { drawer.hidden = true; });
  drawer.addEventListener("click", (e) => {
    if (e.target === drawer) drawer.hidden = true;
  });

  document.querySelectorAll<HTMLButtonElement>(".wb-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab!;
      document.querySelectorAll(".wb-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll<HTMLElement>(".wb-pane").forEach((pane) => {
        pane.hidden = pane.id !== `wb-${target}`;
      });
      if (target === "invoice" && !$<HTMLIFrameElement>("inv-frame").srcdoc) {
        $("inv-generate").click();
      }
    });
  });

  // Tab 1: COD Unit Economics + Waterfall SVG
  const numVal = (id: string, fallback: number) => {
    const raw = $<HTMLInputElement>(id).value.trim();
    if (!raw) return fallback;
    const v = Number(raw);
    return Number.isFinite(v) ? Math.max(0, v) : fallback;
  };
  const renderCod = () => {
    const res = simulateCodEconomics({
      rawOrders: numVal("cod-raw", 500),
      salePriceMad: numVal("cod-price", 299),
      cogsMad: numVal("cod-cogs", 75),
      packagingMad: numVal("cod-pack", 8),
      cplMad: numVal("cod-cpl", 28),
      confirmationRatePct: numVal("cod-conf", 72),
      deliveryRatePct: numVal("cod-deliv", 68),
      deliveryFeeMad: numVal("cod-fee", 35),
      returnFeeMad: numVal("cod-rts", 15),
    });

    $("cod-kpis").innerHTML = [
      ["DELIVERED", `${res.deliveredOrders}/${res.rawOrders}`],
      ["REVENUE", `${res.revenueMad.toLocaleString()} MAD`],
      ["NET PROFIT", `${res.netProfitMad.toLocaleString()} MAD`],
      ["NET MARGIN", `${res.netMarginPct.toFixed(1)}%`],
      ["BREAK-EVEN DELIV", `${res.breakEvenDeliveryRatePct.toFixed(1)}%`],
      ["MAX CPL", `${res.breakEvenCplMad.toFixed(1)} MAD`],
    ]
      .map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`)
      .join("");

    const activeTheme = getThemeId();
    const chartTheme =
      activeTheme === "light" || activeTheme === "print"
        ? "paper"
        : activeTheme === "sahara"
          ? "marrakech"
          : "obsidian";

    $("cod-chart").innerHTML = renderWaterfallChart(
      [
        { label: "Revenue", value: res.revenueMad, kind: "total" },
        { label: "COGS", value: -res.cogsTotalMad },
        { label: "Ads (CPL)", value: -res.adSpendMad },
        { label: "Delivery", value: -res.deliveryFeesTotalMad },
        { label: "RTS Fees", value: -res.returnFeesTotalMad },
        { label: "Packaging", value: -res.packagingTotalMad },
        { label: "Net Profit", value: res.netProfitMad, kind: "total" },
      ],
      {
        title: "COD Unit Economics Waterfall (MAD)",
        subtitle: `${res.confirmedOrders} confirmed · ${res.deliveredOrders} delivered · ${res.returnedOrders} RTS`,
        width: 720,
        height: 330,
        theme: chartTheme,
      }
    );
  };
  ["cod-raw", "cod-price", "cod-cogs", "cod-pack", "cod-cpl", "cod-conf", "cod-deliv", "cod-fee", "cod-rts"].forEach(
    (id) => $(id).addEventListener("input", renderCod)
  );

  // Tab 2: Darija / Arabizi Reader (visual cards, no raw JSON dump)
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const renderNlp = () => {
    const text = $<HTMLTextAreaElement>("nlp-input").value.trim();
    const box = $("nlp-results");
    if (!text) {
      box.innerHTML = `<div class="ma-empty" style="grid-column:1/-1">Click an example above or type any Moroccan Darija / French / Arabic message.</div>`;
      return;
    }
    const lang = detectMoroccanLanguage(text);
    const intent = classifyCodIntent(text);
    const addr = parseMoroccanAddress(text);
    const translit = /[\u0600-\u06FF]/.test(text) ? arabicToArabizi(text) : arabiziToArabic(text);

    const slotChips = [
      intent.slots.city ? `City: ${intent.slots.city}` : null,
      intent.slots.amountMad ? `Price: ${intent.slots.amountMad} MAD` : null,
      intent.slots.quantity ? `Qty: ${intent.slots.quantity}` : null,
      intent.slots.phone ? `Phone: ${intent.slots.phone}` : null,
      intent.slots.timeHint ? `When: ${intent.slots.timeHint}` : null,
      intent.slots.timeWindow ? `Window: ${intent.slots.timeWindow}` : null,
    ].filter((x): x is string => x !== null);

    const addrFields = [
      ["City", addr.city ? `${addr.city}${addr.cityAr ? ` (${addr.cityAr})` : ""}` : null],
      ["Street", addr.street],
      ["District", addr.neighbourhood],
      ["Building", addr.building],
      ["Floor", addr.floor],
      ["Apartment", addr.apartment],
      ["Postcode", addr.postcode],
      ["Phone", addr.phone],
    ].filter((pair): pair is [string, string] => Boolean(pair[1]));

    box.innerHTML =
      `<div class="id-card ok">` +
      `<div class="id-card-top"><span class="id-card-kind">Detected Intent</span><span class="id-badge ok">${esc(intent.intent.replace(/_/g, " ").toUpperCase())}</span></div>` +
      `<div class="id-rows">` +
      `<div class="id-row"><span>Language</span><strong>${esc(lang.primary)}</strong></div>` +
      `<div class="id-row"><span>Confidence</span><strong>${Math.round(intent.confidence * 100)}%</strong></div>` +
      `</div>` +
      (slotChips.length > 0 ? `<div class="nlp-chips">${slotChips.map((c) => `<span class="nlp-chip">${esc(c)}</span>`).join("")}</div>` : "") +
      `</div>` +
      `<div class="id-card">` +
      `<div class="id-card-top"><span class="id-card-kind">${/[\u0600-\u06FF]/.test(text) ? "Arabizi Reading" : "Arabic Script"}</span><span class="id-badge info">TRANSLIT</span></div>` +
      `<div class="safe-box" dir="${/[\u0600-\u06FF]/.test(translit) ? "rtl" : "ltr"}">${esc(translit)}</div>` +
      `</div>` +
      `<div class="id-card" style="grid-column:1/-1">` +
      `<div class="id-card-top"><span class="id-card-kind">Parsed Moroccan Address</span><span class="id-badge ${addrFields.length ? "ok" : "info"}">${Math.round(addr.confidence * 100)}% match</span></div>` +
      (addrFields.length > 0
        ? `<div class="id-rows">${addrFields.map(([k, v]) => `<div class="id-row"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join("")}</div>`
        : `<div class="ma-sub">No street or city fields detected in this message.</div>`) +
      `</div>`;
  };
  $("nlp-input").addEventListener("input", renderNlp);
  $("nlp-sample-order").addEventListener("click", () => {
    $<HTMLTextAreaElement>("nlp-input").value =
      "salam khoya wakha konfirmi liya commande dyal 2 hbat b 299 dh, livraison ghda l3chiya l cha9a 12 imm 45 bd Mohammed V hay Maarif casa 0661234567";
    renderNlp();
  });
  $("nlp-sample-ar").addEventListener("click", () => {
    $<HTMLTextAreaElement>("nlp-input").value =
      "عافاك بدل العنوان لشقة 4 عمارة 18 شارع الحسن الثاني حي أكدال الرباط 10000";
    renderNlp();
  });

  // Tab 3: Parametric Zellige Quick-Lab
  const renderZellige = () => {
    const fold = Number($<HTMLSelectElement>("zl-fold").value) as SymmetryFold;
    const palette = $<HTMLSelectElement>("zl-pal").value as ZelligePaletteId;
    const angle = Number($<HTMLInputElement>("zl-angle").value);
    $("zl-angle-val").textContent = `${angle}°`;
    const cell = buildZelligeRosette({ fold, palette, contactAngleDeg: angle, radius: 92, mortarGap: 1.4 });
    $("zl-preview").innerHTML = exportZelligeSvg(cell, { fold, palette, contactAngleDeg: angle });
  };
  ["zl-fold", "zl-pal", "zl-angle"].forEach((id) => $(id).addEventListener("input", renderZellige));
  $("zl-dxf").addEventListener("click", () => {
    const fold = Number($<HTMLSelectElement>("zl-fold").value) as SymmetryFold;
    const palette = $<HTMLSelectElement>("zl-pal").value as ZelligePaletteId;
    const angle = Number($<HTMLInputElement>("zl-angle").value);
    const cell = buildZelligeRosette({ fold, palette, contactAngleDeg: angle, radius: 92 });
    download(`kharta-zellige-${fold}fold.dxf`, exportZelligeDxf(cell, "mm"), "application/dxf");
    toast("Downloaded CNC DXF");
  });
  $("zl-obj").addEventListener("click", () => {
    const fold = Number($<HTMLSelectElement>("zl-fold").value) as SymmetryFold;
    const palette = $<HTMLSelectElement>("zl-pal").value as ZelligePaletteId;
    const cell = buildZelligeRosette({ fold, palette, radius: 92 });
    download(`kharta-zellige-${fold}fold.obj`, exportZelligeObj(cell), "text/plain");
    toast("Downloaded 3D Wavefront OBJ");
  });
  $("zl-glsl").addEventListener("click", () => {
    const fold = Number($<HTMLSelectElement>("zl-fold").value) as SymmetryFold;
    const palette = $<HTMLSelectElement>("zl-pal").value as ZelligePaletteId;
    download(`kharta-zellige-${fold}fold.frag`, exportZelligeGlsl({ fold, palette }), "text/plain");
    toast("Downloaded GLSL shader");
  });

  // Tab 4: BiDi Moroccan Facture Generator
  $("inv-generate").addEventListener("click", () => {
    const sellerName = $<HTMLInputElement>("inv-seller").value.trim() || "Atlas Digital SARL";
    const buyerName = $<HTMLInputElement>("inv-buyer").value.trim() || "Casablanca Tech SA";
    const desc = $<HTMLInputElement>("inv-desc").value.trim() || "Intégration moteur géospatial Kharta";
    const amountHt = Number($<HTMLInputElement>("inv-ht").value) || 12000;
    const qty = Math.max(1, Number($<HTMLInputElement>("inv-qty").value) || 1);
    const html = renderMoroccanInvoiceHtml({
      kind: "facture",
      number: `FA-2026-${String(Math.floor(Math.random() * 900 + 100))}`,
      issueDate: new Date().toISOString().slice(0, 10),
      seller: {
        name: sellerName,
        nameAr: "شركة أطلس ديجيتال",
        address: "Bd d'Anfa, Imm 42",
        city: "Casablanca",
        ice: "003976749000084",
        rib: buildRib("007", "810", "0000123456789234"),
      },
      buyer: {
        name: buyerName,
        address: "Av Mohammed V, Agdal",
        city: "Rabat",
        ice: buildIce("002458193", "0000"),
      },
      lines: [
        {
          description: desc,
          descriptionAr: "تطوير ودمج محرك الخرائط",
          quantity: qty,
          unitPriceHtMad: amountHt,
          tvaRate: 20,
        },
      ],
    });
    const iframe = $<HTMLIFrameElement>("inv-frame");
    iframe.srcdoc = html;
    $("inv-download").onclick = () => {
      download("kharta-facture-bidi.html", html, "text/html;charset=utf-8");
      toast("Downloaded printable BiDi Facture HTML");
    };
  });

  return {
    syncTheme: () => {
      if (!drawer.hidden) renderCod();
    },
  };
}

/**
 * Printable BiDi Arabic/French Moroccan Business Templates & Simpl-TVA / Simpl-IS XML Builders.
 * All dynamic strings are strictly HTML/XML-escaped against injection.
 */
import { roundMad } from "./rule-packs.js";

function esc(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export interface InvoiceLineItem {
  readonly description: string;
  readonly quantity: number;
  readonly unitPriceHtMad: number;
  readonly vatRatePct?: number; // default 20
}

export interface MoroccanInvoiceDoc {
  readonly kind: "FACTURE" | "DEVIS";
  readonly number: string;
  readonly issueDateIso: string;
  readonly dueDateIso?: string;
  readonly seller: {
    readonly legalName: string;
    readonly ice: string;
    readonly ifNumber: string;
    readonly rcNumber: string;
    readonly address: string;
    readonly city: string;
    readonly rib?: string;
  };
  readonly client: {
    readonly name: string;
    readonly ice?: string;
    readonly address: string;
    readonly city: string;
  };
  readonly lines: readonly InvoiceLineItem[];
  readonly paymentMethod?: "virement" | "cheque" | "especes" | "carte";
  readonly notes?: string;
}

export interface InvoiceTotals {
  readonly subtotalHtMad: number;
  readonly vatTotalMad: number;
  readonly timbreMad: number;
  readonly totalTtcMad: number;
  readonly vatByRate: readonly { readonly ratePct: number; readonly baseHtMad: number; readonly vatMad: number }[];
}

export function computeInvoiceTotals(doc: Pick<MoroccanInvoiceDoc, "lines" | "paymentMethod">): InvoiceTotals {
  const rateBuckets = new Map<number, { base: number; vat: number }>();
  let subtotal = 0;
  let vatTotal = 0;
  for (const line of doc.lines) {
    const qty = Math.max(0, line.quantity);
    const price = Math.max(0, line.unitPriceHtMad);
    const rate = line.vatRatePct ?? 20;
    const base = qty * price;
    const vat = base * (rate / 100);
    subtotal += base;
    vatTotal += vat;
    const prev = rateBuckets.get(rate) ?? { base: 0, vat: 0 };
    rateBuckets.set(rate, { base: prev.base + base, vat: prev.vat + vat });
  }
  const gross = subtotal + vatTotal;
  // Moroccan droit de timbre on cash receipts (0.25%)
  const timbre = doc.paymentMethod === "especes" ? roundMad(gross * 0.0025) : 0;
  return {
    subtotalHtMad: roundMad(subtotal),
    vatTotalMad: roundMad(vatTotal),
    timbreMad: timbre,
    totalTtcMad: roundMad(gross + timbre),
    vatByRate: [...rateBuckets.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([ratePct, v]) => ({ ratePct, baseHtMad: roundMad(v.base), vatMad: roundMad(v.vat) })),
  };
}

export function renderMoroccanInvoiceHtml(doc: MoroccanInvoiceDoc): string {
  const totals = computeInvoiceTotals(doc);
  const arTitle = doc.kind === "FACTURE" ? "فاتورة" : "عرض أسعار";
  const rows = doc.lines
    .map((line) => {
      const rate = line.vatRatePct ?? 20;
      const lineHt = roundMad(Math.max(0, line.quantity) * Math.max(0, line.unitPriceHtMad));
      const lineVat = roundMad(lineHt * (rate / 100));
      return `<tr>
        <td>${esc(line.description)}</td>
        <td class="num">${line.quantity}</td>
        <td class="num">${line.unitPriceHtMad.toFixed(2)}</td>
        <td class="num">${rate}%</td>
        <td class="num">${lineHt.toFixed(2)}</td>
        <td class="num">${(lineHt + lineVat).toFixed(2)}</td>
      </tr>`;
    })
    .join("\n");

  const vatSummary = totals.vatByRate
    .map(
      (v) =>
        `<tr><td>TVA ${v.ratePct}%</td><td class="num">${v.baseHtMad.toFixed(2)}</td><td class="num">${v.vatMad.toFixed(2)}</td></tr>`
    )
    .join("\n");

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>${esc(doc.kind)} ${esc(doc.number)}</title>
  <style>
    body { font-family: Inter, "Segoe UI", "Noto Sans Arabic", Arial, sans-serif; color:#0f172a; margin:0; padding:28px; background:#fff; }
    .sheet { max-width:820px; margin:0 auto; border:1px solid #cbd5e1; border-radius:10px; padding:26px; }
    .head { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #0f766e; padding-bottom:14px; margin-bottom:18px; }
    h1 { margin:0; font-size:22px; color:#0f172a; }
    .ar { font-size:20px; color:#0f766e; font-weight:700; }
    .meta { font-size:12px; color:#475569; line-height:1.55; }
    .parties { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:20px; font-size:12.5px; }
    .box { background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px; }
    table { width:100%; border-collapse:collapse; font-size:12px; margin-bottom:16px; }
    th { background:#0f172a; color:#f8fafc; padding:8px; text-align:left; }
    td { border-bottom:1px solid #e2e8f0; padding:8px; }
    .num { text-align:right; font-variant-numeric:tabular-nums; }
    .totals { display:flex; justify-content:space-between; gap:20px; align-items:flex-start; }
    .grand { min-width:260px; border:1px solid #0f766e; border-radius:8px; padding:12px; background:#f0fdfa; font-size:13px; }
    .grand .row { display:flex; justify-content:space-between; padding:3px 0; }
    .grand .total { border-top:1px solid #0f766e; margin-top:6px; padding-top:6px; font-weight:800; font-size:15px; }
    .foot { margin-top:20px; border-top:1px solid #e2e8f0; padding-top:10px; font-size:11px; color:#64748b; }
    @media print { body { padding:0; } .sheet { border:none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="head">
      <div>
        <h1>${esc(doc.kind)} N° ${esc(doc.number)}</h1>
        <div class="meta">Date: ${esc(doc.issueDateIso)}${doc.dueDateIso ? ` · Échéance: ${esc(doc.dueDateIso)}` : ""}</div>
      </div>
      <div class="ar" dir="rtl">${arTitle}</div>
    </div>
    <div class="parties">
      <div class="box">
        <strong>${esc(doc.seller.legalName)}</strong><br/>
        ${esc(doc.seller.address)}, ${esc(doc.seller.city)}<br/>
        ICE: <code>${esc(doc.seller.ice)}</code> · IF: <code>${esc(doc.seller.ifNumber)}</code> · RC: <code>${esc(doc.seller.rcNumber)}</code>
        ${doc.seller.rib ? `<br/>RIB: <code>${esc(doc.seller.rib)}</code>` : ""}
      </div>
      <div class="box">
        <strong>Client / العميل:</strong><br/>
        ${esc(doc.client.name)}<br/>
        ${esc(doc.client.address)}, ${esc(doc.client.city)}
        ${doc.client.ice ? `<br/>ICE Client: <code>${esc(doc.client.ice)}</code>` : ""}
      </div>
    </div>
    <table>
      <thead><tr><th>Désignation</th><th class="num">Qté</th><th class="num">PU HT</th><th class="num">TVA</th><th class="num">Total HT</th><th class="num">Total TTC</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="totals">
      <table style="max-width:300px">
        <thead><tr><th>Ventilation TVA</th><th class="num">Base HT</th><th class="num">TVA</th></tr></thead>
        <tbody>${vatSummary}</tbody>
      </table>
      <div class="grand">
        <div class="row"><span>Total HT</span><span>${totals.subtotalHtMad.toFixed(2)} MAD</span></div>
        <div class="row"><span>Total TVA</span><span>${totals.vatTotalMad.toFixed(2)} MAD</span></div>
        ${totals.timbreMad > 0 ? `<div class="row"><span>Droit de timbre (0.25%)</span><span>${totals.timbreMad.toFixed(2)} MAD</span></div>` : ""}
        <div class="row total"><span>Net à payer TTC</span><span>${totals.totalTtcMad.toFixed(2)} MAD</span></div>
      </div>
    </div>
    ${doc.notes ? `<div class="box" style="margin-top:10px;font-size:12px;">${esc(doc.notes)}</div>` : ""}
    <div class="foot">
      ${esc(doc.seller.legalName)} — ICE ${esc(doc.seller.ice)} · IF ${esc(doc.seller.ifNumber)} · RC ${esc(doc.seller.rcNumber)} — Mode de règlement: ${esc(doc.paymentMethod ?? "virement")}
    </div>
  </div>
</body>
</html>`;
}

export interface SimplTvaDeductionEntry {
  readonly orderNum: number;
  readonly invoiceNumber: string;
  readonly supplierName: string;
  readonly supplierIf: string;
  readonly supplierIce: string;
  readonly description: string;
  readonly amountHtMad: number;
  readonly vatRatePct: number;
  readonly vatAmountMad: number;
  readonly invoiceDateIso: string;
  readonly paymentDateIso: string;
  readonly paymentModeCode: 1 | 2 | 3 | 4 | 5; // 1=espèces, 2=chèque, 3=prélèvement, 4=virement, 5=effet
}

/**
 * Generate a structural DGI Simpl-TVA XML deduction schedule (Relevé des déductions)
 * suitable for accountant review and pre-validation before portal submission.
 */
export function buildSimplTvaXml(options: {
  readonly declarantIf: string;
  readonly year: number;
  readonly period: number; // month 1..12 or quarter 1..4
  readonly regime: "1" | "2"; // 1=mensuel, 2=trimestriel
  readonly deductions: readonly SimplTvaDeductionEntry[];
}): string {
  const rd = options.deductions
    .map(
      (d) => `    <rd>
      <ord>${d.orderNum}</ord>
      <num>${esc(d.invoiceNumber)}</num>
      <des>${esc(d.description)}</des>
      <mht>${roundMad(d.amountHtMad).toFixed(2)}</mht>
      <tva>${roundMad(d.vatAmountMad).toFixed(2)}</tva>
      <ttc>${roundMad(d.amountHtMad + d.vatAmountMad).toFixed(2)}</ttc>
      <refF>
        <if>${esc(d.supplierIf)}</if>
        <nom>${esc(d.supplierName)}</nom>
        <ice>${esc(d.supplierIce)}</ice>
      </refF>
      <tx>${d.vatRatePct}</tx>
      <mp><id>${d.paymentModeCode}</id></mp>
      <dpai>${esc(d.paymentDateIso)}</dpai>
      <dfac>${esc(d.invoiceDateIso)}</dfac>
    </rd>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<DeclarationReleveDeduction>
  <identifiantFiscal>${esc(options.declarantIf)}</identifiantFiscal>
  <annee>${options.year}</annee>
  <periode>${options.period}</periode>
  <regime>${options.regime}</regime>
  <releveDeductions>
${rd}
  </releveDeductions>
</DeclarationReleveDeduction>`;
}

/**
 * Generate a printable Moroccan Attestation de Salaire / Work Certificate (FR + AR).
 */
export function renderAttestationTravailHtml(options: {
  readonly companyName: string;
  readonly companyIce: string;
  readonly companyCity: string;
  readonly employeeFullName: string;
  readonly cinMasked: string;
  readonly position: string;
  readonly startDateIso: string;
  readonly issueDateIso: string;
  readonly grossMonthlyMad?: number;
}): string {
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Attestation de Travail</title>
  <style>
    body { font-family: Georgia, "Times New Roman", "Noto Sans Arabic", serif; padding:44px; color:#111827; max-width:740px; margin:auto; line-height:1.8; }
    h1 { text-align:center; letter-spacing:.08em; border-bottom:2px solid #0f766e; padding-bottom:10px; }
    .ar-title { text-align:center; font-size:20px; color:#0f766e; margin-top:-6px; }
    .meta { font-size:13px; color:#4b5563; margin-bottom:28px; text-align:center; }
    .sig { margin-top:54px; display:flex; justify-content:space-between; font-size:13px; }
    @media print { body { padding:20px; } }
  </style>
</head>
<body>
  <h1>ATTESTATION DE TRAVAIL</h1>
  <div class="ar-title" dir="rtl">شهادة العمل</div>
  <div class="meta">${esc(options.companyName)} — ICE: ${esc(options.companyIce)} — ${esc(options.companyCity)}</div>
  <p>Nous soussignés, <strong>${esc(options.companyName)}</strong>, attestons que M./Mme <strong>${esc(options.employeeFullName)}</strong>, titulaire de la CNIE n° <code>${esc(options.cinMasked)}</code>, occupe le poste de <strong>${esc(options.position)}</strong> au sein de notre société depuis le <strong>${esc(options.startDateIso)}</strong> à ce jour.</p>
  ${options.grossMonthlyMad !== undefined ? `<p>Rémunération mensuelle brute indicative : <strong>${options.grossMonthlyMad.toFixed(2)} MAD</strong>.</p>` : ""}
  <p>La présente attestation est délivrée à l’intéressé(e), à sa demande, pour servir et valoir ce que de droit.</p>
  <div class="sig">
    <div>Fait à ${esc(options.companyCity)}, le ${esc(options.issueDateIso)}</div>
    <div>Cachet et signature de la Direction</div>
  </div>
</body>
</html>`;
}

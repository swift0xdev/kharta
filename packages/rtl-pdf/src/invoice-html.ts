import { centimesToMad, computeInvoiceTotals, type InvoiceLineInput } from "@kharta/morocco-finance";
import { madToFrenchWords, validateIce, validateRib } from "@kharta/ma-standards";

export interface CompanyParty {
  name: string;
  nameAr?: string;
  address: string;
  city: string;
  ice: string;
  ifNumber?: string;
  rc?: string;
  patente?: string;
  cnss?: string;
  rib?: string;
  phone?: string;
  email?: string;
}

export interface MoroccanInvoiceInput {
  kind: "facture" | "devis" | "avoir";
  number: string;
  issueDate: string;
  dueDate?: string;
  seller: CompanyParty;
  buyer: CompanyParty;
  lines: readonly InvoiceLineInput[];
  notes?: string;
  accentHex?: string;
}

function esc(s: string | undefined): string {
  if (!s) return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function fmtMad(c: number): string {
  return `${centimesToMad(c).toFixed(2)} MAD`;
}

/**
 * Render a print-exact A4 BiDi (Arabic RTL + French LTR + Tifinagh) Moroccan Facture / Devis HTML document
 * ready for headless Chromium print-to-PDF or direct browser printing.
 */
export function renderMoroccanInvoiceHtml(inv: MoroccanInvoiceInput): string {
  const totals = computeInvoiceTotals(inv.lines);
  const accent = inv.accentHex ?? "#006233";
  const sellerIce = validateIce(inv.seller.ice);
  const buyerIce = validateIce(inv.buyer.ice);
  const sellerRib = inv.seller.rib ? validateRib(inv.seller.rib) : null;
  const kindLabel =
    inv.kind === "facture" ? "FACTURE · فاتورة" : inv.kind === "devis" ? "DEVIS · عرض سعر" : "AVOIR · إشعار دائن";
  const legalWords = madToFrenchWords(totals.totalTtcMad);

  const lineRows = totals.lines
    .map(
      (l) => `
      <tr>
        <td>
          <strong>${esc(l.description)}</strong>
          ${l.descriptionAr ? `<div class="ar" dir="rtl">${esc(l.descriptionAr)}</div>` : ""}
        </td>
        <td class="num">${l.quantity}</td>
        <td class="num">${fmtMad(l.unitPriceHtCentimes)}</td>
        <td class="num">${l.tvaRate}%</td>
        <td class="num"><strong>${fmtMad(l.netHtCentimes)}</strong></td>
      </tr>`
    )
    .join("");

  const tvaRows = totals.tvaBreakdown
    .map(
      (b) => `<tr><td>TVA ${b.rate}% (Base ${fmtMad(b.baseHtCentimes)})</td><td class="num">${fmtMad(b.tvaCentimes)}</td></tr>`
    )
    .join("");

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="UTF-8"/>
<title>${esc(kindLabel)} ${esc(inv.number)}</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: "Segoe UI", system-ui, "Noto Sans Arabic", Tahoma, sans-serif; color: #0f172a; background: #fff; font-size: 12px; line-height: 1.45; }
  .sheet { max-width: 820px; margin: 0 auto; padding: 24px; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid ${accent}; padding-bottom: 16px; }
  .title { font-size: 22px; font-weight: 800; color: ${accent}; letter-spacing: 0.04em; }
  .meta { text-align: right; font-family: ui-monospace, monospace; font-size: 11px; color: #334155; }
  .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
  .card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; background: #f8fafc; }
  .card h3 { font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-bottom: 6px; }
  .ar { color: #334155; font-size: 12px; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  th { background: #0f172a; color: #fff; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.05em; padding: 9px 10px; text-align: left; }
  td { border-bottom: 1px solid #e2e8f0; padding: 9px 10px; vertical-align: top; }
  .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .totals { width: 320px; margin: 18px 0 0 auto; }
  .totals td { padding: 6px 10px; }
  .grand { background: ${accent}; color: #fff; font-weight: 800; font-size: 14px; }
  .words { margin-top: 18px; padding: 11px 14px; border-left: 4px solid ${accent}; background: #f1f5f9; font-size: 11.5px; }
  .footer { margin-top: 26px; padding-top: 12px; border-top: 1px solid #cbd5e1; font-size: 10px; color: #475569; text-align: center; font-family: ui-monospace, monospace; }
</style>
</head>
<body>
<div class="sheet">
  <header class="top">
    <div>
      <div class="title">${esc(kindLabel)}</div>
      <div style="margin-top:4px;font-weight:700;">${esc(inv.seller.name)}</div>
      ${inv.seller.nameAr ? `<div class="ar" dir="rtl">${esc(inv.seller.nameAr)}</div>` : ""}
    </div>
    <div class="meta">
      <div><strong>N°:</strong> ${esc(inv.number)}</div>
      <div><strong>Date:</strong> ${esc(inv.issueDate)}</div>
      ${inv.dueDate ? `<div><strong>Échéance:</strong> ${esc(inv.dueDate)}</div>` : ""}
    </div>
  </header>

  <section class="parties">
    <div class="card">
      <h3>Émetteur · المرسل</h3>
      <strong>${esc(inv.seller.name)}</strong>
      <div>${esc(inv.seller.address)}, ${esc(inv.seller.city)}</div>
      <div>ICE: <code>${esc(sellerIce.formatted ?? inv.seller.ice)}</code></div>
      ${inv.seller.ifNumber ? `<div>IF: ${esc(inv.seller.ifNumber)}</div>` : ""}
      ${inv.seller.rc ? `<div>RC: ${esc(inv.seller.rc)}</div>` : ""}
      ${inv.seller.patente ? `<div>Patente: ${esc(inv.seller.patente)}</div>` : ""}
      ${inv.seller.cnss ? `<div>CNSS: ${esc(inv.seller.cnss)}</div>` : ""}
    </div>
    <div class="card">
      <h3>Client · العميل</h3>
      <strong>${esc(inv.buyer.name)}</strong>
      ${inv.buyer.nameAr ? `<div class="ar" dir="rtl">${esc(inv.buyer.nameAr)}</div>` : ""}
      <div>${esc(inv.buyer.address)}, ${esc(inv.buyer.city)}</div>
      <div>ICE: <code>${esc(buyerIce.formatted ?? inv.buyer.ice)}</code></div>
      ${inv.buyer.email ? `<div>${esc(inv.buyer.email)}</div>` : ""}
    </div>
  </section>

  <table>
    <thead>
      <tr><th>Désignation</th><th class="num">Qté</th><th class="num">PU HT</th><th class="num">TVA</th><th class="num">Total HT</th></tr>
    </thead>
    <tbody>${lineRows}</tbody>
  </table>

  <table class="totals">
    <tr><td>Total HT</td><td class="num">${fmtMad(totals.totalHtCentimes)}</td></tr>
    ${tvaRows}
    <tr class="grand"><td>TOTAL TTC</td><td class="num">${fmtMad(totals.totalTtcCentimes)}</td></tr>
  </table>

  <div class="words">
    Arrêté la présente ${inv.kind} à la somme de : <strong>${esc(legalWords)}</strong>.
  </div>

  ${inv.notes ? `<div style="margin-top:12px;font-size:11px;color:#475569;">${esc(inv.notes)}</div>` : ""}

  <footer class="footer">
    ${inv.seller.name} · ICE ${esc(sellerIce.formatted ?? inv.seller.ice)}
    ${inv.seller.ifNumber ? ` · IF ${esc(inv.seller.ifNumber)}` : ""}
    ${inv.seller.rc ? ` · RC ${esc(inv.seller.rc)}` : ""}
    ${sellerRib?.formatted ? `<br/>RIB: ${esc(sellerRib.formatted)}${sellerRib.bankName ? ` (${esc(sellerRib.bankName)})` : ""}${sellerRib.iban ? ` · IBAN: ${esc(sellerRib.iban)}` : ""}` : ""}
  </footer>
</div>
</body>
</html>`;
}

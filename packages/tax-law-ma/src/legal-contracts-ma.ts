/**
 * Printable, XSS-escaped Moroccan Legal Contract Templates (French / Arabic headers):
 * - Contrat de Travail à Durée Indéterminée (CDI — Loi 65-99)
 * - Contrat de Prestation de Services B2B / Freelance
 * - Contrat de Bail d'Habitation (Loi 67-12)
 * - Accord de Confidentialité (NDA — CNDP Loi 09-08 compatible)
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

function wrapContractHtml(titleFr: string, titleAr: string, bodyHtml: string, city: string, dateIso: string): string {
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>${esc(titleFr)}</title>
  <style>
    body { font-family: Georgia, "Times New Roman", "Noto Sans Arabic", serif; color:#0f172a; max-width:780px; margin:24px auto; padding:28px; line-height:1.68; font-size:13px; }
    h1 { font-size:20px; text-align:center; letter-spacing:.04em; border-bottom:2px solid #0f766e; padding-bottom:8px; margin-bottom:4px; }
    .ar { text-align:center; font-size:18px; color:#0f766e; font-weight:700; margin-bottom:18px; }
    h2 { font-size:14px; color:#0f172a; margin-top:16px; margin-bottom:4px; border-left:3px solid #0f766e; padding-left:8px; }
    p { margin:6px 0; text-align:justify; }
    .note { background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:10px 12px; font-size:11.5px; color:#475569; margin-bottom:16px; }
    .sigs { display:grid; grid-template-columns:1fr 1fr; gap:24px; margin-top:34px; font-size:12.5px; }
    .sig-box { border-top:1px solid #94a3b8; padding-top:8px; min-height:70px; }
    @media print { body { margin:0; padding:14mm; } }
  </style>
</head>
<body>
  <h1>${esc(titleFr)}</h1>
  <div class="ar" dir="rtl">${esc(titleAr)}</div>
  <div class="note"><strong>Modèle indicatif :</strong> Ce document est généré hors-ligne à titre informatif (Kharta v0.8). Faire relire par un juriste ou avocat avant signature définitive.</div>
  ${bodyHtml}
  <p style="margin-top:20px">Fait en deux exemplaires originaux à <strong>${esc(city)}</strong>, le <strong>${esc(dateIso)}</strong>.</p>
  <div class="sigs">
    <div class="sig-box"><strong>Partie 1 / Signature &amp; Cachet</strong><br/><em>Lu et approuvé</em></div>
    <div class="sig-box"><strong>Partie 2 / Signature</strong><br/><em>Lu et approuvé</em></div>
  </div>
</body>
</html>`;
}

export function renderCdiContractHtml(input: {
  readonly companyName: string;
  readonly companyIce: string;
  readonly companyCity: string;
  readonly managerName: string;
  readonly employeeName: string;
  readonly employeeCinMasked: string;
  readonly jobTitle: string;
  readonly startDateIso: string;
  readonly grossMonthlyMad: number;
  readonly probationMonths?: 0.5 | 1.5 | 3;
  readonly weeklyHours?: number;
  readonly issueDateIso: string;
}): string {
  const probation = input.probationMonths ?? 3;
  const hours = input.weeklyHours ?? 44;
  const body = `
    <h2>Article 1 — Engagement et Poste</h2>
    <p>La société <strong>${esc(input.companyName)}</strong> (ICE <code>${esc(input.companyIce)}</code>), représentée par <strong>${esc(input.managerName)}</strong>, engage M./Mme <strong>${esc(input.employeeName)}</strong> (CNIE <code>${esc(input.employeeCinMasked)}</code>) en qualité de <strong>${esc(input.jobTitle)}</strong> dans le cadre d'un Contrat à Durée Indéterminée (CDI), régi par la loi n° 65-99 portant Code du Travail marocain.</p>
    <h2>Article 2 — Prise de fonction et Période d'essai</h2>
    <p>Le présent contrat prend effet le <strong>${esc(input.startDateIso)}</strong>. Il est assorti d'une période d'essai de <strong>${probation} mois</strong>, renouvelable une seule fois conformément à l'article 14 du Code du Travail.</p>
    <h2>Article 3 — Durée du Travail et Rémunération</h2>
    <p>La durée hebdomadaire normale de travail est fixée à <strong>${hours} heures</strong>. En contrepartie de ses fonctions, le salarié percevra un salaire mensuel brut global de <strong>${roundMad(input.grossMonthlyMad).toFixed(2)} MAD</strong>, soumis aux cotisations CNSS, AMO, IPE et à l'IR conformément à la législation fiscale en vigueur.</p>
    <h2>Article 4 — Congés Payés et Confidentialité</h2>
    <p>Le salarié bénéficie d'un congé annuel payé calculé à raison de 1,5 jour ouvrable par mois de travail effectif (Article 231), majoré selon l'ancienneté. Il s'engage à préserver la confidentialité des données techniques, commerciales et personnelles (Loi 09-08).</p>
    <h2>Article 5 — Juridiction Compétente</h2>
    <p>Tout différend relatif à l'interprétation ou à l'exécution du présent contrat sera soumis au Tribunal de Première Instance compétent de <strong>${esc(input.companyCity)}</strong>.</p>
  `;
  return wrapContractHtml("CONTRAT DE TRAVAIL À DURÉE INDÉTERMINÉE (CDI)", "عقد شغل غير محدد المدة", body, input.companyCity, input.issueDateIso);
}

export function renderB2bServiceContractHtml(input: {
  readonly clientName: string;
  readonly clientIce: string;
  readonly providerName: string;
  readonly providerIceOrAe: string;
  readonly city: string;
  readonly scopeSummary: string;
  readonly totalAmountHtMad: number;
  readonly vatApplicable: boolean;
  readonly durationLabel: string;
  readonly paymentTermsDays?: number;
  readonly issueDateIso: string;
}): string {
  const vatLine = input.vatApplicable
    ? `TVA (20%) en sus, soit un total TTC de <strong>${roundMad(input.totalAmountHtMad * 1.2).toFixed(2)} MAD</strong>.`
    : "Hors champ TVA (régime Auto-Entrepreneur ou exonération applicable).";
  const body = `
    <h2>Article 1 — Parties et Objet</h2>
    <p>Entre le Client <strong>${esc(input.clientName)}</strong> (ICE <code>${esc(input.clientIce)}</code>) et le Prestataire indépendant <strong>${esc(input.providerName)}</strong> (ICE / AE <code>${esc(input.providerIceOrAe)}</code>), il est convenu la réalisation des prestations suivantes : <strong>${esc(input.scopeSummary)}</strong>.</p>
    <h2>Article 2 — Durée et Indépendance</h2>
    <p>La mission est conclue pour une durée de <strong>${esc(input.durationLabel)}</strong>. Le Prestataire intervient en toute indépendance technique et organisationnelle, sans lien de subordination salariale.</p>
    <h2>Article 3 — Prix et Modalités de Paiement</h2>
    <p>Le prix forfaitaire convenu est fixé à <strong>${roundMad(input.totalAmountHtMad).toFixed(2)} MAD HT</strong>. ${vatLine} Le règlement s'effectue par virement bancaire sous <strong>${input.paymentTermsDays ?? 30} jours</strong> à réception de facture conforme (Loi 69-21 relative aux délais de paiement).</p>
    <h2>Article 4 — Propriété Intellectuelle et Données (CNDP)</h2>
    <p>Les livrables spécifiquement développés sont cédés au Client après paiement intégral. Les parties respectent la loi n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel.</p>
    <h2>Article 5 — Droit Applicable</h2>
    <p>Le présent contrat est régi par le droit marocain (DOC). En cas de litige persistant, compétence est attribuée au Tribunal de Commerce de <strong>${esc(input.city)}</strong>.</p>
  `;
  return wrapContractHtml("CONTRAT DE PRESTATION DE SERVICES B2B", "عقد تقديم خدمات مهنية", body, input.city, input.issueDateIso);
}

export function renderRentalLeaseContractHtml(input: {
  readonly landlordName: string;
  readonly tenantName: string;
  readonly propertyAddress: string;
  readonly city: string;
  readonly monthlyRentMad: number;
  readonly depositMonths?: 1 | 2;
  readonly startDateIso: string;
  readonly durationYears?: number;
  readonly issueDateIso: string;
}): string {
  const depMonths = input.depositMonths ?? 2;
  const depositMad = roundMad(input.monthlyRentMad * depMonths);
  const body = `
    <h2>Article 1 — Désignation du Bien</h2>
    <p>Le Bailleur <strong>${esc(input.landlordName)}</strong> donne en location à usage exclusif d'habitation au Locataire <strong>${esc(input.tenantName)}</strong> le bien sis à : <strong>${esc(input.propertyAddress)}, ${esc(input.city)}</strong>, conformément à la loi n° 67-12.</p>
    <h2>Article 2 — Durée et Loyer</h2>
    <p>Le bail prend effet le <strong>${esc(input.startDateIso)}</strong> pour une durée initiale de <strong>${input.durationYears ?? 1} an(s)</strong>, renouvelable par tacite reconduction. Le loyer mensuel est fixé à <strong>${roundMad(input.monthlyRentMad).toFixed(2)} MAD</strong>, payable d'avance avant le 5 de chaque mois.</p>
    <h2>Article 3 — Dépôt de Garantie (Caution)</h2>
    <p>Le Locataire verse un dépôt de garantie équivalent à <strong>${depMonths} mois de loyer</strong>, soit <strong>${depositMad.toFixed(2)} MAD</strong>, restituable en fin de bail après état des lieux contradictoire et apurement des charges.</p>
    <h2>Article 4 — Charges et Entretien</h2>
    <p>Les consommations d'eau, d'électricité et les charges locatives courantes (syndic) incombent au Locataire ; les grosses réparations structurelles restent à la charge du Bailleur.</p>
  `;
  return wrapContractHtml("CONTRAT DE BAIL D'HABITATION (LOI 67-12)", "عقد كراء محل للسكنى", body, input.city, input.issueDateIso);
}

export function renderNdaContractHtml(input: {
  readonly disclosingParty: string;
  readonly receivingParty: string;
  readonly city: string;
  readonly purpose: string;
  readonly confidentialityYears?: number;
  readonly issueDateIso: string;
}): string {
  const years = input.confidentialityYears ?? 3;
  const body = `
    <h2>Article 1 — Objet</h2>
    <p>Dans le cadre de <strong>${esc(input.purpose)}</strong>, <strong>${esc(input.disclosingParty)}</strong> peut communiquer à <strong>${esc(input.receivingParty)}</strong> des informations techniques, commerciales, financières ou logicielles confidentielles.</p>
    <h2>Article 2 — Engagement de Confidentialité</h2>
    <p>La Partie Réceptrice s'engage à ne divulguer aucune information confidentielle à un tiers sans accord écrit préalable, et à ne l'utiliser qu'aux fins strictement définies ci-dessus pendant une durée de <strong>${years} ans</strong>.</p>
    <h2>Article 3 — Conformité Loi 09-08 (CNDP) &amp; Droit Applicable</h2>
    <p>Toute donnée personnelle échangée demeure soumise aux prescriptions de la loi marocaine n° 09-08. Compétence exclusive est donnée aux juridictions de <strong>${esc(input.city)}</strong>.</p>
  `;
  return wrapContractHtml("ACCORD DE CONFIDENTIALITÉ (NDA)", "اتفاقية عدم الإفصاح", body, input.city, input.issueDateIso);
}

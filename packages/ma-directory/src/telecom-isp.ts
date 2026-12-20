/**
 * Moroccan ISP / FTTH / Fixed-Wireless reference profiles, international dialing guide,
 * and common CNIE/SIM/MNP troubleshooting FAQs for offline search tooling.
 */

export interface MoroccanIspOfferRef {
  readonly id: string;
  readonly operatorId: "iam" | "orange" | "inwi";
  readonly operatorName: string;
  readonly tech: "ftth" | "adsl" | "fixed_4g_5g" | "mobile_esim";
  readonly productFamily: string;
  readonly customerCare: string;
  readonly portalUrl: string;
  readonly notes: string;
}

export interface MoroccanPhonePrefixHint {
  readonly prefix: string;
  readonly operator: "IAM" | "Orange" | "Inwi" | "Mixed / ANRT";
  readonly kind: "mobile" | "landline" | "special";
  readonly summary: string;
}

export const MOROCCO_ISP_PROFILES: readonly MoroccanIspOfferRef[] = [
  { id: "iam-ftth", operatorId: "iam", operatorName: "Maroc Telecom (IAM)", tech: "ftth", productFamily: "Fibre Optique Maroc Telecom", customerCare: "115 / 888", portalUrl: "https://www.iam.ma", notes: "Widest legacy fiber & copper footprint across Moroccan cities (ONT router + landline bundle)." },
  { id: "iam-adsl", operatorId: "iam", operatorName: "Maroc Telecom (IAM)", tech: "adsl", productFamily: "ADSL MT (4 / 8 / 12 / 20 Mbps)", customerCare: "115", portalUrl: "https://www.iam.ma", notes: "Copper PSTN line; often paired with 05xx geographic fixed number." },
  { id: "iam-esim", operatorId: "iam", operatorName: "Maroc Telecom (IAM)", tech: "mobile_esim", productFamily: "eSIM Jawal / Forfait MT", customerCare: "888 / 777", portalUrl: "https://www.iam.ma", notes: "Available at IAM agencies upon CNIE/passport verification." },
  { id: "orange-ftth", operatorId: "orange", operatorName: "Orange Maroc", tech: "ftth", productFamily: "Fibre d'Orange", customerCare: "121 / 0520121121", portalUrl: "https://www.orange.ma", notes: "Residential & Pro FTTH deployments across major Moroccan metro hubs." },
  { id: "orange-darbox", operatorId: "orange", operatorName: "Orange Maroc", tech: "fixed_4g_5g", productFamily: "Dar Box / Flybox 4G/5G", customerCare: "121", portalUrl: "https://www.orange.ma", notes: "Plug-and-play wireless broadband where FTTH is not yet deployed." },
  { id: "orange-esim", operatorId: "orange", operatorName: "Orange Maroc", tech: "mobile_esim", productFamily: "eSIM Orange / Yoxo", customerCare: "121", portalUrl: "https://www.orange.ma", notes: "Digital/agency eSIM onboarding for compatible smartphones." },
  { id: "inwi-ftth", operatorId: "inwi", operatorName: "Inwi (Wana Corporate)", tech: "ftth", productFamily: "Fibre Optique inwi", customerCare: "220 / 0529000220", portalUrl: "https://www.inwi.ma", notes: "FTTH residential and enterprise lines; active across Casablanca, Rabat, Tanger, Marrakech, Agadir, Fès." },
  { id: "inwi-idar", operatorId: "inwi", operatorName: "Inwi (Wana Corporate)", tech: "fixed_4g_5g", productFamily: "i-dar Duo / Box 4G/5G", customerCare: "220", portalUrl: "https://www.inwi.ma", notes: "Home wireless box offering quick self-install connectivity." },
  { id: "inwi-esim", operatorId: "inwi", operatorName: "Inwi (Wana Corporate)", tech: "mobile_esim", productFamily: "eSIM inwi / Win", customerCare: "220", portalUrl: "https://www.inwi.ma", notes: "Supported via Win digital app and inwi retail agencies." },
];

export const MOROCCO_PARTIAL_PREFIX_HINTS: readonly MoroccanPhonePrefixHint[] = [
  { prefix: "060", operator: "Inwi", kind: "mobile", summary: "Inwi mobile block (0600–0609), MNP applies." },
  { prefix: "061", operator: "Mixed / ANRT", kind: "mobile", summary: "Shared between IAM (0610/11/13/15/16/18) and Orange (0612/14/17/19)." },
  { prefix: "062", operator: "Mixed / ANRT", kind: "mobile", summary: "Shared IAM / Orange / Inwi — enter 4 digits for exact block." },
  { prefix: "063", operator: "Inwi", kind: "mobile", summary: "Inwi mobile block (0630–0639)." },
  { prefix: "064", operator: "Mixed / ANRT", kind: "mobile", summary: "Shared between Inwi (0640/44-47) and IAM (0641-43/48-49)." },
  { prefix: "065", operator: "IAM", kind: "mobile", summary: "Maroc Telecom mobile block (0650–0659)." },
  { prefix: "066", operator: "Mixed / ANRT", kind: "mobile", summary: "Classic flagship block: IAM (0661/62/66/67/68) · Orange (0660/63/64/65/69)." },
  { prefix: "067", operator: "Mixed / ANRT", kind: "mobile", summary: "IAM (0670-73/76-78) · Orange (0674/75/79)." },
  { prefix: "068", operator: "Mixed / ANRT", kind: "mobile", summary: "IAM (0680/82/89) · Inwi (0681/87/88) · Orange (0684-86)." },
  { prefix: "069", operator: "Mixed / ANRT", kind: "mobile", summary: "Orange (0690/91/93-97) · Inwi (0692) · IAM (0698/99)." },
  { prefix: "070", operator: "Mixed / ANRT", kind: "mobile", summary: "Inwi (0700–0707) · Orange (0708–0709)." },
  { prefix: "071", operator: "Inwi", kind: "mobile", summary: "Inwi newer mobile block (0710–0719)." },
  { prefix: "076", operator: "IAM", kind: "mobile", summary: "Maroc Telecom mobile block (0760–0769)." },
  { prefix: "077", operator: "Mixed / ANRT", kind: "mobile", summary: "Orange (0770–0775) · Inwi (0776–0779)." },
  { prefix: "078", operator: "Mixed / ANRT", kind: "mobile", summary: "Orange (0780–0783) · IAM (0784–0789)." },
  { prefix: "0520", operator: "Orange", kind: "landline", summary: "Orange fixed/VoIP (Casablanca & Mohammedia)." },
  { prefix: "0522", operator: "IAM", kind: "landline", summary: "Maroc Telecom fixed lines in Greater Casablanca." },
  { prefix: "0523", operator: "IAM", kind: "landline", summary: "El Jadida, Settat, Mohammedia, Béni Mellal & Khouribga." },
  { prefix: "0524", operator: "IAM", kind: "landline", summary: "Marrakech, Safi, Essaouira & Ouarzazate." },
  { prefix: "0526", operator: "Inwi", kind: "landline", summary: "Inwi fixed/VoIP lines (Casablanca & national)." },
  { prefix: "0528", operator: "IAM", kind: "landline", summary: "Agadir, Souss-Massa, Guelmim, Laâyoune & Dakhla." },
  { prefix: "0529", operator: "Orange", kind: "landline", summary: "Orange VoIP/Fixed (national enterprise & home)." },
  { prefix: "0530", operator: "Inwi", kind: "landline", summary: "Inwi fixed/VoIP (Rabat, Tanger, Fès)." },
  { prefix: "0535", operator: "IAM", kind: "landline", summary: "Fès, Meknès, Ifrane, Taza & Errachidia." },
  { prefix: "0536", operator: "IAM", kind: "landline", summary: "Oujda, Nador, Berkane & Oriental." },
  { prefix: "0537", operator: "IAM", kind: "landline", summary: "Rabat, Salé, Témara, Kénitra & Khémisset." },
  { prefix: "0539", operator: "IAM", kind: "landline", summary: "Tanger, Tétouan, Al Hoceima, Larache & Chefchaouen." },
  { prefix: "0800", operator: "Mixed / ANRT", kind: "special", summary: "Numéro Vert — toll-free (0 DH to caller)." },
  { prefix: "0801", operator: "Mixed / ANRT", kind: "special", summary: "Numéro Éco — local/shared cost service line." },
  { prefix: "0802", operator: "Mixed / ANRT", kind: "special", summary: "Numéro Éco — shared cost support line." },
  { prefix: "089", operator: "Mixed / ANRT", kind: "special", summary: "Value-added / premium rate numbering range." },
];

export function findIspOffers(query: string): MoroccanIspOfferRef[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return MOROCCO_ISP_PROFILES.filter(
    (o) =>
      o.id.includes(q) ||
      o.operatorId === q ||
      o.operatorName.toLowerCase().includes(q) ||
      o.tech.toLowerCase().includes(q) ||
      o.productFamily.toLowerCase().includes(q)
  );
}

export function lookupPartialPrefixHint(prefix: string): MoroccanPhonePrefixHint | null {
  const digits = prefix.replace(/\D/g, "");
  if (digits.length < 3) return null;
  const hit4 = MOROCCO_PARTIAL_PREFIX_HINTS.find((h) => h.prefix === digits.slice(0, 4));
  if (hit4) return hit4;
  return MOROCCO_PARTIAL_PREFIX_HINTS.find((h) => h.prefix === digits.slice(0, 3)) ?? null;
}

/**
 * Concise, accurate FAQ entries answering common Moroccan developer & business lookup questions.
 */

export interface MoroccoLookupFaq {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
  readonly tags: readonly string[];
  readonly portalUrl?: string;
}

export const MOROCCO_LOOKUP_FAQ: readonly MoroccoLookupFaq[] = [
  {
    id: "mnp-portability",
    question: "Why can a 0661 phone number belong to Inwi or Orange instead of Maroc Telecom?",
    answer: "Morocco implemented Mobile Number Portability (MNP) in 2007 under ANRT rules. Subscribers can switch operators while keeping their original number, so prefix lookup always shows the ORIGINAL ANRT block owner.",
    tags: ["phone", "iam", "orange", "inwi", "mnp", "portability"],
    portalUrl: "https://www.anrt.ma",
  },
  {
    id: "ice-company-name",
    question: "Can Kharta return a private company's name offline from its 15-digit ICE?",
    answer: "No. Kharta validates ICE structure and Mod-97 parity 100% locally and never fabricates private company records. Use official OMPIC DirectInfo or DGI portals for live legal entity names and Modèle J certificates.",
    tags: ["ice", "company", "ompic", "directinfo", "dgi"],
    portalUrl: "https://www.directinfo.ma",
  },
  {
    id: "rib-vs-iban",
    question: "What is the difference between a Moroccan RIB and a Moroccan IBAN?",
    answer: "A Moroccan RIB has 24 digits (bank 3 + locality/branch 3 + account 16 + Mod-97 key 2). Adding `MA` + 2 ISO 7064 check digits produces the 28-character Moroccan IBAN.",
    tags: ["rib", "iban", "bank", "swift", "mod97"],
    portalUrl: "https://www.bkam.ma",
  },
  {
    id: "cnie-prefix",
    question: "Does a CNIE/CIN prefix prove where someone currently lives?",
    answer: "No. The 1–2 letter prefix (e.g., BE for Casablanca-Anfa, AB for Salé, OD for Dakhla) reflects the issuing DGSN prefecture only. Citizens keep their prefix if they relocate.",
    tags: ["cin", "cnie", "dgsn", "privacy"],
    portalUrl: "https://www.cndp.ma",
  },
  {
    id: "plate-code",
    question: "What do the last digits on a Moroccan license plate mean?",
    answer: "Standard civil plates follow `<serial> | <Arabic letter> | <1..89>`. The final number (1–89) identifies the original registration prefecture/province (e.g., 1 Rabat, 6 Casablanca-Anfa, 26 Marrakech, 40 Tanger, 70 Dakhla).",
    tags: ["plate", "matricule", "car", "prefecture"],
  },
  {
    id: "hijri-sighting",
    question: "Why can calculated Moroccan Eid dates differ by one day?",
    answer: "Kharta uses an arithmetic tabular Hijri calendar for deterministic offline SLA scheduling. Official Moroccan religious dates are confirmed by the Ministry of Habous and Islamic Affairs after local moon sighting.",
    tags: ["hijri", "ramadan", "eid", "holiday", "habous"],
    portalUrl: "https://www.habous.gov.ma",
  },
  {
    id: "merchich-zones",
    question: "Which Merchich EPSG zone should I use for surveying/GIS in Morocco?",
    answer: "North Morocco: EPSG:26191 (>= 32°N). South Morocco: EPSG:26192 (28.65°–32°N). Sahara North: EPSG:26194 (24.8°–28.65°N). Sahara South: EPSG:26195 (< 24.8°N).",
    tags: ["epsg", "merchich", "gis", "coords", "lambert"],
  },
  {
    id: "volumetric-weight",
    question: "How do Moroccan couriers compute billable parcel weight?",
    answer: "Most express couriers compute volumetric weight as `(L × W × H cm) / 5000` and bill the higher of actual scale weight vs volumetric weight.",
    tags: ["shipping", "logistics", "volumetric", "cod", "parcel"],
  },
  {
    id: "cndp-llm",
    question: "Is it safe to paste customer CIN, phone, or RIB data into external AI APIs?",
    answer: "Under Morocco's Loi 09-08 (CNDP), personal identifiers should be protected and cross-border transfers authorized. Use Kharta's local PII redaction (`redactPII` / `@kharta/proxy`) before sending text to external LLMs.",
    tags: ["cndp", "loi 09-08", "pii", "privacy", "ai"],
    portalUrl: "https://www.cndp.ma",
  },
];

export function searchLookupFaq(query: string): MoroccoLookupFaq[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return MOROCCO_LOOKUP_FAQ.filter(
    (f) =>
      f.id.includes(q) ||
      f.question.toLowerCase().includes(q) ||
      f.answer.toLowerCase().includes(q) ||
      f.tags.some((t) => t.includes(q))
  );
}

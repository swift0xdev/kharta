import {
  MOROCCO_AIRPORTS,
  MOROCCO_CITY_PROFILES,
  MOROCCO_PORTS,
  MOROCCO_RAIL_STATIONS,
  MOROCCO_RC_COURTS,
  MOROCCO_SHORT_CODES,
  OFFICIAL_MOROCCO_PORTALS,
  decodeMoroccanPlate,
  findBankByCode,
  getOperatorApn,
  lookupCinSeries,
  lookupInternationalDialCode,
  lookupPostalSector,
  lookupRibLocality,
  resolvePhoneDetailed,
  searchDirectory,
  type AirportEntry,
  type CityDetailProfile,
  type CorporateFormEntry,
  type CurrencyRefEntry,
  type DiplomaticMissionEntry,
  type HeritageSiteEntry,
  type IndustrialZoneEntry,
  type MinistryEntry,
  type MoroccanBankEntry,
  type MoroccanCustomsChapter,
  type MoroccanEServiceEntry,
  type MoroccanHospitalEntry,
  type MoroccoAcronymEntry,
  type PortEntry,
  type PostalSectorEntry,
  type PublicEntityEntry,
  type RailStationEntry,
  type TribunalEntry,
} from "@kharta/ma-directory";
import {
  validateCin,
  validateCnss,
  validateIce,
  validateIf,
  validateMoroccanIban,
  validatePatente,
  validateRc,
  validateRib,
} from "@kharta/ma-standards";
import { normalizeDigits } from "./classifier.js";
import { formatDms, normalizeMoroccoCoordPair, resolveNearestInfrastructure } from "./geo-coords.js";
import type { IntelActionLink, IntelCard, IntelField } from "./types.js";

const REGION_NAMES_FR: Readonly<Record<string, string>> = {
  "01": "Tanger-Tétouan-Al Hoceima",
  "02": "Oriental",
  "03": "Fès-Meknès",
  "04": "Rabat-Salé-Kénitra",
  "05": "Béni Mellal-Khénifra",
  "06": "Casablanca-Settat",
  "07": "Marrakech-Safi",
  "08": "Drâa-Tafilalet",
  "09": "Souss-Massa",
  "10": "Guelmim-Oued Noun",
  "11": "Laâyoune-Sakia El Hamra",
  "12": "Dakhla-Oued Ed-Dahab",
};

const POSTCODE_REGION_PREFIX: ReadonlyArray<{ prefix: string; city: string; regionCode: string }> = [
  { prefix: "10", city: "Rabat", regionCode: "04" },
  { prefix: "11", city: "Salé", regionCode: "04" },
  { prefix: "12", city: "Témara / Skhirate", regionCode: "04" },
  { prefix: "13", city: "Bouznika / Skhirate", regionCode: "06" },
  { prefix: "14", city: "Kénitra / Gharb", regionCode: "04" },
  { prefix: "15", city: "Khémisset / Tiflet", regionCode: "04" },
  { prefix: "16", city: "Sidi Kacem / Mechraa Bel Ksiri", regionCode: "04" },
  { prefix: "20", city: "Casablanca", regionCode: "06" },
  { prefix: "21", city: "Casablanca (Aïn Sebaâ / Hay Mohammadi)", regionCode: "06" },
  { prefix: "22", city: "Casablanca / Mohammedia", regionCode: "06" },
  { prefix: "23", city: "Béni Mellal / Azilal", regionCode: "05" },
  { prefix: "24", city: "El Jadida / Azemmour", regionCode: "06" },
  { prefix: "25", city: "Khouribga / Oued Zem", regionCode: "05" },
  { prefix: "26", city: "Settat / Berrechid", regionCode: "06" },
  { prefix: "27", city: "Nouaceur / Médiouna / Benslimane", regionCode: "06" },
  { prefix: "28", city: "Mohammedia", regionCode: "06" },
  { prefix: "30", city: "Fès", regionCode: "03" },
  { prefix: "31", city: "Sefrou / Boulemane", regionCode: "03" },
  { prefix: "32", city: "Al Hoceima", regionCode: "01" },
  { prefix: "33", city: "Guercif / Taounate", regionCode: "03" },
  { prefix: "34", city: "Taounate / Ghafsai", regionCode: "03" },
  { prefix: "35", city: "Taza", regionCode: "03" },
  { prefix: "40", city: "Marrakech", regionCode: "07" },
  { prefix: "41", city: "Chichaoua / Imintanoute", regionCode: "07" },
  { prefix: "42", city: "El Haouz / Tahannaout", regionCode: "07" },
  { prefix: "43", city: "El Kelâa des Sraghna / Benguérir", regionCode: "07" },
  { prefix: "44", city: "Essaouira", regionCode: "07" },
  { prefix: "45", city: "Ouarzazate / Zagora / Tinghir", regionCode: "08" },
  { prefix: "46", city: "Safi / Youssoufia", regionCode: "07" },
  { prefix: "50", city: "Meknès", regionCode: "03" },
  { prefix: "51", city: "El Hajeb", regionCode: "03" },
  { prefix: "52", city: "Errachidia / Rissani / Erfoud", regionCode: "08" },
  { prefix: "53", city: "Ifrane / Azrou", regionCode: "03" },
  { prefix: "54", city: "Khénifra / Midelt", regionCode: "05" },
  { prefix: "60", city: "Oujda", regionCode: "02" },
  { prefix: "61", city: "Bouarfa / Figuig", regionCode: "02" },
  { prefix: "62", city: "Nador / Driouch", regionCode: "02" },
  { prefix: "63", city: "Berkane / Saïdia / Ahfir", regionCode: "02" },
  { prefix: "64", city: "Jerada / Taourirt", regionCode: "02" },
  { prefix: "65", city: "Taourirt / El Aïoun", regionCode: "02" },
  { prefix: "70", city: "Laâyoune", regionCode: "11" },
  { prefix: "71", city: "Boujdour", regionCode: "11" },
  { prefix: "72", city: "Es-Semara", regionCode: "11" },
  { prefix: "73", city: "Dakhla / Oued Ed-Dahab", regionCode: "12" },
  { prefix: "80", city: "Agadir", regionCode: "09" },
  { prefix: "81", city: "Guelmim", regionCode: "10" },
  { prefix: "82", city: "Tan-Tan", regionCode: "10" },
  { prefix: "83", city: "Taroudannt / Ouled Teima", regionCode: "09" },
  { prefix: "84", city: "Tata", regionCode: "09" },
  { prefix: "85", city: "Tiznit / Sidi Ifni", regionCode: "09" },
  { prefix: "86", city: "Inezgane / Aït Melloul / Biougra", regionCode: "09" },
  { prefix: "87", city: "Chtouka-Aït Baha / Massa", regionCode: "09" },
  { prefix: "88", city: "Sidi Ifni / Assa-Zag", regionCode: "10" },
  { prefix: "90", city: "Tanger", regionCode: "01" },
  { prefix: "91", city: "Chefchaouen", regionCode: "01" },
  { prefix: "92", city: "Larache / Ksar El Kebir", regionCode: "01" },
  { prefix: "93", city: "Tétouan / M'diq / Fnideq / Martil", regionCode: "01" },
  { prefix: "94", city: "Ouezzane", regionCode: "01" },
];

export function regionLabel(code: string | null): string | null {
  if (!code) return null;
  const name = REGION_NAMES_FR[code];
  return name ? `${name} (${code})` : code;
}

export function buildPhoneCard(raw: string, idSuffix = "0"): IntelCard {
  const clean = normalizeDigits(raw);
  const info = resolvePhoneDetailed(clean);
  if (!info.valid) {
    return {
      id: `phone-${idSuffix}`,
      kind: "phone",
      title: "Invalid Moroccan Phone Number",
      subtitle: raw.trim(),
      badge: "INVALID",
      status: "bad",
      fields: [{ label: "Input", value: raw.trim(), copyable: true }],
      notes: ["Expected +212XXXXXXXXX, 00212XXXXXXXXX, 0[5/6/7/8]XXXXXXXX, or 9 digits starting with 5/6/7/8."],
      links: [{ label: "ANRT Numbering Plan", url: "https://www.anrt.ma" }],
    };
  }

  const fields: IntelField[] = [
    { label: "National Format", value: info.national ?? clean, copyable: true },
    { label: "E.164 International", value: info.e164 ?? clean, copyable: true },
    { label: "ANRT Operator (Original)", value: info.operatorLabel },
    { label: "Line Category", value: info.serviceType ?? "—" },
    { label: "Prefix Block", value: info.prefix ?? "—" },
    { label: "Tariff / Billing", value: info.billingHint ?? "—" },
  ];

  if (info.areaHint) {
    fields.push({ label: "Geographic Area", value: info.areaHint });
  }
  const reg = regionLabel(info.regionCode);
  if (reg) fields.push({ label: "Region", value: reg });
  if (info.operator) {
    fields.push({ label: "Operator (Arabic)", value: info.operator.nameAr, dir: "rtl" });
    if (info.operator.customerCare) {
      fields.push({ label: "Customer Care", value: info.operator.customerCare, copyable: true });
    }
    if (info.operator.balanceUssd) {
      fields.push({ label: "Balance USSD", value: info.operator.balanceUssd, copyable: true });
    }
    if (info.operator.rechargePrefix) {
      fields.push({ label: "Recharge Prefix", value: info.operator.rechargePrefix, copyable: true });
    }
    if (info.operator.id === "iam" || info.operator.id === "orange" || info.operator.id === "inwi") {
      const apn = getOperatorApn(info.operator.id);
      if (apn) {
        fields.push({ label: "Mobile APN", value: apn.apn, copyable: true });
        fields.push({ label: "Voicemail", value: apn.voicemail, copyable: true });
      }
    }
  }

  const notes: string[] = [];
  if (info.portabilityNote) notes.push(info.portabilityNote);
  notes.push("Verified offline against public ANRT +212 numbering allocations — zero bytes sent externally.");

  const links: IntelActionLink[] = [];
  if (info.telUrl) links.push({ label: "Call", url: info.telUrl });
  if (info.whatsappUrl) links.push({ label: "Open WhatsApp", url: info.whatsappUrl });
  if (info.operator?.website) links.push({ label: `${info.operator.shortName} Portal`, url: info.operator.website });
  links.push({ label: "ANRT Official", url: "https://www.anrt.ma" });

  return {
    id: `phone-${idSuffix}`,
    kind: "phone",
    title: info.operator ? info.operator.name : info.operatorLabel,
    subtitle: info.national ?? info.e164 ?? raw.trim(),
    badge: info.operator ? info.operator.shortName.toUpperCase() : info.kind.replace("_", " ").toUpperCase(),
    status: "ok",
    ...(info.operator?.colorHex ? { accentColor: info.operator.colorHex } : {}),
    fields,
    notes,
    links,
  };
}

export function buildShortCodeCard(raw: string, idSuffix = "0"): IntelCard {
  const digits = normalizeDigits(raw).replace(/\D/g, "");
  const entry = MOROCCO_SHORT_CODES.find((s) => s.code === digits);
  if (!entry) {
    return {
      id: `short-${idSuffix}`,
      kind: "short_code",
      title: `Short Code ${digits}`,
      badge: "UNLISTED",
      status: "warn",
      fields: [{ label: "Digits", value: digits, copyable: true }],
      notes: ["Code not present in the offline emergency/utility short-code registry."],
      links: [{ label: "ANRT Official", url: "https://www.anrt.ma" }],
    };
  }
  const fields: IntelField[] = [
    { label: "Short Code", value: entry.code, copyable: true },
    { label: "French Label", value: entry.labelFr },
    { label: "Arabic Label", value: entry.labelAr, dir: "rtl" },
    { label: "English Label", value: entry.labelEn },
    { label: "Category", value: entry.category.toUpperCase() },
  ];
  const notes = entry.notes ? [entry.notes] : ["Moroccan national civic/utility/telecom short dialing code."];
  return {
    id: `short-${idSuffix}`,
    kind: "short_code",
    title: `${entry.code} — ${entry.labelEn}`,
    subtitle: entry.labelAr,
    badge: entry.category.toUpperCase(),
    status: entry.category === "emergency" || entry.category === "police" || entry.category === "medical" ? "warn" : "info",
    accentColor: entry.category === "emergency" ? "#dc2626" : entry.category === "police" ? "#1d4ed8" : "#0ea5e9",
    fields,
    notes,
    links: [{ label: `Dial ${entry.code}`, url: `tel:${entry.code}` }],
  };
}

export function buildBankDetailsFields(bank: MoroccanBankEntry): IntelField[] {
  const fields: IntelField[] = [
    { label: "BAM Code", value: bank.code, copyable: true },
    { label: "Institution", value: bank.nameFr },
    { label: "Arabic Name", value: bank.nameAr, dir: "rtl" },
    { label: "Category", value: bank.category.replace("-", " ").toUpperCase() },
    { label: "Headquarters", value: bank.headquarters },
  ];
  if (bank.swiftBic) fields.push({ label: "SWIFT / BIC", value: bank.swiftBic, copyable: true });
  if (bank.supportPhone) fields.push({ label: "Support Line", value: bank.supportPhone, copyable: true });
  return fields;
}

export function buildRibCard(raw: string, idSuffix = "0"): IntelCard {
  const clean = normalizeDigits(raw);
  const res = validateRib(clean);
  const bank = res.bankCode ? findBankByCode(res.bankCode) : null;
  const fields: IntelField[] = [
    { label: "Formatted RIB", value: res.formatted ?? res.raw, copyable: true },
    { label: "Mod-97 Check", value: res.valid ? "Valid" : `Invalid (got ${res.checkKey ?? "?"}, expected ${res.expectedKey ?? "?"})` },
  ];
  if (res.bankCode) fields.push({ label: "BAM Bank Code", value: res.bankCode, copyable: true });
  if (bank) {
    fields.push({ label: "Bank Name", value: bank.nameFr });
    fields.push({ label: "Bank (Arabic)", value: bank.nameAr, dir: "rtl" });
    if (bank.swiftBic) fields.push({ label: "SWIFT / BIC", value: bank.swiftBic, copyable: true });
    fields.push({ label: "Headquarters", value: bank.headquarters });
    if (bank.supportPhone) fields.push({ label: "Support Phone", value: bank.supportPhone, copyable: true });
  } else if (res.bankName) {
    fields.push({ label: "Bank Name", value: res.bankName });
  }
  if (res.branchCode) {
    const loc = lookupRibLocality(res.branchCode);
    fields.push({
      label: "City / Branch Code",
      value: loc ? `${res.branchCode} (${loc.cityFr} — ${loc.cityAr}, locality hint)` : res.branchCode,
      copyable: true,
    });
  }
  if (res.accountNumber) fields.push({ label: "Account Number (16)", value: res.accountNumber, copyable: true });
  if (res.iban) fields.push({ label: "Equivalent IBAN (MA)", value: res.iban.replace(/(.{4})/g, "$1 ").trim(), copyable: true });

  const notes: string[] = [];
  if (res.reason) notes.push(res.reason);
  if (bank?.notes) notes.push(bank.notes);
  notes.push("Bank Al-Maghrib RIB uses 3-digit bank + 3-digit city/branch + 16-digit account + 2-digit Mod-97 key.");
  notes.push("Offline checksum validation confirms mathematical structure only — not account holder name or balance.");

  const links: IntelActionLink[] = [];
  if (bank?.website) links.push({ label: `${bank.shortName} Website`, url: bank.website });
  links.push({ label: "Bank Al-Maghrib", url: "https://www.bkam.ma" });

  return {
    id: `rib-${idSuffix}`,
    kind: "rib",
    title: bank ? bank.nameFr : res.bankName ?? "Moroccan Bank Account (RIB)",
    subtitle: res.formatted ?? res.raw,
    badge: res.valid ? "RIB VALID" : "RIB INVALID",
    status: res.valid ? "ok" : "bad",
    ...(bank?.colorHex ? { accentColor: bank.colorHex } : {}),
    fields,
    notes,
    links,
  };
}

export function buildIbanCard(raw: string, idSuffix = "0"): IntelCard {
  const clean = normalizeDigits(raw);
  const res = validateMoroccanIban(clean);
  const ribRes = res.rib ? validateRib(res.rib) : null;
  const bank = ribRes?.bankCode ? findBankByCode(ribRes.bankCode) : null;

  const fields: IntelField[] = [
    { label: "Formatted IBAN", value: res.formatted ?? clean.toUpperCase(), copyable: true },
    { label: "ISO 7064 Mod-97-10", value: res.valid ? "Valid" : "Invalid" },
    { label: "Embedded RIB Valid", value: res.ribValid ? "Yes" : "No" },
  ];
  if (ribRes?.formatted) fields.push({ label: "24-Digit RIB", value: ribRes.formatted, copyable: true });
  if (bank) {
    fields.push({ label: "Bank", value: bank.nameFr });
    fields.push({ label: "Bank (Arabic)", value: bank.nameAr, dir: "rtl" });
    if (bank.swiftBic) fields.push({ label: "SWIFT / BIC", value: bank.swiftBic, copyable: true });
    fields.push({ label: "Headquarters", value: bank.headquarters });
  }
  const notes: string[] = [];
  if (res.reason) notes.push(res.reason);
  notes.push("Moroccan IBANs contain 28 characters: `MA` + 2 ISO check digits + 24-digit Bank Al-Maghrib RIB.");
  const links: IntelActionLink[] = [];
  if (bank?.website) links.push({ label: `${bank.shortName} Website`, url: bank.website });
  links.push({ label: "Bank Al-Maghrib", url: "https://www.bkam.ma" });

  return {
    id: `iban-${idSuffix}`,
    kind: "iban",
    title: bank ? `${bank.nameFr} (IBAN)` : "Moroccan IBAN",
    subtitle: res.formatted ?? clean.toUpperCase(),
    badge: res.valid ? "IBAN VALID" : "IBAN INVALID",
    status: res.valid ? "ok" : "bad",
    ...(bank?.colorHex ? { accentColor: bank.colorHex } : {}),
    fields,
    notes,
    links,
  };
}

export function buildIceCard(raw: string, idSuffix = "0"): IntelCard {
  const clean = normalizeDigits(raw);
  const res = validateIce(clean);
  const fields: IntelField[] = [
    { label: "Formatted ICE", value: res.formatted ?? res.raw, copyable: true },
    { label: "Mod-97 Parity", value: res.valid ? "Valid" : `Mismatch (got ${res.checkKey ?? "?"}, expected ${res.expectedKey ?? "?"})` },
  ];
  if (res.companyRoot) fields.push({ label: "Enterprise Root (9 digits)", value: res.companyRoot, copyable: true });
  if (res.establishmentCode) {
    fields.push({
      label: "Establishment Code (4 digits)",
      value: `${res.establishmentCode} (${res.isHeadquarters ? "Headquarters / Siège Social" : "Secondary Branch / Succursale"})`,
      copyable: true,
    });
  }
  const notes: string[] = [];
  if (res.reason) notes.push(res.reason);
  notes.push("Privacy & accuracy guarantee: Kharta validates ICE structure offline and does NOT fabricate private company names.");
  notes.push("Use the official OMPIC DirectInfo or DGI portals below to retrieve the legal name, RC tribunal, and Model J certificate.");
  notes.push("Note: A small number of pre-2011 legacy records in DGI may legitimately deviate from Mod-97 parity.");

  return {
    id: `ice-${idSuffix}`,
    kind: "ice",
    title: res.isHeadquarters ? "Moroccan Corporate ICE (Siège Social)" : "Moroccan Corporate ICE (Branch)",
    subtitle: res.formatted ?? res.raw,
    badge: res.valid ? "ICE VALID" : "ICE CHECK",
    status: res.valid ? "ok" : "warn",
    accentColor: "#0f766e",
    fields,
    notes,
    links: [
      { label: "OMPIC DirectInfo", url: "https://www.directinfo.ma" },
      { label: "DGI Portal (tax.gov.ma)", url: "https://www.tax.gov.ma" },
      { label: "CNSS / Damancom", url: "https://www.cnss.ma" },
    ],
  };
}

export function buildCinCard(raw: string, idSuffix = "0"): IntelCard {
  const clean = normalizeDigits(raw).replace(/^(?:CIN|CNIE|بطاقة(?:\s*وطنية)?)[\s:#-]*/i, "");
  const res = validateCin(clean);
  if (!res.valid) {
    return {
      id: `cin-${idSuffix}`,
      kind: "cin",
      title: "Invalid CNIE / CIN Format",
      subtitle: raw.trim(),
      badge: "INVALID",
      status: "bad",
      fields: [{ label: "Input", value: raw.trim() }],
      notes: ["Moroccan CNIE format uses 1–2 Latin prefix letters followed by 3–7 digits (e.g. BE123456)."],
      links: [{ label: "CNDP Loi 09-08", url: "https://www.cndp.ma" }],
    };
  }
  const seriesInfo = res.series ? lookupCinSeries(res.series) : null;
  const fields: IntelField[] = [
    { label: "Masked Display (Safe)", value: res.masked, copyable: true },
    { label: "Issuing Prefix Series", value: res.series ?? "—" },
    { label: "Number Length", value: `${res.number?.length ?? 0} digits` },
  ];
  if (seriesInfo) {
    fields.push({ label: "Issuing City / Prefecture", value: seriesInfo.cityFr });
    fields.push({ label: "City (Arabic)", value: seriesInfo.cityAr, dir: "rtl" });
    const reg = regionLabel(seriesInfo.regionCode);
    if (reg) fields.push({ label: "Region", value: reg });
  } else if (res.regionHint) {
    fields.push({ label: "Issuing Area Hint", value: res.regionHint });
  } else {
    fields.push({ label: "Issuing Area Hint", value: "Series not yet indexed in local DGSN table" });
  }
  const relatedTribunals = (() => {
    if (!seriesInfo) return [];
    const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const baseCity = norm(seriesInfo.cityFr.split("(")[0]!.split("/")[0]!.trim());
    const exactCity = MOROCCO_RC_COURTS.filter((c) => {
      const cc = norm(c.city);
      return cc === baseCity || baseCity.includes(cc) || cc.includes(baseCity);
    });
    if (exactCity.length > 0) return exactCity.slice(0, 2);
    return MOROCCO_RC_COURTS.filter((c) => c.regionCode === seriesInfo.regionCode).slice(0, 2);
  })();
  if (relatedTribunals.length > 0) {
    fields.push({ label: "Regional Court Reference", value: relatedTribunals.map((t) => t.nameFr).join(" · ") });
  }

  return {
    id: `cin-${idSuffix}`,
    kind: "cin",
    title: seriesInfo ? `Moroccan CNIE — ${seriesInfo.cityFr}` : "Moroccan CNIE Identifier",
    subtitle: `${res.masked} (Series ${res.series ?? "?"})`,
    badge: "CNIE OK",
    status: "ok",
    accentColor: "#059669",
    fields,
    notes: [
      "CNDP Loi 09-08 privacy guard: displayed masked by default. Never processed on any remote server.",
      "Note: Citizens keep their original issuing prefix even after relocating to another city.",
    ],
    links: [{ label: "CNDP Privacy Law", url: "https://www.cndp.ma" }],
  };
}

export function buildPlateCard(raw: string, idSuffix = "0"): IntelCard {
  const clean = normalizeDigits(raw);
  const res = decodeMoroccanPlate(clean);
  if (!res.valid) {
    return {
      id: `plate-${idSuffix}`,
      kind: "plate",
      title: "Unrecognized Moroccan Plate",
      subtitle: raw.trim(),
      badge: "INVALID",
      status: "bad",
      fields: [{ label: "Input", value: raw.trim() }],
      notes: ["Accepted formats: `12345 | أ | 26`, `4821-B-6`, `WW 123456`, `CD 12-4`, `FAR 1234`."],
      links: [],
    };
  }
  if (res.kind === "special" && res.specialInfo) {
    return {
      id: `plate-${idSuffix}`,
      kind: "plate",
      title: `Special Plate — ${res.specialInfo.code}`,
      subtitle: res.formatted ?? raw.trim(),
      badge: res.specialInfo.category.toUpperCase(),
      status: "info",
      accentColor: "#b45309",
      fields: [
        { label: "Formatted Plate", value: res.formatted ?? raw.trim(), copyable: true },
        { label: "Series Code", value: res.specialInfo.code },
        { label: "Description (FR)", value: res.specialInfo.labelFr },
        { label: "Description (AR)", value: res.specialInfo.labelAr, dir: "rtl" },
        { label: "Category", value: res.specialInfo.category },
      ],
      notes: ["Special Moroccan registration series (non-civilian or temporary transit)."],
      links: [],
    };
  }
  const pref = res.prefecture;
  const reg = pref ? regionLabel(pref.regionCode) : null;
  const fields: IntelField[] = [
    { label: "Formatted Plate", value: res.formatted ?? raw.trim(), copyable: true },
    { label: "Serial Number", value: res.serialNumber ?? "—" },
    { label: "Series Letter", value: res.seriesLetter ?? "—", dir: "rtl" },
    { label: "Prefecture Code", value: String(res.prefectureCode ?? "—"), copyable: true },
  ];
  if (pref) {
    fields.push({ label: "City / Prefecture (FR)", value: pref.cityFr });
    fields.push({ label: "City / Prefecture (AR)", value: pref.cityAr, dir: "rtl" });
    fields.push({ label: "City (Amazigh)", value: pref.cityZgh });
    if (reg) fields.push({ label: "Region", value: reg });
  }
  const cityProfile = pref
    ? MOROCCO_CITY_PROFILES.find((c) => c.plateCodes.includes(pref.code))
    : undefined;
  return {
    id: `plate-${idSuffix}`,
    kind: "plate",
    title: pref ? `Plate ${pref.code} — ${pref.cityFr}` : "Moroccan Civil Plate",
    subtitle: res.formatted ?? raw.trim(),
    badge: `CODE ${res.prefectureCode ?? "?"}`,
    status: "ok",
    accentColor: "#1e293b",
    fields,
    notes: ["Registration prefecture code (1–89) reflects the office where the vehicle was originally registered."],
    links: cityProfile
      ? [{ label: "View on Map", url: `https://www.openstreetmap.org/?mlat=${cityProfile.lat}&mlon=${cityProfile.lon}#map=12/${cityProfile.lat}/${cityProfile.lon}` }]
      : [],
    ...(cityProfile ? { coords: [cityProfile.lon, cityProfile.lat] as const } : {}),
  };
}

export function buildPostcodeCard(raw: string, idSuffix = "0"): IntelCard {
  const digits = normalizeDigits(raw).replace(/\D/g, "");
  const p2 = digits.slice(0, 2);
  const sector = lookupPostalSector(digits);
  const zone = POSTCODE_REGION_PREFIX.find((p) => p.prefix === p2);
  const exactCity = MOROCCO_CITY_PROFILES.find((c) => c.postcodeMain === digits || (sector && c.name.toLowerCase() === sector.city.toLowerCase()));
  const prefixCity = exactCity ?? MOROCCO_CITY_PROFILES.find((c) => c.postcodeMain.startsWith(p2));

  const fields: IntelField[] = [{ label: "Postal Code", value: digits, copyable: true }];
  if (sector) {
    fields.push({ label: "District / Quarter", value: sector.districtFr });
    fields.push({ label: "Quarter (Arabic)", value: sector.districtAr, dir: "rtl" });
    fields.push({ label: "City", value: sector.city });
  } else if (exactCity) {
    fields.push({ label: "Main City", value: `${exactCity.name} / ${exactCity.ar}` });
  } else if (zone) {
    fields.push({ label: "Postal Sector", value: zone.city });
  }
  if (exactCity?.phoneArea) fields.push({ label: "Landline Area", value: exactCity.phoneArea });
  if (exactCity) fields.push({ label: "Plate Code(s)", value: exactCity.plateCodes.join(", ") });
  const reg = regionLabel(sector?.regionCode ?? exactCity?.regionCode ?? zone?.regionCode ?? null);
  if (reg) fields.push({ label: "Region", value: reg });
  if (prefixCity?.airportIata) fields.push({ label: "Nearest Airport IATA", value: prefixCity.airportIata });

  return {
    id: `pc-${idSuffix}`,
    kind: "postcode",
    title: sector ? `${digits} — ${sector.districtFr}` : exactCity ? `${digits} — ${exactCity.name}` : zone ? `${digits} — ${zone.city}` : `Postal Code ${digits}`,
    subtitle: sector ? `${sector.city} · ${sector.districtAr}` : exactCity?.ar ?? zone?.regionCode ?? "Poste Maroc 5-Digit Zone",
    badge: sector ? "DISTRICT HIT" : exactCity || zone ? "POSTCODE OK" : "PREFIX UNLISTED",
    status: sector || exactCity || zone ? "ok" : "warn",
    accentColor: "#d97706",
    fields,
    notes: [
      "Derived offline from Poste Maroc 2-digit sectors and major urban district mappings.",
      "For exact street-level or rural commune codes, cross-check on codepostal.ma.",
    ],
    links: [{ label: "Poste Maroc Directory", url: "https://www.codepostal.ma" }],
    ...(prefixCity ? { coords: [prefixCity.lon, prefixCity.lat] as const } : {}),
  };
}

export function buildForeignPhoneCard(raw: string, idSuffix = "0"): IntelCard {
  const hit = lookupInternationalDialCode(normalizeDigits(raw));
  if (!hit) {
    return {
      id: `fphone-${idSuffix}`,
      kind: "foreign_phone",
      title: "International Number (Unlisted Country Code)",
      subtitle: raw.trim(),
      badge: "INTL",
      status: "info",
      fields: [{ label: "Input", value: raw.trim(), copyable: true }],
      notes: ["Did not match the common MRE/trade dialing-code table."],
      links: [],
    };
  }
  const sign = hit.entry.tzDiffHoursFromMa > 0 ? `+${hit.entry.tzDiffHoursFromMa}h` : `${hit.entry.tzDiffHoursFromMa}h`;
  return {
    id: `fphone-${idSuffix}`,
    kind: "foreign_phone",
    title: `International Caller — ${hit.entry.country}`,
    subtitle: `${hit.normalizedE164} · ${hit.entry.countryAr}`,
    badge: `+${hit.entry.cc}`,
    status: "info",
    accentColor: "#6366f1",
    fields: [
      { label: "E.164 Normalized", value: hit.normalizedE164, copyable: true },
      { label: "Country / Corridor", value: hit.entry.country },
      { label: "Country (Arabic)", value: hit.entry.countryAr, dir: "rtl" },
      { label: "Approx. Offset vs Morocco", value: hit.entry.tzDiffHoursFromMa === 0 ? "Same time (0h)" : sign },
    ],
    notes: [hit.entry.note, "International caller identification only — subscriber carrier is not queried offline."],
    links: [{ label: "Call", url: `tel:${hit.normalizedE164}` }],
  };
}

export function buildCoordsCard(raw: string, idSuffix = "0"): IntelCard {
  const m = /^\s*(-?\d{1,3}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(normalizeDigits(raw));
  if (!m?.[1] || !m[2]) {
    return {
      id: `coords-${idSuffix}`,
      kind: "coords",
      title: "Invalid Coordinates",
      badge: "INVALID",
      status: "bad",
      fields: [{ label: "Input", value: raw.trim() }],
      notes: ["Expected decimal pair such as `33.5731, -7.5898`."],
      links: [],
    };
  }
  const { lon, lat, swapped, insideMorocco } = normalizeMoroccoCoordPair(Number(m[1]), Number(m[2]));
  const nearest = resolveNearestInfrastructure(lon, lat);
  const fields: IntelField[] = [
    { label: "Decimal (lat, lon)", value: `${lat.toFixed(6)}, ${lon.toFixed(6)}`, copyable: true },
    { label: "DMS", value: `${formatDms(lat, true)}  ${formatDms(lon, false)}`, copyable: true },
    { label: "Morocco Bounds", value: insideMorocco ? "Inside Morocco" : "Outside Morocco envelope" },
    { label: "Merchich EPSG Zone", value: `EPSG:${nearest.merchichZone.epsg} — ${nearest.merchichZone.name}` },
  ];
  if (nearest.city) fields.push({ label: "Nearest City", value: `${nearest.city.entry.name} (${nearest.city.km} km)` });
  if (nearest.airport) fields.push({ label: "Nearest Airport", value: `${nearest.airport.entry.iata} — ${nearest.airport.entry.nameFr} (${nearest.airport.km} km)` });
  if (nearest.port) fields.push({ label: "Nearest Port", value: `${nearest.port.entry.unlocode} — ${nearest.port.entry.nameFr} (${nearest.port.km} km)` });
  if (nearest.station) fields.push({ label: "Nearest ONCF Station", value: `${nearest.station.entry.nameFr}${nearest.station.entry.lgv ? " (LGV Al Boraq)" : ""} (${nearest.station.km} km)` });
  const notes: string[] = [nearest.merchichZone.labelFr];
  if (swapped) notes.unshift("Detected `lon, lat` input ordering and normalized automatically to `lat, lon`.");

  return {
    id: `coords-${idSuffix}`,
    kind: "coords",
    title: nearest.city ? `Near ${nearest.city.entry.name}` : "GPS Coordinate Profile",
    subtitle: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
    badge: insideMorocco ? `EPSG:${nearest.merchichZone.epsg}` : "GLOBAL COORDS",
    status: insideMorocco ? "ok" : "warn",
    accentColor: "#0284c7",
    fields,
    notes,
    links: [
      { label: "OpenStreetMap", url: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=13/${lat}/${lon}` },
      { label: "Google Maps", url: `https://www.google.com/maps?q=${lat},${lon}` },
    ],
    coords: [lon, lat],
  };
}

export function buildFiscalCard(raw: string, idSuffix = "0"): IntelCard {
  const digits = normalizeDigits(raw).replace(/\D/g, "");
  const ifCheck = validateIf(digits);
  const cnssCheck = validateCnss(digits);
  const patCheck = validatePatente(digits);
  const rcCheck = validateRc(digits);

  const candidates: string[] = [];
  if (ifCheck.valid) candidates.push("IF (Identifiant Fiscal, 6–9 digits)");
  if (cnssCheck.valid) candidates.push("CNSS Affiliation (7–9 digits)");
  if (patCheck.valid) candidates.push("Taxe Professionnelle / Patente (6–10 digits)");
  if (rcCheck.valid) candidates.push("RC (Registre du Commerce, 1–8 digits)");

  return {
    id: `fiscal-${idSuffix}`,
    kind: "fiscal",
    title: "Moroccan Fiscal / Social Number Candidate",
    subtitle: digits,
    badge: `${digits.length} DIGITS`,
    status: candidates.length > 0 ? "info" : "warn",
    accentColor: "#4f46e5",
    fields: [
      { label: "Digits", value: digits, copyable: true },
      { label: "Possible Types", value: candidates.length > 0 ? candidates.join(" · ") : "None" },
      { label: "IF Structural Check", value: ifCheck.valid ? "Compatible" : "Out of range" },
      { label: "CNSS Structural Check", value: cnssCheck.valid ? "Compatible" : "Out of range" },
      { label: "Patente Structural Check", value: patCheck.valid ? "Compatible" : "Out of range" },
    ],
    notes: [
      "Because IF, CNSS, Patente, and RC numbers share overlapping digit lengths with no public check digit, specify the document type or verify officially online.",
      "Kharta never fabricates company records for numeric tax identifiers.",
    ],
    links: [
      { label: "OMPIC DirectInfo", url: "https://www.directinfo.ma" },
      { label: "DGI (tax.gov.ma)", url: "https://www.tax.gov.ma" },
      { label: "CNSS / Damancom", url: "https://www.cnss.ma" },
    ],
  };
}

export function buildEmailCard(raw: string, idSuffix = "0"): IntelCard {
  const email = raw.trim().toLowerCase();
  const [, domain = ""] = email.split("@");
  const isMa = domain.endsWith(".ma");
  const isGov = domain.endsWith(".gov.ma");
  const isEdu = domain.endsWith(".ac.ma");
  const [local = ""] = email.split("@");
  const masked = local.length <= 2 ? `**@${domain}` : `${local.slice(0, 2)}***@${domain}`;
  const provider =
    isGov
      ? "Moroccan Government Domain (.gov.ma)"
      : isEdu
        ? "Moroccan Academic / University (.ac.ma)"
        : isMa
          ? "Moroccan ccTLD Domain (.ma — ANRT regulated)"
          : domain === "gmail.com" || domain === "outlook.com" || domain === "yahoo.com"
            ? "International Consumer Email"
            : "Custom / Corporate Domain";
  return {
    id: `email-${idSuffix}`,
    kind: "email",
    title: provider,
    subtitle: masked,
    badge: isGov ? ".GOV.MA" : isEdu ? ".AC.MA" : isMa ? ".MA" : "EMAIL",
    status: isGov || isEdu || isMa ? "ok" : "info",
    accentColor: isGov ? "#006233" : "#0ea5e9",
    fields: [
      { label: "Masked Email", value: masked, copyable: true },
      { label: "Domain", value: domain, copyable: true },
      { label: "Classification", value: provider },
    ],
    notes: ["CNDP Loi 09-08: local mailbox part is masked to reduce accidental exposure."],
    links: isMa ? [{ label: "WHOIS .ma (Registre.ma)", url: "https://www.registre.ma" }] : [],
  };
}

export function buildAirportCard(a: AirportEntry, idSuffix = "0"): IntelCard {
  return {
    id: `airport-${a.iata}-${idSuffix}`,
    kind: "airport_iata",
    title: `${a.iata} — ${a.nameFr}`,
    subtitle: a.nameAr,
    badge: a.kind === "international" ? "INTL AIRPORT" : "DOMESTIC",
    status: "ok",
    accentColor: "#0284c7",
    fields: [
      { label: "IATA / ICAO", value: `${a.iata} / ${a.icao}`, copyable: true },
      { label: "City", value: a.city },
      { label: "Arabic Name", value: a.nameAr, dir: "rtl" },
      { label: "Region", value: regionLabel(a.regionCode) ?? a.regionCode },
      { label: "Coordinates", value: `${a.lat.toFixed(4)}, ${a.lon.toFixed(4)}`, copyable: true },
    ],
    notes: ["Operated by ONDA (Office National Des Aéroports)."],
    links: [
      { label: "ONDA Portal", url: "https://www.onda.ma" },
      { label: "OpenStreetMap", url: `https://www.openstreetmap.org/?mlat=${a.lat}&mlon=${a.lon}#map=12/${a.lat}/${a.lon}` },
    ],
    coords: [a.lon, a.lat],
  };
}

function buildEntityCard(e: PublicEntityEntry, idx: number): IntelCard {
  const fields: IntelField[] = [
    { label: "Name (FR)", value: e.nameFr },
    { label: "Name (AR)", value: e.nameAr, dir: "rtl" },
    { label: "Category", value: e.category.replace("_", " ").toUpperCase() },
    { label: "City", value: e.city },
    { label: "Region", value: regionLabel(e.regionCode) ?? e.regionCode },
  ];
  if (e.acronym) fields.push({ label: "Acronym", value: e.acronym, copyable: true });
  if (e.ticker) fields.push({ label: "BVC Ticker", value: e.ticker, copyable: true });
  return {
    id: `entity-${e.id}-${idx}`,
    kind: "directory_query",
    title: e.acronym ? `${e.acronym} — ${e.nameFr}` : e.nameFr,
    subtitle: e.nameAr,
    badge: e.category.replace("_", " ").toUpperCase(),
    status: "ok",
    accentColor: e.category === "regulator" ? "#006233" : e.category === "university" ? "#7c3aed" : "#0ea5e9",
    fields,
    notes: [e.description],
    links: [{ label: "Official Website", url: e.website }],
  };
}

function buildPortCard(p: PortEntry, idx: number): IntelCard {
  return {
    id: `port-${p.unlocode}-${idx}`,
    kind: "directory_query",
    title: `${p.unlocode} — ${p.nameFr}`,
    subtitle: p.nameAr,
    badge: p.coast.toUpperCase(),
    status: "ok",
    accentColor: "#0369a1",
    fields: [
      { label: "UN/LOCODE", value: p.unlocode, copyable: true },
      { label: "City", value: p.city },
      { label: "Arabic Name", value: p.nameAr, dir: "rtl" },
      { label: "Coast", value: p.coast === "mediterranean" ? "Mediterranean" : "Atlantic" },
      { label: "Primary Role", value: p.primaryRole },
    ],
    notes: ["Maritime gateway entry from the verified Moroccan public infrastructure registry."],
    links: [{ label: "OpenStreetMap", url: `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=12/${p.lat}/${p.lon}` }],
    coords: [p.lon, p.lat],
  };
}

function buildStationCard(s: RailStationEntry, idx: number): IntelCard {
  return {
    id: `station-${s.id}-${idx}`,
    kind: "directory_query",
    title: `${s.nameFr}${s.lgv ? " (Al Boraq LGV)" : ""}`,
    subtitle: s.nameAr,
    badge: s.lgv ? "LGV STATION" : "ONCF RAIL",
    status: "ok",
    accentColor: "#ea580c",
    fields: [
      { label: "Station ID", value: s.id, copyable: true },
      { label: "City", value: s.city },
      { label: "Arabic Name", value: s.nameAr, dir: "rtl" },
      { label: "High-Speed (Al Boraq)", value: s.lgv ? "Yes" : "No" },
    ],
    notes: ["Operated by ONCF (Office National des Chemins de Fer)."],
    links: [
      { label: "ONCF Voyages", url: "https://www.oncf-voyages.ma" },
      { label: "OpenStreetMap", url: `https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lon}#map=14/${s.lat}/${s.lon}` },
    ],
    coords: [s.lon, s.lat],
  };
}

function buildTribunalCard(t: TribunalEntry, idx: number): IntelCard {
  return {
    id: `court-${t.id}-${idx}`,
    kind: "directory_query",
    title: t.nameFr,
    subtitle: t.nameAr,
    badge: t.courtType === "commerce" ? "RC COMMERCE" : "TPI COURT",
    status: "info",
    accentColor: "#334155",
    fields: [
      { label: "Court Code", value: t.id, copyable: true },
      { label: "City", value: t.city },
      { label: "Arabic Name", value: t.nameAr, dir: "rtl" },
      { label: "Region", value: regionLabel(t.regionCode) ?? t.regionCode },
    ],
    notes: ["Handles Registre du Commerce (RC) filings and Model J certificates for its jurisdiction."],
    links: [{ label: "OMPIC DirectInfo", url: "https://www.directinfo.ma" }],
  };
}

function buildCityProfileCard(c: CityDetailProfile, idx: number): IntelCard {
  return {
    id: `city-${c.communeCode}-${idx}`,
    kind: "directory_query",
    title: `${c.name} — ${c.ar}`,
    subtitle: c.zgh,
    badge: "CITY PROFILE",
    status: "ok",
    accentColor: "#006233",
    fields: [
      { label: "HCP Commune Code", value: c.communeCode, copyable: true },
      { label: "Region", value: regionLabel(c.regionCode) ?? c.regionCode },
      { label: "Main Postcode", value: c.postcodeMain, copyable: true },
      { label: "Landline Area", value: c.phoneArea ?? "—" },
      { label: "Vehicle Plate Code(s)", value: c.plateCodes.join(", ") },
      { label: "Merchich EPSG", value: `EPSG:${c.merchichEpsg}` },
      { label: "Transport", value: `${c.airportIata ? `Airport ${c.airportIata}` : "No airport"} · ${c.hasPort ? "Port" : "Inland"} · ${c.hasRail ? "ONCF Rail" : "Road only"}` },
    ],
    notes: ["Cross-linked city profile uniting postal, telecom, license-plate, projection, and transport codes."],
    links: [{ label: "OpenStreetMap", url: `https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lon}#map=12/${c.lat}/${c.lon}` }],
    coords: [c.lon, c.lat],
  };
}

export function buildBankCard(b: MoroccanBankEntry, idx: number): IntelCard {
  return {
    id: `bank-${b.code}-${idx}`,
    kind: "directory_query",
    title: `${b.code} — ${b.nameFr}`,
    subtitle: b.nameAr,
    badge: b.swiftBic ?? b.category.toUpperCase(),
    status: "ok",
    accentColor: b.colorHex,
    fields: buildBankDetailsFields(b),
    notes: [b.notes ?? "Public Bank Al-Maghrib institution code and SWIFT/BIC identifier."],
    links: [
      ...(b.website ? [{ label: `${b.shortName} Website`, url: b.website }] : []),
      { label: "Bank Al-Maghrib", url: "https://www.bkam.ma" },
    ],
  };
}

export function buildAirportByCode(code: string, idSuffix = "0"): IntelCard {
  const u = code.trim().toUpperCase();
  const hit = MOROCCO_AIRPORTS.find((a) => a.iata === u || a.icao === u);
  if (hit) return buildAirportCard(hit, idSuffix);
  return {
    id: `airport-miss-${idSuffix}`,
    kind: "airport_iata",
    title: `Airport ${u} not found`,
    badge: "UNLISTED",
    status: "warn",
    fields: [{ label: "Code", value: u }],
    notes: ["No matching Moroccan civil airport in the offline ONDA registry."],
    links: [{ label: "ONDA", url: "https://www.onda.ma" }],
  };
}

function buildZoneCard(z: IndustrialZoneEntry, idx: number): IntelCard {
  return {
    id: `zone-${z.id}-${idx}`,
    kind: "directory_query",
    title: z.nameFr,
    subtitle: z.nameAr,
    badge: z.freeZone ? `FREE ZONE · ${z.sector.toUpperCase()}` : z.sector.toUpperCase(),
    status: "ok",
    accentColor: z.freeZone ? "#0f766e" : "#4f46e5",
    fields: [
      { label: "City", value: z.city },
      { label: "Region", value: regionLabel(z.regionCode) ?? z.regionCode },
      { label: "Sector", value: z.sector },
      { label: "Acceleration / Free Zone", value: z.freeZone ? "Yes" : "No" },
      { label: "Arabic Name", value: z.nameAr, dir: "rtl" },
    ],
    notes: [z.notes],
    links: [{ label: "Zone Website", url: z.website }],
  };
}

function buildCorporateFormCard(f: CorporateFormEntry, idx: number): IntelCard {
  return {
    id: `form-${f.code}-${idx}`,
    kind: "directory_query",
    title: `${f.code} — ${f.nameFr}`,
    subtitle: f.nameAr,
    badge: f.law,
    status: "info",
    accentColor: "#0f766e",
    fields: [
      { label: "Arabic Name", value: f.nameAr, dir: "rtl" },
      { label: "Minimum Capital", value: f.minCapital },
      { label: "Partners / Shareholders", value: f.minPartners },
      { label: "Liability", value: f.liability },
      { label: "Default Tax Regime", value: f.defaultTax },
      { label: "Statutory Audit (CAC)", value: f.auditCacRule },
    ],
    notes: [f.summary],
    links: [{ label: "OMPIC DirectInfo", url: "https://www.directinfo.ma" }],
  };
}

function buildAcronymCard(a: MoroccoAcronymEntry, idx: number): IntelCard {
  return {
    id: `acro-${a.term}-${idx}`,
    kind: "directory_query",
    title: `${a.term} — ${a.fullFr}`,
    subtitle: a.fullAr,
    badge: a.category.toUpperCase(),
    status: "info",
    accentColor: "#0284c7",
    fields: [
      { label: "Arabic", value: a.fullAr, dir: "rtl" },
      { label: "Domain", value: a.category },
    ],
    notes: [a.explanation],
    links: a.portalUrl ? [{ label: "Official Portal", url: a.portalUrl }] : [],
  };
}

function buildEServiceCard(s: MoroccanEServiceEntry, idx: number): IntelCard {
  return {
    id: `esvc-${s.id}-${idx}`,
    kind: "directory_query",
    title: s.name,
    subtitle: s.nameAr,
    badge: `GOV · ${s.category.toUpperCase()}`,
    status: "ok",
    accentColor: "#006233",
    fields: [
      { label: "Arabic", value: s.nameAr, dir: "rtl" },
      { label: "Category", value: s.category },
      { label: "URL", value: s.url, copyable: true },
    ],
    notes: [s.purpose],
    links: [{ label: "Open Official Portal", url: s.url }],
  };
}

function buildHospitalCard(h: MoroccanHospitalEntry, idx: number): IntelCard {
  return {
    id: `hosp-${h.id}-${idx}`,
    kind: "directory_query",
    title: h.nameFr,
    subtitle: h.nameAr,
    badge: h.kind.toUpperCase(),
    status: "ok",
    accentColor: "#dc2626",
    fields: [
      { label: "City", value: h.city },
      { label: "Arabic", value: h.nameAr, dir: "rtl" },
      { label: "Region", value: regionLabel(h.regionCode) ?? h.regionCode },
    ],
    notes: ["Major Moroccan public university/specialty hospital center. Emergency: 150 / 15."],
    links: [{ label: "Emergency 150", url: "tel:150" }],
  };
}

function buildPostalDistrictCard(p: PostalSectorEntry, idx: number): IntelCard {
  return {
    id: `postd-${p.code}-${idx}`,
    kind: "directory_query",
    title: `${p.code} — ${p.districtFr}`,
    subtitle: `${p.city} · ${p.districtAr}`,
    badge: "POSTAL DISTRICT",
    status: "ok",
    accentColor: "#d97706",
    fields: [
      { label: "Postal Code", value: p.code, copyable: true },
      { label: "City", value: p.city },
      { label: "Quarter (Arabic)", value: p.districtAr, dir: "rtl" },
      { label: "Region", value: regionLabel(p.regionCode) ?? p.regionCode },
    ],
    notes: ["Poste Maroc urban sector index."],
    links: [{ label: "Poste Maroc", url: "https://www.codepostal.ma" }],
  };
}

function buildMinistryCard(m: MinistryEntry, idx: number): IntelCard {
  return {
    id: `min-${m.id}-${idx}`,
    kind: "directory_query",
    title: `${m.shortName} — ${m.nameFr}`,
    subtitle: m.nameAr,
    badge: "MINISTRY",
    status: "ok",
    accentColor: "#006233",
    fields: [
      { label: "Arabic", value: m.nameAr, dir: "rtl" },
      { label: "City", value: m.city },
      { label: "Domain", value: m.domain },
    ],
    notes: ["Official Ministry of the Kingdom of Morocco."],
    links: [{ label: "Official Website", url: m.website }],
  };
}

function buildEmbassyCard(d: DiplomaticMissionEntry, idx: number): IntelCard {
  return {
    id: `emb-${d.country}-${idx}`,
    kind: "directory_query",
    title: `${d.missionType === "embassy" ? "Embassy" : "Consulate"} of ${d.country}`,
    subtitle: d.countryAr,
    badge: d.missionType.toUpperCase(),
    status: "info",
    accentColor: "#1d4ed8",
    fields: [
      { label: "City", value: d.city },
      { label: "Arabic", value: d.countryAr, dir: "rtl" },
      ...(d.phoneHint ? [{ label: "Public Switchboard", value: d.phoneHint, copyable: true }] : []),
    ],
    notes: ["Verify consular hours and appointment rules on the official mission website."],
    links: d.website ? [{ label: "Mission Portal", url: d.website }] : [],
  };
}

function buildHeritageCard(s: HeritageSiteEntry, idx: number): IntelCard {
  return {
    id: `her-${s.id}-${idx}`,
    kind: "directory_query",
    title: s.nameFr,
    subtitle: s.nameAr,
    badge: s.unescoYear ? `UNESCO ${s.unescoYear}` : s.category.toUpperCase(),
    status: "ok",
    accentColor: "#b45309",
    fields: [
      { label: "City", value: s.city },
      { label: "Arabic", value: s.nameAr, dir: "rtl" },
      { label: "Region", value: regionLabel(s.regionCode) ?? s.regionCode },
      { label: "Coordinates", value: `${s.lat.toFixed(4)}, ${s.lon.toFixed(4)}`, copyable: true },
    ],
    notes: [s.description],
    links: [{ label: "OpenStreetMap", url: `https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lon}#map=14/${s.lat}/${s.lon}` }],
    coords: [s.lon, s.lat],
  };
}

function buildCurrencyCard(c: CurrencyRefEntry, idx: number): IntelCard {
  return {
    id: `fx-${c.iso}-${idx}`,
    kind: "directory_query",
    title: `${c.iso} (${c.symbol}) — ${c.nameFr}`,
    subtitle: c.nameAr,
    badge: "BAM FX REF",
    status: "info",
    accentColor: "#0f766e",
    fields: [
      { label: "ISO 4217", value: c.iso, copyable: true },
      { label: "Arabic", value: c.nameAr, dir: "rtl" },
      { label: "Symbol", value: c.symbol },
    ],
    notes: [c.notes, "Offline reference only — check Bank Al-Maghrib for live daily FX rates."],
    links: [{ label: "BAM Daily Rates", url: "https://www.bkam.ma" }],
  };
}

function buildHsCard(h: MoroccanCustomsChapter, idx: number): IntelCard {
  return {
    id: `hs-${h.chapter}-${idx}`,
    kind: "directory_query",
    title: `HS Chapter ${h.chapter} — ${h.labelEn}`,
    subtitle: h.labelFr,
    badge: `TVA ~${h.typicalVatPct}%`,
    status: "info",
    accentColor: "#475569",
    fields: [
      { label: "Chapter", value: h.chapter, copyable: true },
      { label: "French Label", value: h.labelFr },
      { label: "Typical VAT", value: `${h.typicalVatPct}%` },
    ],
    notes: [h.regulatoryHint, "Confirm exact 10-digit SH tariff & duty on ADII BADR before importing."],
    links: [{ label: "ADII Customs (BADR)", url: "https://www.douane.gov.ma" }],
  };
}

export function buildDirectoryCards(query: string, limitPerKind = 4): IntelCard[] {
  const hits = searchDirectory(query, limitPerKind);
  const cards: IntelCard[] = [];
  hits.banks.forEach((b, i) => cards.push(buildBankCard(b, i)));
  hits.entities.forEach((e, i) => cards.push(buildEntityCard(e, i)));
  hits.ministries.forEach((m, i) => cards.push(buildMinistryCard(m, i)));
  hits.embassies.forEach((d, i) => cards.push(buildEmbassyCard(d, i)));
  hits.heritage.forEach((s, i) => cards.push(buildHeritageCard(s, i)));
  hits.corporateForms.forEach((f, i) => cards.push(buildCorporateFormCard(f, i)));
  hits.acronyms.forEach((a, i) => cards.push(buildAcronymCard(a, i)));
  hits.eServices.forEach((s, i) => cards.push(buildEServiceCard(s, i)));
  hits.hospitals.forEach((h, i) => cards.push(buildHospitalCard(h, i)));
  hits.currencies.forEach((c, i) => cards.push(buildCurrencyCard(c, i)));
  hits.hsChapters.forEach((h, i) => cards.push(buildHsCard(h, i)));
  hits.zones.forEach((z, i) => cards.push(buildZoneCard(z, i)));
  hits.postalSectors.forEach((p, i) => cards.push(buildPostalDistrictCard(p, i)));
  hits.cities.forEach((c, i) => cards.push(buildCityProfileCard(c, i)));
  hits.airports.forEach((a, i) => cards.push(buildAirportCard(a, String(i))));
  hits.ports.forEach((p, i) => cards.push(buildPortCard(p, i)));
  hits.stations.forEach((s, i) => cards.push(buildStationCard(s, i)));
  hits.tribunals.forEach((t, i) => cards.push(buildTribunalCard(t, i)));

  if (cards.length === 0) {
    cards.push({
      id: "dir-empty",
      kind: "directory_query",
      title: `No offline match for "${query.trim()}"`,
      subtitle: "Try a phone (+212...), bank (CIH/Attijari), plate (12345-أ-26), airport (CMN), university (UM5), or ICE.",
      badge: "NO HIT",
      status: "warn",
      fields: [{ label: "Query", value: query.trim() }],
      notes: [
        "Offline registry covers Moroccan banks/SWIFT, ANRT telecom blocks, plates 1–89, CNIE series, RC tribunals, regulators, universities, airports, ports, and ONCF stations.",
        "For private company name lookup by RC/ICE, use OMPIC DirectInfo below.",
      ],
      links: OFFICIAL_MOROCCO_PORTALS.slice(0, 3).map((p) => ({ label: p.label, url: p.url })),
    });
  }
  return cards;
}

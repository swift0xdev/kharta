import { SeededRng } from "./prng.js";

export interface SyntheticCity {
  readonly name: string;
  readonly ar: string;
  readonly code: string;
  readonly postcode: string;
  readonly lon: number;
  readonly lat: number;
  readonly neighbourhoods: readonly string[];
}

export const SAMPLE_MOROCCAN_CITIES: readonly SyntheticCity[] = [
  { name: "Casablanca", ar: "الدار البيضاء", code: "06.141.01.0", postcode: "20250", lon: -7.5898, lat: 33.5731, neighbourhoods: ["Maârif", "Gauthier", "Hay Hassani", "Racine", "Bourgogne", "Sidi Maarouf", "Anfa"] },
  { name: "Rabat", ar: "الرباط", code: "04.421.01.0", postcode: "10000", lon: -6.8498, lat: 34.0209, neighbourhoods: ["Agdal", "Hay Riad", "Hassan", "Souissi", "Océan"] },
  { name: "Marrakech", ar: "مراكش", code: "07.351.01.0", postcode: "40000", lon: -7.9811, lat: 31.6295, neighbourhoods: ["Guéliz", "Hivernage", "Targa", "Daoudiate", "Semlalia"] },
  { name: "Tanger", ar: "طنجة", code: "01.511.01.0", postcode: "90000", lon: -5.834, lat: 35.7595, neighbourhoods: ["Malabata", "Iberia", "Marshane", "Beni Makada", "Val Fleuri"] },
  { name: "Fès", ar: "فاس", code: "03.231.01.0", postcode: "30000", lon: -5.0003, lat: 34.0331, neighbourhoods: ["Narjis", "Saïss", "Atlas", "Ville Nouvelle"] },
  { name: "Agadir", ar: "أكادير", code: "09.001.01.01", postcode: "80000", lon: -9.5981, lat: 30.4278, neighbourhoods: ["Talborjt", "Founty", "Hay Salam", "Dakhla"] },
  { name: "Meknès", ar: "مكناس", code: "03.061.01.01", postcode: "50000", lon: -5.5473, lat: 33.8935, neighbourhoods: ["Hamria", "Marjane", "Mansour"] },
  { name: "Oujda", ar: "وجدة", code: "02.411.01.23", postcode: "60000", lon: -1.9086, lat: 34.6814, neighbourhoods: ["Al Qods", "Lazaret", "Hay Andalous"] },
  { name: "Laâyoune", ar: "العيون", code: "11.321.01.03", postcode: "70000", lon: -13.1999, lat: 27.1536, neighbourhoods: ["Hay Al Qods", "Hay Smara", "Maatalla"] },
  { name: "Dakhla", ar: "الداخلة", code: "12.391.01.01", postcode: "73000", lon: -15.9399, lat: 23.7152, neighbourhoods: ["Hay Salam", "Hay Al Massira", "Oum Tounsi"] },
];

const FIRST_NAMES_MA = [
  "Youssef", "Amine", "Mohamed", "Hamza", "Othmane", "Ayoub", "Mehdi", "Saad",
  "Salma", "Kenza", "Hajar", "Imane", "Meryem", "Zineb", "Nadia", "Khadija",
  "Rachid", "Karim", "Tariq", "Anas", "Fatima", "Soukaina", "Yassine", "Omar",
];

const LAST_NAMES_MA = [
  "Benali", "El Amrani", "Bennani", "Tazi", "Chraibi", "Idrissi", "Berrada",
  "Fassi", "Mansouri", "Alaoui", "Zouhair", "Kabbaj", "Lahlou", "Sefrioui",
  "Ouali", "Bouazza", "Rami", "El Hachimi", "Tahiri", "Naji",
];

const STREET_NAMES_MA = [
  "Mohammed V", "Hassan II", "Zerktouni", "Massira Al Khadra", "Anfa",
  "Abdelmoumen", "Allal Ben Abdellah", "Moulay Youssef", "Ibn Sina", "Al Farabi",
  "Lalla Yacout", "Abdellah Guennoun", "Ghandi", "Roudani", "Tariq Ibn Ziad",
];

const BANK_CODES_MA = ["007", "011", "013", "022", "145", "181", "190", "230", "310"];
const CIN_PREFIXES = ["A", "AB", "AE", "BE", "BH", "BJ", "BK", "C", "CD", "D", "E", "EE", "F", "G", "H", "I", "J", "JB", "K", "L", "M", "Q", "S", "SH", "T", "U", "V", "W", "X", "Y", "Z"];

function mod97Big(digits: string): number {
  let rem = 0n;
  for (let i = 0; i < digits.length; i += 9) {
    rem = (rem * BigInt(10 ** digits.slice(i, i + 9).length) + BigInt(digits.slice(i, i + 9))) % 97n;
  }
  return Number(rem);
}

/** Generate a mathematically valid 24-digit Moroccan RIB (BAM mod-97). */
export function generateValidRib(rng: SeededRng, bankCode?: string): string {
  const bank = bankCode ?? rng.pick(BANK_CODES_MA);
  const cityBranch = rng.digits(3);
  const account = rng.digits(16);
  const first22 = `${bank}${cityBranch}${account}`;
  const key = 97n - ((BigInt(first22) * 100n) % 97n);
  return `${first22}${String(key).padStart(2, "0")}`;
}

/** Generate an intentionally invalid 24-digit Moroccan RIB. */
export function generateInvalidRib(rng: SeededRng): string {
  const valid = generateValidRib(rng);
  const badKey = (Number(valid.slice(22)) + 1) % 97;
  return `${valid.slice(0, 22)}${String(badKey).padStart(2, "0")}`;
}

/** Compute a valid 28-character Moroccan IBAN (ISO 7064 Mod-97-10) from a RIB. */
export function generateValidIbanMa(rng: SeededRng, rib?: string): string {
  const r = rib ?? generateValidRib(rng);
  const numeric = `${r}221000`; // M=22, A=10, 00
  const check = 98 - mod97Big(numeric);
  return `MA${String(check).padStart(2, "0")}${r}`;
}

/** Generate a valid 15-digit Moroccan corporate ICE (DGI mod-97). */
export function generateValidIce(rng: SeededRng): string {
  const first13 = `00${rng.digits(11)}`;
  const key = 97n - ((BigInt(first13) * 100n) % 97n);
  return `${first13}${String(key).padStart(2, "0")}`;
}

/** Generate an invalid 15-digit ICE. */
export function generateInvalidIce(rng: SeededRng): string {
  const valid = generateValidIce(rng);
  const badKey = (Number(valid.slice(13)) + 3) % 97;
  return `${valid.slice(0, 13)}${String(badKey).padStart(2, "0")}`;
}

export function generateCin(rng: SeededRng): string {
  return `${rng.pick(CIN_PREFIXES)}${rng.int(10000, 999999)}`;
}

export function generatePhoneMa(rng: SeededRng, format: "national" | "e164" | "spaced" = "national"): string {
  const prefix = rng.pick(["5", "6", "7"]);
  const rest = rng.digits(8);
  if (format === "e164") return `+212${prefix}${rest}`;
  if (format === "spaced") return `0${prefix} ${rest.slice(0, 2)} ${rest.slice(2, 4)} ${rest.slice(4, 6)} ${rest.slice(6, 8)}`;
  return `0${prefix}${rest}`;
}

export interface SyntheticCodOrder {
  readonly orderId: string;
  readonly customerName: string;
  readonly phone: string;
  readonly city: string;
  readonly communeCode: string;
  readonly postcode: string;
  readonly rawAddress: string;
  readonly customerMessage: string;
  readonly amountMad: number;
  readonly status: "confirmed" | "delivered" | "rts" | "cancelled" | "pending";
  readonly script: "fr" | "arabizi" | "arabic" | "code-switched";
}

/** Generate realistic Moroccan Cash-on-Delivery orders with messy multi-script addresses and messages. */
export function generateSyntheticCodOrders(count: number, seed = 42): SyntheticCodOrder[] {
  const rng = new SeededRng(seed);
  const orders: SyntheticCodOrder[] = [];

  for (let i = 0; i < count; i++) {
    const city = rng.pick(SAMPLE_MOROCCAN_CITIES);
    const nb = rng.pick(city.neighbourhoods);
    const street = rng.pick(STREET_NAMES_MA);
    const bld = rng.int(1, 180);
    const apt = rng.int(1, 40);
    const floor = rng.int(1, 7);
    const script = rng.weightedPick([
      { value: "fr" as const, weight: 0.35 },
      { value: "arabizi" as const, weight: 0.3 },
      { value: "arabic" as const, weight: 0.2 },
      { value: "code-switched" as const, weight: 0.15 },
    ]);
    const phone = generatePhoneMa(rng, rng.pick(["national", "e164", "spaced"]));

    let rawAddress: string;
    let customerMessage: string;
    if (script === "fr") {
      rawAddress = `Appt ${apt}, Etage ${floor}, Imm ${bld}, Bd ${street}, ${nb}, ${city.postcode} ${city.name}`;
      customerMessage = rng.pick([
        "Bonjour je veux confirmer ma commande svp",
        "Merci de livrer demain matin",
        "Je veux annuler la commande merci",
        "Combien coûte la livraison vers cette adresse ?",
      ]);
    } else if (script === "arabizi") {
      rawAddress = `cha9a ${apt} 3imara ${bld} chari3 ${street} hay ${nb} ${city.name.toLowerCase()} ${phone}`;
      customerMessage = rng.pick([
        "salam khoya wakha konfirmi liya commande",
        "3afak siftli ghda l3chiya",
        "bchhal livraison l " + city.name.toLowerCase(),
        "smahli annuli commande mabghitch daba",
      ]);
    } else if (script === "arabic") {
      rawAddress = `شقة ${apt} الطابق ${floor} عمارة ${bld} شارع ${street} حي ${nb} ${city.ar}`;
      customerMessage = rng.pick([
        "سلام خويا واخا كونفيرمي الكوموند",
        "عافاك صيفطلي غدا الصباح",
        "بشحال التوصيل لهاد المدينة",
        "ماوصلنيش الكولي تعطل بزاف",
      ]);
    } else {
      rawAddress = `Résidence Al Amal, imm ${bld}, appt ${apt}, 7da ${nb}, ${city.ar} ${city.postcode}`;
      customerMessage = rng.pick([
        "salam svp bedel l'adresse l " + nb,
        "bonjour khoya ghda nchalah livrer m3a 14h",
        "merci bzzaf le colis mzyan",
      ]);
    }

    const amountMad = rng.pick([149, 199, 249, 299, 349, 399, 499, 599, 750, 899]);
    const status = rng.weightedPick([
      { value: "delivered" as const, weight: 0.56 },
      { value: "rts" as const, weight: 0.2 },
      { value: "cancelled" as const, weight: 0.1 },
      { value: "confirmed" as const, weight: 0.08 },
      { value: "pending" as const, weight: 0.06 },
    ]);

    orders.push({
      orderId: `MA-${String(100000 + i)}`,
      customerName: `${rng.pick(FIRST_NAMES_MA)} ${rng.pick(LAST_NAMES_MA)}`,
      phone,
      city: city.name,
      communeCode: city.code,
      postcode: city.postcode,
      rawAddress,
      customerMessage,
      amountMad,
      status,
      script,
    });
  }
  return orders;
}

export interface GpsTrackPoint {
  readonly lon: number;
  readonly lat: number;
  readonly timestampIso: string;
  readonly speedKmh: number;
}

/** Generate a realistic noisy GPS courier track between two Moroccan cities. */
export function generateGpsTrack(
  from: readonly [number, number],
  to: readonly [number, number],
  steps = 25,
  seed = 99
): GpsTrackPoint[] {
  const rng = new SeededRng(seed);
  const startMs = Date.UTC(2026, 9, 15, 8, 0, 0);
  const pts: GpsTrackPoint[] = [];
  for (let i = 0; i < steps; i++) {
    const t = steps <= 1 ? 0 : i / (steps - 1);
    const jitter = i === 0 || i === steps - 1 ? 0 : 0.015;
    pts.push({
      lon: Number((from[0] + (to[0] - from[0]) * t + rng.normal(0, jitter)).toFixed(5)),
      lat: Number((from[1] + (to[1] - from[1]) * t + rng.normal(0, jitter)).toFixed(5)),
      timestampIso: new Date(startMs + i * 300_000).toISOString(),
      speedKmh: i === 0 || i === steps - 1 ? 0 : Math.round(rng.float(35, 110)),
    });
  }
  return pts;
}

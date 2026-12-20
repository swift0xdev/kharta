/**
 * Major Moroccan ADM highway corridors, national road axes, and freight distance presets.
 */

export interface MoroccanCorridor {
  readonly id: string;
  readonly code: string;
  readonly nameFr: string;
  readonly endpoints: readonly [string, string];
  readonly lengthKm: number;
  readonly avgDriveMinutes: number;
  readonly kind: "autoroute" | "expressway" | "rail_lgv";
  readonly notes: string;
}

export const MOROCCO_LOGISTICS_CORRIDORS: readonly MoroccanCorridor[] = [
  { id: "a1", code: "A1", nameFr: "Casablanca – Rabat", endpoints: ["Casablanca", "Rabat"], lengthKm: 86, avgDriveMinutes: 55, kind: "autoroute", notes: "Highest-density economic corridor in Morocco." },
  { id: "a2", code: "A2", nameFr: "Rabat – Fès – Oujda", endpoints: ["Rabat", "Oujda"], lengthKm: 495, avgDriveMinutes: 300, kind: "autoroute", notes: "Main East–West spine linking Meknès, Fès, Taza, Guercif & Oriental." },
  { id: "a3", code: "A3", nameFr: "Casablanca – Marrakech – Agadir", endpoints: ["Casablanca", "Agadir"], lengthKm: 472, avgDriveMinutes: 285, kind: "autoroute", notes: "Primary North–South freight route via Settat & High Atlas pass." },
  { id: "a4", code: "A4", nameFr: "Berrechid – Béni Mellal", endpoints: ["Berrechid", "Béni Mellal"], lengthKm: 172, avgDriveMinutes: 105, kind: "autoroute", notes: "Serves Khouribga & Tadla agricultural/phosphate belt." },
  { id: "a5", code: "A5", nameFr: "Rabat – Tanger Med", endpoints: ["Rabat", "Tanger"], lengthKm: 223, avgDriveMinutes: 135, kind: "autoroute", notes: "Atlantic–Mediterranean export link connecting AFZ Kénitra & Tanger Med." },
  { id: "a6", code: "A6", nameFr: "Tétouan – Fnideq", endpoints: ["Tétouan", "Fnideq"], lengthKm: 28, avgDriveMinutes: 22, kind: "autoroute", notes: "Northern Mediterranean coastal link." },
  { id: "a7", code: "A7", nameFr: "Casablanca – El Jadida – Safi", endpoints: ["Casablanca", "Safi"], lengthKm: 245, avgDriveMinutes: 155, kind: "autoroute", notes: "Atlantic port corridor connecting Casablanca, Jorf Lasfar & Safi." },
  { id: "ve-tiznit-dakhla", code: "N1 VE", nameFr: "Voie Express Tiznit – Dakhla", endpoints: ["Tiznit", "Dakhla"], lengthKm: 1055, avgDriveMinutes: 690, kind: "expressway", notes: "Dual-carriageway Atlantic corridor through Guelmim, Tan-Tan, Laâyoune & Boujdour." },
  { id: "lgv-boraq", code: "LGV", nameFr: "Al Boraq (Tanger – Casablanca)", endpoints: ["Tanger", "Casablanca"], lengthKm: 323, avgDriveMinutes: 130, kind: "rail_lgv", notes: "Africa's first high-speed passenger rail line (320 km/h northern section)." },
];

export function findCorridorsForCity(city: string): MoroccanCorridor[] {
  const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const q = norm(city.trim());
  if (!q) return [];
  return MOROCCO_LOGISTICS_CORRIDORS.filter(
    (c) =>
      norm(c.nameFr).includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.endpoints.some((e) => norm(e).includes(q))
  );
}

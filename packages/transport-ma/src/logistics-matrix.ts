/**
 * Complete 12×12 Inter-Regional Morocco Freight & Express Parcel Matrix,
 * Road Corridor Advisories, and ONCF Rail Freight Axes.
 */
import { findMultiModalRoute } from "./router.js";

export interface RegionHubRef {
  readonly code: string;
  readonly nodeId: string;
  readonly city: string;
}

export const REGION_CAPITAL_NODES: readonly RegionHubRef[] = [
  { code: "01", nodeId: "tanger", city: "Tanger" },
  { code: "02", nodeId: "oujda", city: "Oujda" },
  { code: "03", nodeId: "fes", city: "Fès" },
  { code: "04", nodeId: "rabat", city: "Rabat" },
  { code: "05", nodeId: "benimellal", city: "Béni Mellal" },
  { code: "06", nodeId: "casa", city: "Casablanca" },
  { code: "07", nodeId: "marrakech", city: "Marrakech" },
  { code: "08", nodeId: "errachidia", city: "Errachidia" },
  { code: "09", nodeId: "agadir", city: "Agadir" },
  { code: "10", nodeId: "guelmim", city: "Guelmim" },
  { code: "11", nodeId: "laayoune", city: "Laâyoune" },
  { code: "12", nodeId: "dakhla", city: "Dakhla" },
];

export interface RegionalMatrixCell {
  readonly fromRegion: string;
  readonly toRegion: string;
  readonly fromCity: string;
  readonly toCity: string;
  readonly distanceKm: number;
  readonly transitHours: number;
  readonly slaBusinessDays: string;
  readonly indicativeParcelMad: number;
  readonly indicativePaletteMad: number;
}

/**
 * Compute the full 12×12 regional logistics matrix using the verified multi-modal road graph.
 */
export function buildRegionalFreightMatrix(): readonly RegionalMatrixCell[] {
  const out: RegionalMatrixCell[] = [];
  for (const a of REGION_CAPITAL_NODES) {
    for (const b of REGION_CAPITAL_NODES) {
      if (a.code === b.code) {
        out.push({
          fromRegion: a.code,
          toRegion: b.code,
          fromCity: a.city,
          toCity: b.city,
          distanceKm: 0,
          transitHours: 2,
          slaBusinessDays: "Same-day / 24h",
          indicativeParcelMad: 25,
          indicativePaletteMad: 250,
        });
        continue;
      }
      const route = findMultiModalRoute(a.nodeId, b.nodeId, {
        objective: "fastest",
        allowedModes: ["highway", "road"],
      });
      const dist = route ? route.totalDistanceKm : 500;
      const hrs = route ? Math.round((route.totalDurationMin / 60) * 10) / 10 : 8;
      let sla = "24–48h";
      let parcelMad = 35;
      if (dist > 1400) {
        sla = "4–5 business days";
        parcelMad = 75;
      } else if (dist > 850) {
        sla = "3–4 business days";
        parcelMad = 55;
      } else if (dist > 450) {
        sla = "2–3 business days";
        parcelMad = 45;
      } else if (dist <= 160) {
        sla = "24h express";
        parcelMad = 30;
      }
      const paletteMad = Math.round(280 + dist * 0.95);
      out.push({
        fromRegion: a.code,
        toRegion: b.code,
        fromCity: a.city,
        toCity: b.city,
        distanceKm: dist,
        transitHours: hrs,
        slaBusinessDays: sla,
        indicativeParcelMad: parcelMad,
        indicativePaletteMad: paletteMad,
      });
    }
  }
  return out;
}

export interface RoadSafetyAdvisory {
  readonly corridor: string;
  readonly highwayOrRoad: string;
  readonly regionCodes: readonly string[];
  readonly hazardType: "snow_fog" | "mountain_curves" | "wind_sand" | "heavy_freight";
  readonly peakMonths: string;
  readonly recommendation: string;
}

export const MOROCCO_ROAD_ADVISORIES: readonly RoadSafetyAdvisory[] = [
  { corridor: "Tizi n'Tichka", highwayOrRoad: "N9", regionCodes: ["07", "08"], hazardType: "snow_fog", peakMonths: "Dec–Feb", recommendation: "Check winter closures before crossing above 2,200 m; avoid night fog." },
  { corridor: "Col du Zad / Timahdite", highwayOrRoad: "N13", regionCodes: ["03", "08"], hazardType: "snow_fog", peakMonths: "Dec–Mar", recommendation: "Carry chains during cold snaps; watch for black ice at dawn." },
  { corridor: "Tizi n'Test", highwayOrRoad: "R203", regionCodes: ["07", "09"], hazardType: "mountain_curves", peakMonths: "Year-round", recommendation: "Narrow switchbacks; prefer daylight transit and check seismic repair updates." },
  { corridor: "Rocade Méditerranéenne", highwayOrRoad: "N16", regionCodes: ["01", "02"], hazardType: "mountain_curves", peakMonths: "Oct–Mar", recommendation: "Coastal cliff winds and rockfall caution after heavy Rif rains." },
  { corridor: "Tanger Med – Casa Axis", highwayOrRoad: "A5 / A1", regionCodes: ["01", "04", "06"], hazardType: "heavy_freight", peakMonths: "Year-round", recommendation: "High container truck density near Mohammedia, Kenitra & Tanger Med." },
  { corridor: "Boujdour – Dakhla – Guerguerat", highwayOrRoad: "N1", regionCodes: ["11", "12"], hazardType: "wind_sand", peakMonths: "May–Sep", recommendation: "Crosswinds & drifting sand; fuel up at every major town (no skipping stations)." },
  { corridor: "Errachidia – Ouarzazate", highwayOrRoad: "N10", regionCodes: ["08"], hazardType: "wind_sand", peakMonths: "Spring / Autumn", recommendation: "Watch for wadi flash-flood dips after Atlas thunderstorms." },
];

export interface RailFreightCorridor {
  readonly id: string;
  readonly name: string;
  readonly cargo: readonly string[];
  readonly keyTerminals: readonly string[];
  readonly approxLengthKm: number;
}

export const ONCF_RAIL_FREIGHT_CORRIDORS: readonly RailFreightCorridor[] = [
  { id: "fr-phosphate-casa", name: "Khouribga → Port de Casablanca / Jorf Lasfar", cargo: ["Phosphate", "Phosphoric Acid", "Fertilizer"], keyTerminals: ["Khouribga", "Benguérir", "Casablanca", "Jorf Lasfar"], approxLengthKm: 190 },
  { id: "fr-phosphate-safi", name: "Youssoufia / Benguérir → Port de Safi", cargo: ["Phosphate", "Chemicals"], keyTerminals: ["Youssoufia", "Benguérir", "Safi"], approxLengthKm: 155 },
  { id: "fr-auto-tanger", name: "Kénitra / Tanger Free Zone → Tanger Med", cargo: ["Vehicles", "Auto Parts", "Containers"], keyTerminals: ["Kénitra", "Tanger Automotive City", "Tanger Med"], approxLengthKm: 245 },
  { id: "fr-oriental-nador", name: "Taourirt → Port de Nador / Beni Ansar", cargo: ["Cement", "Aggregates", "Steel", "Containers"], keyTerminals: ["Taourirt", "Selouane", "Nador"], approxLengthKm: 118 },
  { id: "fr-casa-marrakech", name: "Casablanca → Marrakech Logistics Line", cargo: ["Containers", "Fuel", "Retail Goods"], keyTerminals: ["Aïn Sebaâ", "Settat", "Marrakech"], approxLengthKm: 240 },
];

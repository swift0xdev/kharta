import { haversineKm, vincentyInverse, type LngLat } from "@kharta/core";
import { loadGazetteer, type GazetteerEntry } from "@kharta/data";

export interface HubNode {
  code: string;
  name: string;
  ar: string;
  coord: LngLat;
  regionCode: string;
  tier: "primary" | "regional";
}

export interface CorridorEdge {
  from: string;
  to: string;
  corridor: string;
  /** Corridor terrain factor multiplying WGS84 geodesic km (highway ~1.12, mountain ~1.35). */
  detourFactor: number;
  distanceKm: number;
  avgSpeedKmh: number;
}

export interface RouteResult {
  origin: HubNode;
  destination: HubNode;
  path: HubNode[];
  edges: CorridorEdge[];
  straightLineKm: number;
  estimatedRoadKm: number;
  estimatedMinutes: number;
  note: string;
}

export interface ShippingZoneResult {
  origin: HubNode;
  target: GazetteerEntry;
  straightLineKm: number;
  zone: 1 | 2 | 3 | 4;
  label: string;
  estimatedDays: string;
}

/** Major Moroccan logistics/urban hub codes paired to verified HCP 2024 commune codes. */
const HUB_SPECS: ReadonlyArray<{ code: string; tier: "primary" | "regional" }> = [
  { code: "01.511.01.0", tier: "primary" },   // Tanger
  { code: "01.571.01.11", tier: "regional" }, // Tétouan
  { code: "01.051.01.01", tier: "regional" }, // Al Hoceima
  { code: "02.411.01.23", tier: "primary" },  // Oujda
  { code: "02.381.01.05", tier: "regional" }, // Nador
  { code: "03.231.01.0", tier: "primary" },   // Fès
  { code: "03.061.01.01", tier: "regional" }, // Meknès
  { code: "03.561.01.11", tier: "regional" }, // Taza
  { code: "04.421.01.0", tier: "primary" },   // Rabat
  { code: "04.281.01.01", tier: "regional" }, // Kénitra
  { code: "05.091.01.01", tier: "regional" }, // Béni Mellal
  { code: "06.141.01.0", tier: "primary" },   // Casablanca
  { code: "06.181.01.03", tier: "regional" }, // El Jadida
  { code: "06.461.01.15", tier: "regional" }, // Settat
  { code: "07.351.01.0", tier: "primary" },   // Marrakech
  { code: "07.431.01.03", tier: "regional" }, // Safi
  { code: "07.211.01.05", tier: "regional" }, // Essaouira
  { code: "08.201.01.05", tier: "regional" }, // Errachidia
  { code: "08.401.01.07", tier: "regional" }, // Ouarzazate
  { code: "09.001.01.01", tier: "primary" },  // Agadir
  { code: "10.261.01.03", tier: "regional" }, // Guelmim
  { code: "10.521.01.01", tier: "regional" }, // Tan-Tan
  { code: "11.321.01.03", tier: "primary" },  // Laâyoune
  { code: "11.221.01.01", tier: "regional" }, // Es-Semara
  { code: "12.391.01.01", tier: "primary" },  // Dakhla
];

/** National corridor topology (undirected edges; distances computed from verified WGS84 centroids * detour factor). */
const CORRIDOR_LINKS: ReadonlyArray<[string, string, string, number, number]> = [
  ["01.511.01.0", "01.571.01.11", "A4/N2 Tanger-Tétouan", 1.18, 85],
  ["01.511.01.0", "04.281.01.01", "A5 Atlantic North", 1.12, 105],
  ["01.571.01.11", "01.051.01.01", "N16 Mediterranean", 1.38, 60],
  ["01.051.01.01", "02.381.01.05", "N16 Rif-Oriental", 1.28, 70],
  ["02.381.01.05", "02.411.01.23", "N2 Oriental", 1.16, 85],
  ["04.281.01.01", "04.421.01.0", "A5/A1 Kénitra-Rabat", 1.12, 105],
  ["04.421.01.0", "06.141.01.0", "A1 Rabat-Casablanca", 1.12, 105],
  ["04.421.01.0", "03.061.01.01", "A2 Rabat-Meknès", 1.12, 105],
  ["03.061.01.01", "03.231.01.0", "A2 Meknès-Fès", 1.12, 105],
  ["03.231.01.0", "03.561.01.11", "A2 Fès-Taza", 1.14, 100],
  ["03.561.01.11", "02.411.01.23", "A2 Taza-Oujda", 1.14, 100],
  ["03.561.01.11", "01.051.01.01", "R505/N2 Taza-Al Hoceima", 1.32, 65],
  ["03.061.01.01", "08.201.01.05", "N13 Midelt-Errachidia", 1.28, 72],
  ["03.231.01.0", "08.201.01.05", "N8/N13 Atlas-Errachidia", 1.3, 68],
  ["08.201.01.05", "08.401.01.07", "N10 Drâa-Tafilalet", 1.2, 78],
  ["06.141.01.0", "06.181.01.03", "A1 Casa-El Jadida", 1.12, 105],
  ["06.181.01.03", "07.431.01.03", "A1 Coastal-Safi", 1.14, 98],
  ["07.431.01.03", "07.211.01.05", "N1 Atlantic-Essaouira", 1.18, 75],
  ["07.431.01.03", "07.351.01.0", "A7/N8 Safi-Marrakech", 1.16, 85],
  ["07.211.01.05", "07.351.01.0", "N8 Essaouira-Marrakech", 1.15, 85],
  ["07.211.01.05", "09.001.01.01", "N1 Essaouira-Agadir", 1.2, 75],
  ["06.141.01.0", "06.461.01.15", "A3 Casa-Settat", 1.12, 105],
  ["06.461.01.15", "07.351.01.0", "A3 Settat-Marrakech", 1.12, 105],
  ["06.141.01.0", "05.091.01.01", "A4 Casa-Béni Mellal", 1.15, 100],
  ["05.091.01.01", "07.351.01.0", "N8 Béni Mellal-Marrakech", 1.2, 78],
  ["05.091.01.01", "08.201.01.05", "R317/N12 High Atlas", 1.38, 58],
  ["07.351.01.0", "08.401.01.07", "N9 Tizi n'Tichka", 1.4, 52],
  ["08.401.01.07", "09.001.01.01", "N10 Souss-Ouarzazate", 1.24, 72],
  ["07.351.01.0", "09.001.01.01", "A3 Marrakech-Agadir", 1.13, 100],
  ["09.001.01.01", "10.261.01.03", "N1 Souss-Guelmim", 1.16, 82],
  ["10.261.01.03", "10.521.01.01", "N1 Guelmim-Tan-Tan", 1.14, 88],
  ["10.521.01.01", "11.321.01.03", "N1 Tan-Tan-Laâyoune", 1.1, 90],
  ["11.321.01.03", "11.221.01.01", "N5 Laâyoune-Es-Semara", 1.12, 85],
  ["11.321.01.03", "12.391.01.01", "N1 Atlantic Sahara Express", 1.12, 92],
];

export class KhartaRouter {
  private readonly hubs = new Map<string, HubNode>();
  private readonly adj = new Map<string, CorridorEdge[]>();

  constructor(gazetteer: readonly GazetteerEntry[]) {
    const byCode = new Map(gazetteer.map((g) => [g.code, g]));
    for (const spec of HUB_SPECS) {
      const entry = byCode.get(spec.code);
      if (!entry || !entry.centroid) continue;
      this.hubs.set(spec.code, {
        code: entry.code,
        name: entry.fr,
        ar: entry.ar,
        coord: entry.centroid,
        regionCode: entry.parentRegion ?? entry.code.slice(0, 2),
        tier: spec.tier,
      });
      this.adj.set(spec.code, []);
    }

    for (const [aCode, bCode, corridor, detourFactor, avgSpeedKmh] of CORRIDOR_LINKS) {
      const a = this.hubs.get(aCode);
      const b = this.hubs.get(bCode);
      if (!a || !b) continue;
      const geoKm = vincentyInverse(a.coord, b.coord).distanceMeters / 1000;
      const distanceKm = Number((geoKm * detourFactor).toFixed(1));
      this.adj.get(aCode)!.push({ from: aCode, to: bCode, corridor, detourFactor, distanceKm, avgSpeedKmh });
      this.adj.get(bCode)!.push({ from: bCode, to: aCode, corridor, detourFactor, distanceKm, avgSpeedKmh });
    }
  }

  getHubs(): HubNode[] {
    return [...this.hubs.values()];
  }

  getHub(code: string): HubNode | null {
    return this.hubs.get(code) ?? null;
  }

  /** Find the nearest Morocco hub city to any WGS84 coordinate. */
  nearestHub(coord: LngLat, tier?: "primary" | "regional"): HubNode | null {
    let best: HubNode | null = null;
    let bestDist = Infinity;
    for (const h of this.hubs.values()) {
      if (tier && h.tier !== tier) continue;
      const d = haversineKm(coord, h.coord);
      if (d < bestDist) {
        bestDist = d;
        best = h;
      }
    }
    return best;
  }

  /** Shortest corridor route using A* (admissible straight-line heuristic). */
  route(fromCode: string, toCode: string, optimize: "distance" | "time" = "distance"): RouteResult | null {
    const origin = this.hubs.get(fromCode);
    const destination = this.hubs.get(toCode);
    if (!origin || !destination) return null;
    if (fromCode === toCode) {
      return {
        origin,
        destination,
        path: [origin],
        edges: [],
        straightLineKm: 0,
        estimatedRoadKm: 0,
        estimatedMinutes: 0,
        note: "Offline corridor estimate (not live navigation).",
      };
    }

    const gScore = new Map<string, number>([[fromCode, 0]]);
    const fScore = new Map<string, number>();
    const prev = new Map<string, { node: string; edge: CorridorEdge }>();
    const open = new Set<string>([fromCode]);
    const closed = new Set<string>();

    const heuristic = (code: string): number => {
      const h = this.hubs.get(code)!;
      const km = haversineKm(h.coord, destination.coord);
      return optimize === "time" ? (km / 115) * 60 : km;
    };
    fScore.set(fromCode, heuristic(fromCode));

    while (open.size > 0) {
      let current = "";
      let bestF = Infinity;
      for (const id of open) {
        const f = fScore.get(id) ?? Infinity;
        if (f < bestF) {
          bestF = f;
          current = id;
        }
      }
      if (current === toCode) break;
      open.delete(current);
      closed.add(current);

      const curG = gScore.get(current) ?? Infinity;
      for (const edge of this.adj.get(current) ?? []) {
        if (closed.has(edge.to)) continue;
        const stepCost = optimize === "time" ? (edge.distanceKm / edge.avgSpeedKmh) * 60 : edge.distanceKm;
        const tentative = curG + stepCost;
        if (tentative < (gScore.get(edge.to) ?? Infinity)) {
          prev.set(edge.to, { node: current, edge });
          gScore.set(edge.to, tentative);
          fScore.set(edge.to, tentative + heuristic(edge.to));
          open.add(edge.to);
        }
      }
    }

    if (!prev.has(toCode)) return null;
    const path: HubNode[] = [];
    const edges: CorridorEdge[] = [];
    let cursor = toCode;
    while (cursor !== fromCode) {
      path.push(this.hubs.get(cursor)!);
      const step = prev.get(cursor)!;
      edges.push(step.edge);
      cursor = step.node;
    }
    path.push(origin);
    path.reverse();
    edges.reverse();

    const estimatedRoadKm = Number(edges.reduce((s, e) => s + e.distanceKm, 0).toFixed(1));
    const estimatedMinutes = Math.round(
      edges.reduce((s, e) => s + (e.distanceKm / e.avgSpeedKmh) * 60, 0)
    );
    const straightLineKm = Number(
      (vincentyInverse(origin.coord, destination.coord).distanceMeters / 1000).toFixed(1)
    );

    return {
      origin,
      destination,
      path,
      edges,
      straightLineKm,
      estimatedRoadKm,
      estimatedMinutes,
      note: "Offline corridor estimate derived from verified WGS84 centroids and terrain detour factors.",
    };
  }

  /** Symmetric N×N WGS84 geodesic distance matrix (km) for a list of hub codes. */
  distanceMatrix(codes?: readonly string[]): { codes: string[]; km: number[][] } {
    const list = codes ? codes.filter((c) => this.hubs.has(c)) : [...this.hubs.keys()];
    const km: number[][] = list.map(() => new Array<number>(list.length).fill(0));
    for (let i = 0; i < list.length; i++) {
      const a = this.hubs.get(list[i]!)!;
      for (let j = i + 1; j < list.length; j++) {
        const b = this.hubs.get(list[j]!)!;
        const d = Number((vincentyInverse(a.coord, b.coord).distanceMeters / 1000).toFixed(1));
        km[i]![j] = d;
        km[j]![i] = d;
      }
    }
    return { codes: list, km };
  }

  /** Classify any Moroccan gazetteer entry into a logistics/COD zone relative to an origin hub. */
  estimateShippingZone(originCode: string, target: GazetteerEntry): ShippingZoneResult | null {
    const origin = this.hubs.get(originCode);
    if (!origin || !target.centroid) return null;
    const d = Number(haversineKm(origin.coord, target.centroid).toFixed(1));
    if (d <= 45) {
      return { origin, target, straightLineKm: d, zone: 1, label: "Metro / Same-Day", estimatedDays: "0–1 day" };
    }
    if (d <= 260) {
      return { origin, target, straightLineKm: d, zone: 2, label: "Main Corridor", estimatedDays: "1–2 days" };
    }
    if (d <= 600) {
      return { origin, target, straightLineKm: d, zone: 3, label: "Extended Regional", estimatedDays: "2–3 days" };
    }
    return { origin, target, straightLineKm: d, zone: 4, label: "Southern / Remote Express", estimatedDays: "3–5 days" };
  }
}

let cachedRouter: KhartaRouter | null = null;
export async function createDefaultRouter(): Promise<KhartaRouter> {
  if (cachedRouter) return cachedRouter;
  const gaz = await loadGazetteer();
  cachedRouter = new KhartaRouter(gaz);
  return cachedRouter;
}

/**
 * Population-weighted P-Median Warehouse / Fulfillment Hub Optimizer for Morocco.
 * Uses verified regional capital coordinates & official RGPH 2024 populations.
 */

export interface DemandNode {
  readonly id: string;
  readonly name: string;
  readonly regionCode: string;
  readonly lon: number;
  readonly lat: number;
  readonly weight: number; // e.g., population2024 or monthly COD orders
}

export const MOROCCO_DEMAND_HUBS: readonly DemandNode[] = [
  { id: "casa", name: "Casablanca", regionCode: "06", lon: -7.5898, lat: 33.5731, weight: 7_688_967 },
  { id: "rabat", name: "Rabat-Salé", regionCode: "04", lon: -6.8498, lat: 34.0209, weight: 5_132_639 },
  { id: "marrakech", name: "Marrakech", regionCode: "07", lon: -7.9811, lat: 31.6295, weight: 4_892_393 },
  { id: "fes", name: "Fès-Meknès", regionCode: "03", lon: -4.9998, lat: 34.0331, weight: 4_467_911 },
  { id: "tanger", name: "Tanger-Tétouan", regionCode: "01", lon: -5.8327, lat: 35.7595, weight: 4_030_222 },
  { id: "agadir", name: "Agadir (Souss-Massa)", regionCode: "09", lon: -9.5981, lat: 30.4278, weight: 3_020_431 },
  { id: "benimellal", name: "Béni Mellal", regionCode: "05", lon: -6.3498, lat: 32.3373, weight: 2_525_801 },
  { id: "oujda", name: "Oujda (Oriental)", regionCode: "02", lon: -1.9086, lat: 34.6814, weight: 2_294_665 },
  { id: "errachidia", name: "Errachidia (Drâa-Tafilalet)", regionCode: "08", lon: -4.4266, lat: 31.9314, weight: 1_655_623 },
  { id: "laayoune", name: "Laâyoune", regionCode: "11", lon: -13.2033, lat: 27.1536, weight: 451_028 },
  { id: "guelmim", name: "Guelmim", regionCode: "10", lon: -10.0574, lat: 28.987, weight: 448_685 },
  { id: "dakhla", name: "Dakhla", regionCode: "12", lon: -15.9399, lat: 23.7152, weight: 219_965 },
];

export function haversineKm(a: { lon: number; lat: number }, b: { lon: number; lat: number }): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export interface HubOptimizationResult {
  readonly k: number;
  readonly selectedHubs: readonly DemandNode[];
  readonly assignments: ReadonlyArray<{
    readonly demand: DemandNode;
    readonly assignedHub: DemandNode;
    readonly distanceKm: number;
  }>;
  readonly weightedAvgDistanceKm: number;
  readonly maxDistanceKm: number;
  readonly coverage150KmPct: number;
  readonly coverage300KmPct: number;
  readonly totalWeight: number;
}

function evaluateHubs(
  demands: readonly DemandNode[],
  candidates: readonly DemandNode[],
  hubIndices: readonly number[]
): HubOptimizationResult {
  const hubs = hubIndices.map((idx) => candidates[idx]!);
  let totalW = 0;
  let weightedSum = 0;
  let maxDist = 0;
  let w150 = 0;
  let w300 = 0;

  const assignments = demands.map((d) => {
    let bestHub = hubs[0]!;
    let bestD = haversineKm(d, bestHub);
    for (let i = 1; i < hubs.length; i++) {
      const h = hubs[i]!;
      const dist = haversineKm(d, h);
      if (dist < bestD) {
        bestD = dist;
        bestHub = h;
      }
    }
    const w = Math.max(0, d.weight);
    totalW += w;
    weightedSum += w * bestD;
    if (bestD > maxDist) maxDist = bestD;
    if (bestD <= 150) w150 += w;
    if (bestD <= 300) w300 += w;
    return { demand: d, assignedHub: bestHub, distanceKm: Number(bestD.toFixed(1)) };
  });

  const denom = totalW || 1;
  return {
    k: hubs.length,
    selectedHubs: hubs,
    assignments,
    weightedAvgDistanceKm: Number((weightedSum / denom).toFixed(1)),
    maxDistanceKm: Number(maxDist.toFixed(1)),
    coverage150KmPct: Number(((w150 / denom) * 100).toFixed(1)),
    coverage300KmPct: Number(((w300 / denom) * 100).toFixed(1)),
    totalWeight: totalW,
  };
}

/**
 * Deterministic Greedy + Teitz-Bart 1-swap P-Median facility location optimizer.
 */
export function optimizeWarehouseHubs(
  k: number,
  demands: readonly DemandNode[] = MOROCCO_DEMAND_HUBS,
  candidates: readonly DemandNode[] = demands
): HubOptimizationResult {
  if (demands.length === 0 || candidates.length === 0) {
    throw new Error("optimizeWarehouseHubs requires non-empty demands and candidates.");
  }
  const safeK = Number.isFinite(k) ? k : 1;
  const count = Math.max(1, Math.min(candidates.length, Math.floor(safeK)));

  // Step 1: Greedy constructive initialization
  const chosen: number[] = [];
  while (chosen.length < count) {
    let bestIdx = -1;
    let bestAvg = Infinity;
    for (let i = 0; i < candidates.length; i++) {
      if (chosen.includes(i)) continue;
      const res = evaluateHubs(demands, candidates, [...chosen, i]);
      if (res.weightedAvgDistanceKm < bestAvg) {
        bestAvg = res.weightedAvgDistanceKm;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) break;
    chosen.push(bestIdx);
  }

  // Step 2: Teitz-Bart 1-swap local improvement until convergence
  let best = evaluateHubs(demands, candidates, chosen);
  let improved = true;
  let guard = 0;
  while (improved && guard < 25) {
    improved = false;
    guard++;
    for (let pos = 0; pos < chosen.length; pos++) {
      for (let cand = 0; cand < candidates.length; cand++) {
        if (chosen.includes(cand)) continue;
        const trial = [...chosen];
        trial[pos] = cand;
        const res = evaluateHubs(demands, candidates, trial);
        if (res.weightedAvgDistanceKm + 1e-6 < best.weightedAvgDistanceKm) {
          chosen[pos] = cand;
          best = res;
          improved = true;
        }
      }
    }
  }

  return best;
}

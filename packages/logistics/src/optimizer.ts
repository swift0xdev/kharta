/**
 * Multi-stop delivery route optimizer (Nearest-Neighbor + 2-opt TSP),
 * greedy courier load balancing, and Moroccan road corridor ETA estimator.
 */

import { haversineDistanceKm } from "./carriers.js";

export interface DeliveryStop {
  readonly id: string;
  readonly label: string;
  readonly lon: number;
  readonly lat: number;
  readonly serviceMin?: number;
  readonly loadKg?: number;
}

export interface OptimizedRoute {
  readonly stops: readonly DeliveryStop[];
  readonly totalDistanceKm: number;
  readonly naiveDistanceKm: number;
  readonly savedKm: number;
  readonly savedPct: number;
  readonly estimatedDriveMinutes: number;
  readonly estimatedTotalMinutes: number;
  readonly legs: readonly {
    readonly fromId: string;
    readonly toId: string;
    readonly distanceKm: number;
    readonly driveMinutes: number;
    readonly cumulativeMinutes: number;
  }[];
}

function routeLengthKm(ordered: readonly DeliveryStop[], closedLoop: boolean): number {
  let total = 0;
  for (let i = 0; i < ordered.length - 1; i++) {
    total += haversineDistanceKm(ordered[i]!.lon, ordered[i]!.lat, ordered[i + 1]!.lon, ordered[i + 1]!.lat);
  }
  if (closedLoop && ordered.length > 2) {
    const last = ordered[ordered.length - 1]!;
    const first = ordered[0]!;
    total += haversineDistanceKm(last.lon, last.lat, first.lon, first.lat);
  }
  return total;
}

function roadFactor(km: number): number {
  // Approximate real Moroccan road-to-straight-line multiplier (urban tighter, mountain/rural higher).
  return km < 20 ? 1.28 : km < 120 ? 1.22 : 1.18;
}

function averageSpeedKmh(km: number): number {
  if (km < 15) return 28;
  if (km < 60) return 55;
  return 88; // Autoroute ADM / main N-route blend
}

/**
 * Solve multi-stop delivery ordering using Nearest-Neighbor initialization followed by 2-opt local search.
 * First stop is anchored as the depot/origin.
 */
export function optimizeDeliveryRoute(
  stops: readonly DeliveryStop[],
  options: { readonly returnToOrigin?: boolean; readonly maxIterations?: number } = {}
): OptimizedRoute {
  if (stops.length <= 1) {
    return {
      stops: [...stops],
      totalDistanceKm: 0,
      naiveDistanceKm: 0,
      savedKm: 0,
      savedPct: 0,
      estimatedDriveMinutes: 0,
      estimatedTotalMinutes: stops[0]?.serviceMin ?? 0,
      legs: [],
    };
  }
  const closed = options.returnToOrigin ?? false;
  const maxIter = options.maxIterations ?? 200;
  const naiveStraight = routeLengthKm(stops, closed);

  // Nearest-neighbor seed anchored at index 0
  const unvisited = stops.slice(1);
  const path: DeliveryStop[] = [stops[0]!];
  while (unvisited.length > 0) {
    const cur = path[path.length - 1]!;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < unvisited.length; i++) {
      const d = haversineDistanceKm(cur.lon, cur.lat, unvisited[i]!.lon, unvisited[i]!.lat);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    path.push(unvisited.splice(bestIdx, 1)[0]!);
  }

  // 2-opt refinement keeping depot at index 0
  let improved = true;
  let iter = 0;
  while (improved && iter < maxIter) {
    improved = false;
    iter++;
    for (let i = 1; i < path.length - 1; i++) {
      for (let k = i + 1; k < path.length; k++) {
        const before = path[i - 1]!;
        const a = path[i]!;
        const b = path[k]!;
        const after = k + 1 < path.length ? path[k + 1]! : closed ? path[0]! : null;

        const oldCost =
          haversineDistanceKm(before.lon, before.lat, a.lon, a.lat) +
          (after ? haversineDistanceKm(b.lon, b.lat, after.lon, after.lat) : 0);
        const newCost =
          haversineDistanceKm(before.lon, before.lat, b.lon, b.lat) +
          (after ? haversineDistanceKm(a.lon, a.lat, after.lon, after.lat) : 0);

        if (newCost + 1e-6 < oldCost) {
          const reversed = path.slice(i, k + 1).reverse();
          path.splice(i, k - i + 1, ...reversed);
          improved = true;
        }
      }
    }
  }

  const bestStraight = routeLengthKm(path, closed);
  const naiveRoad = naiveStraight * 1.22;
  const legs: OptimizedRoute["legs"][number][] = [];
  let driveMin = 0;
  let serviceMin = path[0]?.serviceMin ?? 0;
  let roadTotal = 0;

  const limit = closed ? path.length : path.length - 1;
  for (let i = 0; i < limit; i++) {
    const from = path[i]!;
    const to = path[(i + 1) % path.length]!;
    const straight = haversineDistanceKm(from.lon, from.lat, to.lon, to.lat);
    const roadKm = straight * roadFactor(straight);
    const legMin = (roadKm / averageSpeedKmh(roadKm)) * 60;
    roadTotal += roadKm;
    driveMin += legMin;
    if (i + 1 < path.length) serviceMin += to.serviceMin ?? 0;
    legs.push({
      fromId: from.id,
      toId: to.id,
      distanceKm: Number(roadKm.toFixed(1)),
      driveMinutes: Math.round(legMin),
      cumulativeMinutes: Math.round(driveMin + serviceMin),
    });
  }

  const savedStraight = Math.max(0, naiveStraight - bestStraight);
  const savedKm = Number((savedStraight * 1.22).toFixed(1));
  const savedPct = naiveRoad > 0 ? Number(((savedStraight / naiveStraight) * 100).toFixed(1)) : 0;

  return {
    stops: path,
    totalDistanceKm: Number(roadTotal.toFixed(1)),
    naiveDistanceKm: Number(naiveRoad.toFixed(1)),
    savedKm,
    savedPct,
    estimatedDriveMinutes: Math.round(driveMin),
    estimatedTotalMinutes: Math.round(driveMin + serviceMin),
    legs,
  };
}

export interface CourierCluster {
  readonly courierIndex: number;
  readonly stopIds: readonly string[];
  readonly totalLoadKg: number;
  readonly route: OptimizedRoute;
}

/** Partition stops across K couriers via radial sweep + angular/load balancing, then optimize each loop. */
export function assignStopsToCouriers(
  depot: DeliveryStop,
  stops: readonly DeliveryStop[],
  courierCount: number
): CourierCluster[] {
  const k = Math.max(1, Math.min(Math.floor(courierCount), Math.max(1, stops.length)));
  if (stops.length === 0) return [];

  const withAngles = stops
    .map((s) => ({ stop: s, angle: Math.atan2(s.lat - depot.lat, s.lon - depot.lon) }))
    .sort((a, b) => a.angle - b.angle);

  const buckets: DeliveryStop[][] = Array.from({ length: k }, () => []);
  const perBucket = Math.ceil(withAngles.length / k);
  withAngles.forEach((item, idx) => {
    const bIdx = Math.min(k - 1, Math.floor(idx / perBucket));
    buckets[bIdx]!.push(item.stop);
  });

  return buckets
    .filter((b) => b.length > 0)
    .map((bucket, idx) => {
      const totalLoadKg = Number(bucket.reduce((acc, s) => acc + (s.loadKg ?? 0), 0).toFixed(2));
      const route = optimizeDeliveryRoute([depot, ...bucket], { returnToOrigin: true });
      return {
        courierIndex: idx + 1,
        stopIds: bucket.map((s) => s.id),
        totalLoadKg,
        route,
      };
    });
}

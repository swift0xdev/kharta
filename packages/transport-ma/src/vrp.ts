/**
 * Multi-Depot Capacitated Vehicle Routing Problem (MD-CVRP) Dispatcher for Moroccan COD Parcels.
 * Assigns stops to nearest depot, packs stops into vehicle routes respecting capacity & max duration,
 * optimizes stop sequence via Nearest-Neighbor + 2-opt improvement, and flags time-window conflicts.
 */

export interface DepotNode {
  readonly id: string;
  readonly name: string;
  readonly lon: number;
  readonly lat: number;
  readonly vehicleCount: number;
  readonly vehicleCapacityParcels: number;
  readonly vehicleMaxShiftMin?: number; // default 480 (8h)
}

export interface DeliveryStop {
  readonly id: string;
  readonly label: string;
  readonly lon: number;
  readonly lat: number;
  readonly parcels: number;
  readonly serviceMin?: number; // default 8 min
  readonly windowStartMin?: number; // minutes from 00:00, e.g. 540 = 09:00
  readonly windowEndMin?: number; // e.g. 1080 = 18:00
}

export interface PlannedStop {
  readonly stop: DeliveryStop;
  readonly legDistanceKm: number;
  readonly etaMin: number;
  readonly lateWarning: boolean;
}

export interface VehicleRoute {
  readonly depotId: string;
  readonly vehicleIndex: number;
  readonly stops: readonly PlannedStop[];
  readonly totalParcels: number;
  readonly utilizationPct: number;
  readonly totalDistanceKm: number;
  readonly estimatedDurationMin: number;
  readonly lateStops: number;
  readonly returnDistanceKm: number;
}

export interface VrpDispatchPlan {
  readonly routes: readonly VehicleRoute[];
  readonly unassignedStops: readonly DeliveryStop[];
  readonly totalDistanceKm: number;
  readonly totalParcelsAssigned: number;
  readonly lateWarningsCount: number;
  readonly depotLoads: Readonly<Record<string, number>>;
}

function haversineKm(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

function routeLengthKm(depot: DepotNode, seq: readonly DeliveryStop[]): number {
  if (seq.length === 0) return 0;
  let total = haversineKm(depot.lon, depot.lat, seq[0]!.lon, seq[0]!.lat);
  for (let i = 1; i < seq.length; i++) {
    total += haversineKm(seq[i - 1]!.lon, seq[i - 1]!.lat, seq[i]!.lon, seq[i]!.lat);
  }
  const last = seq[seq.length - 1]!;
  total += haversineKm(last.lon, last.lat, depot.lon, depot.lat);
  return total;
}

/**
 * Simple 2-opt tour improvement over a single vehicle's assigned stops.
 */
function improveTwoOpt(depot: DepotNode, initial: readonly DeliveryStop[]): DeliveryStop[] {
  const route = [...initial];
  if (route.length < 3) return route;
  let improved = true;
  let passes = 0;
  while (improved && passes < 12) {
    improved = false;
    passes++;
    let bestLen = routeLengthKm(depot, route);
    for (let i = 0; i < route.length - 1; i++) {
      for (let j = i + 1; j < route.length; j++) {
        const candidate = [
          ...route.slice(0, i),
          ...route.slice(i, j + 1).reverse(),
          ...route.slice(j + 1),
        ];
        const len = routeLengthKm(depot, candidate);
        if (len + 0.01 < bestLen) {
          route.splice(0, route.length, ...candidate);
          bestLen = len;
          improved = true;
        }
      }
    }
  }
  return route;
}

/**
 * Solve multi-depot capacitated VRP for Moroccan parcel dispatch.
 */
export function solveMultiDepotVrp(options: {
  readonly depots: readonly DepotNode[];
  readonly stops: readonly DeliveryStop[];
  readonly avgSpeedKmh?: number; // default 36 km/h urban/peri-urban
  readonly startTimeMin?: number; // default 510 (08:30)
  readonly roadCircuityFactor?: number; // default 1.28 vs great-circle
}): VrpDispatchPlan {
  const speed = Math.max(10, options.avgSpeedKmh ?? 36);
  const startTime = options.startTimeMin ?? 510;
  const circuity = Math.max(1, options.roadCircuityFactor ?? 1.28);

  if (options.depots.length === 0) {
    return {
      routes: [],
      unassignedStops: [...options.stops],
      totalDistanceKm: 0,
      totalParcelsAssigned: 0,
      lateWarningsCount: 0,
      depotLoads: {},
    };
  }

  // Group stops by nearest depot
  const grouped = new Map<string, DeliveryStop[]>();
  for (const d of options.depots) grouped.set(d.id, []);
  for (const stop of options.stops) {
    let bestDepot = options.depots[0]!;
    let bestDist = Infinity;
    for (const d of options.depots) {
      const dist = haversineKm(d.lon, d.lat, stop.lon, stop.lat);
      if (dist < bestDist) {
        bestDist = dist;
        bestDepot = d;
      }
    }
    grouped.get(bestDepot.id)!.push(stop);
  }

  const routes: VehicleRoute[] = [];
  const unassigned: DeliveryStop[] = [];
  const depotLoads: Record<string, number> = {};
  let totalDist = 0;
  let totalAssigned = 0;
  let lateTotal = 0;

  for (const depot of options.depots) {
    const remaining = [...(grouped.get(depot.id) ?? [])];
    const maxShift = depot.vehicleMaxShiftMin ?? 480;
    let loadSum = 0;

    for (let v = 0; v < depot.vehicleCount && remaining.length > 0; v++) {
      const picked: DeliveryStop[] = [];
      let usedCap = 0;
      let curLon = depot.lon;
      let curLat = depot.lat;
      let estShift = 0;

      while (remaining.length > 0) {
        let bestIdx = -1;
        let bestScore = Infinity;
        for (let i = 0; i < remaining.length; i++) {
          const s = remaining[i]!;
          if (usedCap + s.parcels > depot.vehicleCapacityParcels) continue;
          const dist = haversineKm(curLon, curLat, s.lon, s.lat) * circuity;
          const extraTime = (dist / speed) * 60 + (s.serviceMin ?? 8);
          if (estShift + extraTime > maxShift && picked.length > 0) continue;
          if (dist < bestScore) {
            bestScore = dist;
            bestIdx = i;
          }
        }
        if (bestIdx === -1) break;
        const chosen = remaining.splice(bestIdx, 1)[0]!;
        picked.push(chosen);
        usedCap += chosen.parcels;
        estShift += (bestScore / speed) * 60 + (chosen.serviceMin ?? 8);
        curLon = chosen.lon;
        curLat = chosen.lat;
      }

      if (picked.length === 0) continue;
      const ordered = improveTwoOpt(depot, picked);

      let clock = startTime;
      let prevLon = depot.lon;
      let prevLat = depot.lat;
      let routeDist = 0;
      let lateCount = 0;
      const planned: PlannedStop[] = [];

      for (const s of ordered) {
        const legKm = haversineKm(prevLon, prevLat, s.lon, s.lat) * circuity;
        clock += (legKm / speed) * 60;
        if (s.windowStartMin !== undefined && clock < s.windowStartMin) {
          clock = s.windowStartMin;
        }
        const late = s.windowEndMin !== undefined && clock > s.windowEndMin;
        if (late) lateCount++;
        planned.push({
          stop: s,
          legDistanceKm: Math.round(legKm * 100) / 100,
          etaMin: Math.round(clock),
          lateWarning: late,
        });
        clock += s.serviceMin ?? 8;
        routeDist += legKm;
        prevLon = s.lon;
        prevLat = s.lat;
      }

      const backKm = haversineKm(prevLon, prevLat, depot.lon, depot.lat) * circuity;
      routeDist += backKm;
      clock += (backKm / speed) * 60;

      routes.push({
        depotId: depot.id,
        vehicleIndex: v + 1,
        stops: planned,
        totalParcels: usedCap,
        utilizationPct: Math.round((usedCap / Math.max(1, depot.vehicleCapacityParcels)) * 1000) / 10,
        totalDistanceKm: Math.round(routeDist * 100) / 100,
        estimatedDurationMin: Math.round(clock - startTime),
        lateStops: lateCount,
        returnDistanceKm: Math.round(backKm * 100) / 100,
      });

      totalDist += routeDist;
      totalAssigned += usedCap;
      loadSum += usedCap;
      lateTotal += lateCount;
    }

    depotLoads[depot.id] = loadSum;
    unassigned.push(...remaining);
  }

  return {
    routes,
    unassignedStops: unassigned,
    totalDistanceKm: Math.round(totalDist * 100) / 100,
    totalParcelsAssigned: totalAssigned,
    lateWarningsCount: lateTotal,
    depotLoads,
  };
}

/**
 * Convert a VRP dispatch plan into a GeoJSON FeatureCollection for map display.
 */
export function vrpPlanToGeoJson(plan: VrpDispatchPlan, depots: readonly DepotNode[]): {
  readonly type: "FeatureCollection";
  readonly features: readonly Record<string, unknown>[];
} {
  const depotMap = new Map(depots.map((d) => [d.id, d]));
  const features: Record<string, unknown>[] = [];
  for (const r of plan.routes) {
    const depot = depotMap.get(r.depotId);
    if (!depot) continue;
    const coords: [number, number][] = [[depot.lon, depot.lat]];
    for (const ps of r.stops) coords.push([ps.stop.lon, ps.stop.lat]);
    coords.push([depot.lon, depot.lat]);
    features.push({
      type: "Feature",
      properties: {
        depotId: r.depotId,
        vehicleIndex: r.vehicleIndex,
        totalParcels: r.totalParcels,
        totalDistanceKm: r.totalDistanceKm,
        lateStops: r.lateStops,
      },
      geometry: { type: "LineString", coordinates: coords },
    });
  }
  return { type: "FeatureCollection", features };
}

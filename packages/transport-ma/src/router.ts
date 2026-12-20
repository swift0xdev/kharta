import { MOROCCO_TRANSPORT_EDGES, MOROCCO_TRANSPORT_NODES } from "./network.js";
import type {
  MultiModalRoute,
  RoadTripCostEstimate,
  RouteLeg,
  RouteObjective,
  TransportEdge,
  TransportMode,
  TransportNode,
  VehicleClass,
} from "./types.js";

const NODE_MAP = new Map<string, TransportNode>(MOROCCO_TRANSPORT_NODES.map((n) => [n.id, n]));

function normKey(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function resolveTransportNode(query: string): TransportNode | null {
  const q = normKey(query);
  if (!q) return null;
  const direct = NODE_MAP.get(q);
  if (direct) return direct;
  for (const n of MOROCCO_TRANSPORT_NODES) {
    if (normKey(n.name) === q || n.nameAr === query.trim() || (n.airportIata && n.airportIata.toLowerCase() === q) || (n.portCode && n.portCode.toLowerCase() === q)) {
      return n;
    }
    if (n.aliases.some((a) => normKey(a) === q)) return n;
  }
  for (const n of MOROCCO_TRANSPORT_NODES) {
    if (normKey(n.name).includes(q) || n.aliases.some((a) => normKey(a).includes(q))) return n;
  }
  return null;
}

interface DirectedEdge {
  readonly from: string;
  readonly to: string;
  readonly edge: TransportEdge;
}

function buildAdjacency(allowedModes?: readonly TransportMode[]): Map<string, DirectedEdge[]> {
  const allow = allowedModes && allowedModes.length > 0 ? new Set(allowedModes) : null;
  const adj = new Map<string, DirectedEdge[]>();
  const push = (from: string, to: string, edge: TransportEdge) => {
    const list = adj.get(from) ?? [];
    list.push({ from, to, edge });
    adj.set(from, list);
  };
  for (const e of MOROCCO_TRANSPORT_EDGES) {
    if (allow && !allow.has(e.mode)) continue;
    push(e.from, e.to, e);
    if (e.bidirectional !== false) {
      push(e.to, e.from, e);
    }
  }
  return adj;
}

function edgeWeight(
  edge: TransportEdge,
  objective: RouteObjective,
  vehicleClass: VehicleClass,
  prevMode: TransportMode | null
): number {
  const transferPenalty = prevMode && prevMode !== edge.mode ? 15 : 0;
  const cost = edge.tollMad ? edge.tollMad[vehicleClass - 1]! : edge.costMad;
  const co2Kg = (edge.distanceKm * edge.co2PerKmG) / 1000;
  switch (objective) {
    case "fastest":
      return edge.durationMin + transferPenalty;
    case "cheapest":
      return cost + transferPenalty * 0.2;
    case "lowest_co2":
      return co2Kg + transferPenalty * 0.05;
    case "shortest":
      return edge.distanceKm + transferPenalty * 0.1;
  }
}

/**
 * Multi-objective Dijkstra routing across Morocco's LGV, rail, highway, road, coach, air, and ferry graph.
 */
export function findMultiModalRoute(
  originQuery: string,
  destinationQuery: string,
  options: {
    readonly objective?: RouteObjective;
    readonly allowedModes?: readonly TransportMode[];
    readonly vehicleClass?: VehicleClass;
  } = {}
): MultiModalRoute | null {
  const origin = resolveTransportNode(originQuery);
  const destination = resolveTransportNode(destinationQuery);
  if (!origin || !destination) return null;

  const objective = options.objective ?? "fastest";
  const vehicleClass = options.vehicleClass ?? 1;
  if (origin.id === destination.id) {
    return {
      origin,
      destination,
      objective,
      legs: [],
      totalDistanceKm: 0,
      totalDurationMin: 0,
      totalCostMad: 0,
      totalCo2Kg: 0,
      transfers: 0,
      modesUsed: [],
    };
  }

  const adj = buildAdjacency(options.allowedModes);
  const dist = new Map<string, number>();
  const prev = new Map<string, { node: string; edge: TransportEdge; mode: TransportMode }>();
  const stateKey = (id: string, m: TransportMode | null) => `${id}|${m ?? ""}`;

  // Simple priority queue (graph has ~37 nodes so linear min-pop is sub-0.1ms)
  const queue: Array<{ key: string; nodeId: string; mode: TransportMode | null; cost: number }> = [
    { key: stateKey(origin.id, null), nodeId: origin.id, mode: null, cost: 0 },
  ];
  dist.set(stateKey(origin.id, null), 0);

  let bestGoalKey: string | null = null;
  let bestGoalCost = Infinity;

  while (queue.length > 0) {
    let minIdx = 0;
    for (let i = 1; i < queue.length; i++) {
      if (queue[i]!.cost < queue[minIdx]!.cost) minIdx = i;
    }
    const cur = queue.splice(minIdx, 1)[0]!;
    if (cur.cost > (dist.get(cur.key) ?? Infinity)) continue;
    if (cur.nodeId === destination.id) {
      if (cur.cost < bestGoalCost) {
        bestGoalCost = cur.cost;
        bestGoalKey = cur.key;
      }
      break;
    }

    for (const step of adj.get(cur.nodeId) ?? []) {
      const nextKey = stateKey(step.to, step.edge.mode);
      const nextCost = cur.cost + edgeWeight(step.edge, objective, vehicleClass, cur.mode);
      if (nextCost < (dist.get(nextKey) ?? Infinity)) {
        dist.set(nextKey, nextCost);
        prev.set(nextKey, { node: cur.key, edge: step.edge, mode: step.edge.mode });
        queue.push({ key: nextKey, nodeId: step.to, mode: step.edge.mode, cost: nextCost });
      }
    }
  }

  if (!bestGoalKey) return null;

  const edgesRev: Array<{ fromId: string; toId: string; edge: TransportEdge }> = [];
  let cursor = bestGoalKey;
  while (prev.has(cursor)) {
    const p = prev.get(cursor)!;
    const curId = cursor.split("|")[0]!;
    const prevId = p.node.split("|")[0]!;
    edgesRev.push({ fromId: prevId, toId: curId, edge: p.edge });
    cursor = p.node;
  }
  edgesRev.reverse();

  const legs: RouteLeg[] = edgesRev.map(({ fromId, toId, edge }) => {
    const costMad = edge.tollMad ? edge.tollMad[vehicleClass - 1]! : edge.costMad;
    return {
      from: NODE_MAP.get(fromId)!,
      to: NODE_MAP.get(toId)!,
      mode: edge.mode,
      corridor: edge.corridor,
      operator: edge.operator,
      distanceKm: edge.distanceKm,
      durationMin: edge.durationMin,
      costMad,
      co2Kg: Number(((edge.distanceKm * edge.co2PerKmG) / 1000).toFixed(2)),
    };
  });

  const modesUsed = [...new Set(legs.map((l) => l.mode))];
  let transfers = 0;
  for (let i = 1; i < legs.length; i++) {
    if (legs[i]!.mode !== legs[i - 1]!.mode) transfers++;
  }

  return {
    origin,
    destination,
    objective,
    legs,
    totalDistanceKm: Number(legs.reduce((s, l) => s + l.distanceKm, 0).toFixed(1)),
    totalDurationMin: Math.round(legs.reduce((s, l) => s + l.durationMin, 0)),
    totalCostMad: Number(legs.reduce((s, l) => s + l.costMad, 0).toFixed(2)),
    totalCo2Kg: Number(legs.reduce((s, l) => s + l.co2Kg, 0).toFixed(2)),
    transfers,
    modesUsed,
  };
}

/** Compare fastest public transit (LGV/rail/coach/air) vs driving (highway/road). */
export function compareMobilityOptions(origin: string, destination: string): {
  readonly drive: MultiModalRoute | null;
  readonly transit: MultiModalRoute | null;
  readonly fastest: MultiModalRoute | null;
  readonly greenest: MultiModalRoute | null;
} {
  return {
    drive: findMultiModalRoute(origin, destination, { objective: "fastest", allowedModes: ["highway", "road"] }),
    transit: findMultiModalRoute(origin, destination, { objective: "fastest", allowedModes: ["lgv", "rail", "coach", "ferry"] }),
    fastest: findMultiModalRoute(origin, destination, { objective: "fastest" }),
    greenest: findMultiModalRoute(origin, destination, { objective: "lowest_co2" }),
  };
}

/** Estimate total driving cost (ADM toll + fuel + passengers split) between two cities. */
export function estimateRoadTripCost(
  origin: string,
  destination: string,
  options: {
    readonly vehicleClass?: VehicleClass;
    readonly consumptionLPer100Km?: number;
    readonly fuelPriceMadPerLiter?: number;
    readonly passengers?: number;
  } = {}
): RoadTripCostEstimate | null {
  const route = findMultiModalRoute(origin, destination, {
    objective: "fastest",
    allowedModes: ["highway", "road"],
    vehicleClass: options.vehicleClass ?? 1,
  });
  if (!route) return null;
  const cons = Math.max(2, options.consumptionLPer100Km ?? 6.2);
  const price = Math.max(5, options.fuelPriceMadPerLiter ?? 12.5);
  const passengers = Math.max(1, Math.floor(options.passengers ?? 1));
  const fuelLiters = (route.totalDistanceKm * cons) / 100;
  const fuelCost = fuelLiters * price;
  const total = fuelCost + route.totalCostMad;
  return {
    distanceKm: route.totalDistanceKm,
    tollMad: route.totalCostMad,
    fuelLiters: Number(fuelLiters.toFixed(1)),
    fuelCostMad: Number(fuelCost.toFixed(2)),
    totalMad: Number(total.toFixed(2)),
    costPerPassengerMad: Number((total / passengers).toFixed(2)),
    estimatedCo2Kg: route.totalCo2Kg,
  };
}

/** Compute every hub reachable within `maxMinutes` from an origin using Dijkstra. */
export function computeReachableHubs(
  originQuery: string,
  maxMinutes: number,
  allowedModes?: readonly TransportMode[]
): Array<{ readonly node: TransportNode; readonly minutes: number; readonly distanceKm: number }> {
  const origin = resolveTransportNode(originQuery);
  if (!origin) return [];
  const adj = buildAdjacency(allowedModes);
  const bestTime = new Map<string, number>([[origin.id, 0]]);
  const bestDist = new Map<string, number>([[origin.id, 0]]);
  const queue: Array<{ id: string; t: number }> = [{ id: origin.id, t: 0 }];

  while (queue.length > 0) {
    queue.sort((a, b) => a.t - b.t);
    const cur = queue.shift()!;
    if (cur.t > (bestTime.get(cur.id) ?? Infinity)) continue;
    for (const step of adj.get(cur.id) ?? []) {
      const nt = cur.t + step.edge.durationMin;
      if (nt <= maxMinutes && nt < (bestTime.get(step.to) ?? Infinity)) {
        bestTime.set(step.to, nt);
        bestDist.set(step.to, (bestDist.get(cur.id) ?? 0) + step.edge.distanceKm);
        queue.push({ id: step.to, t: nt });
      }
    }
  }

  return [...bestTime.entries()]
    .map(([id, minutes]) => ({
      node: NODE_MAP.get(id)!,
      minutes: Math.round(minutes),
      distanceKm: Number((bestDist.get(id) ?? 0).toFixed(1)),
    }))
    .sort((a, b) => a.minutes - b.minutes);
}

/** Export a multi-modal route as GeoJSON FeatureCollection. */
export function routeToGeoJson(route: MultiModalRoute): Record<string, unknown> {
  return {
    type: "FeatureCollection",
    features: route.legs.map((l, idx) => ({
      type: "Feature",
      properties: {
        step: idx + 1,
        mode: l.mode,
        corridor: l.corridor,
        operator: l.operator,
        from: l.from.name,
        to: l.to.name,
        distanceKm: l.distanceKm,
        durationMin: l.durationMin,
        costMad: l.costMad,
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [l.from.lon, l.from.lat],
          [l.to.lon, l.to.lat],
        ],
      },
    })),
  };
}

/** Export a multi-modal route as GPX 1.1 XML string. */
export function routeToGpx(route: MultiModalRoute): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pts: Array<{ lat: number; lon: number; name: string }> = [];
  if (route.legs.length > 0) {
    pts.push({ lat: route.legs[0]!.from.lat, lon: route.legs[0]!.from.lon, name: route.legs[0]!.from.name });
    for (const l of route.legs) pts.push({ lat: l.to.lat, lon: l.to.lon, name: l.to.name });
  }
  const rtepts = pts.map((p) => `    <rtept lat="${p.lat}" lon="${p.lon}"><name>${esc(p.name)}</name></rtept>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="kharta/transport-ma">\n  <rte>\n    <name>${esc(`${route.origin.name} → ${route.destination.name} (${route.objective})`)}</name>\n${rtepts}\n  </rte>\n</gpx>`;
}

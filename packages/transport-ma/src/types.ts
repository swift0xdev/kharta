export type TransportMode = "lgv" | "rail" | "highway" | "road" | "coach" | "air" | "ferry";
export type VehicleClass = 1 | 2 | 3;
export type RouteObjective = "fastest" | "cheapest" | "lowest_co2" | "shortest";

export interface TransportNode {
  readonly id: string;
  readonly name: string;
  readonly nameAr: string;
  readonly regionCode: string;
  readonly lon: number;
  readonly lat: number;
  readonly aliases: readonly string[];
  readonly country?: string;
  readonly hasRail?: boolean;
  readonly hasLgv?: boolean;
  readonly airportIata?: string;
  readonly portCode?: string;
}

export interface TransportEdge {
  readonly from: string;
  readonly to: string;
  readonly mode: TransportMode;
  readonly corridor: string;
  readonly distanceKm: number;
  readonly durationMin: number;
  /** Indicative Class 1 toll or standard 2nd-class / economy fare in MAD. */
  readonly costMad: number;
  /** Optional ADM toll specifically for Class 1 / 2 / 3 vehicles. */
  readonly tollMad?: readonly [number, number, number];
  /** Emissions factor in grams CO2 per passenger-km (or vehicle-km for road/highway). */
  readonly co2PerKmG: number;
  readonly operator: string;
  readonly bidirectional?: boolean;
  readonly indicative?: boolean;
}

export interface RouteLeg {
  readonly from: TransportNode;
  readonly to: TransportNode;
  readonly mode: TransportMode;
  readonly corridor: string;
  readonly operator: string;
  readonly distanceKm: number;
  readonly durationMin: number;
  readonly costMad: number;
  readonly co2Kg: number;
}

export interface MultiModalRoute {
  readonly origin: TransportNode;
  readonly destination: TransportNode;
  readonly objective: RouteObjective;
  readonly legs: readonly RouteLeg[];
  readonly totalDistanceKm: number;
  readonly totalDurationMin: number;
  readonly totalCostMad: number;
  readonly totalCo2Kg: number;
  readonly transfers: number;
  readonly modesUsed: readonly TransportMode[];
}

export interface RoadTripCostEstimate {
  readonly distanceKm: number;
  readonly tollMad: number;
  readonly fuelLiters: number;
  readonly fuelCostMad: number;
  readonly totalMad: number;
  readonly costPerPassengerMad: number;
  readonly estimatedCo2Kg: number;
}

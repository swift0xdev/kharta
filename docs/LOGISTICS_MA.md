# Kharta Morocco Logistics Engine (`@kharta/logistics`)

Browser-safe parcel rating, packaging optimization, daily dispatch manifest generation, Moroccan highway corridor reference, and multi-stop delivery route optimization (TSP 2-opt).

## Features

1. **Moroccan Shipping Zones (1–4):**
   - **Zone 1:** Intra-city & metropolitan corridors (`<= 35 km`, e.g., Casablanca–Mohammedia, Rabat–Salé–Témara).
   - **Zone 2:** Core intercity hub corridors (`< 420 km`, e.g., Casablanca–Rabat/Tanger/Marrakech/Fès).
   - **Zone 3:** Secondary regional cities.
   - **Zone 4:** Long-haul (`>= 650 km`) or southern provinces (regions `10`, `11`, `12`).
2. **Benchmark Rate-Card Templates:** Four transparent customizable templates (`urban-express`, `national-cod`, `postal-amana-ref`, `heavy-freight`) — Kharta never claims access to private carrier contract pricing. Pass your own `CarrierRateCard[]` array to price exact negotiated tariffs.
3. **Volumetric & Billable Weight:** Standard air/courier divisor `L × W × H / 5000`, `billableWeightKg = max(actual, volumetric)`, plus `selectOptimalBox()` across 7 standard Moroccan poly-mailer/carton sizes.
4. **Business-Day ETA Integration:** Uses `@kharta/calendar-ma` to skip Sundays (and optionally Saturdays) plus Moroccan national & lunar holidays.
5. **Dispatch Manifest Export:** `buildDispatchManifest()` aggregates zone counts, COD totals, shipping totals, and expected net remittance; `manifestToCsv()` emits formula-safe CSV.
6. **Multi-Stop TSP Optimizer & Fleet Balancing:** `optimizeDeliveryRoute()` runs Nearest-Neighbor initialization followed by 2-opt refinement anchored at the depot, applying realistic road-distance and speed factors. `assignStopsToCouriers()` sweeps stops across `K` couriers by bearing angle and balances load.

```ts
import { compareCarrierQuotes, optimizeDeliveryRoute, selectOptimalBox } from "@kharta/logistics";

const quotes = compareCarrierQuotes({
  origin: "Casablanca",
  destination: "Agadir",
  weightKg: 1.5,
  lengthCm: 30,
  widthCm: 20,
  heightCm: 15,
  codAmountMad: 399,
  shipDateIso: "2026-12-21",
});

const box = selectOptimalBox(24, 17, 10, 1.2);
const route = optimizeDeliveryRoute(
  [
    { id: "depot", label: "Casa", lon: -7.5898, lat: 33.5731 },
    { id: "s1", label: "Agadir", lon: -9.5981, lat: 30.4278 },
    { id: "s2", label: "Rabat", lon: -6.8498, lat: 34.0209 },
    { id: "s3", label: "Marrakech", lon: -7.9811, lat: 31.6295 },
  ],
  { returnToOrigin: true }
);
```

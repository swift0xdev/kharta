# `@kharta/geo-sim` — Spatial Simulation, Renewables & Site Optimization

Offline geospatial modeling suite built for Moroccan logistics, retail planning, renewable energy, and terrain analysis.

## Modules
- **`p-median.ts`:** Population-weighted P-Median warehouse/hub optimizer (`Greedy + Teitz-Bart 1-swap`) across all 12 verified RGPH 2024 capitals (`MOROCCO_DEMAND_HUBS`).
- **`catchment.ts`:** Huff gravity retail-catchment & Voronoi grid partitioning.
- **`solar.ts` & `wind-climate.ts`:** Regional rooftop solar PV yield estimator, 12-month × 12-region seasonal irradiance curves, Atlantic/Mediterranean onshore wind capacity-factor estimator (`Dakhla`, `Tarfaya`, `Essaouira`, `Tanger`, `Midelt`), and HDD/CDD climate bands.
- **`terrain.ts` & `hydrology.ts`:** Bilinear DEM lookup, slope/aspect/hillshade, line-of-sight viewshed, D8 flow direction & accumulation, Riley Terrain Ruggedness Index (TRI), and polyline elevation profile extraction.
- **`anomaly-sim.ts` & `network-isochrone.ts`:** Getis-Ord `Gi*` hotspot statistics, DBSCAN-style spatial clustering, SLA coverage-gap detector, concentric geodesic isochrone GeoJSON rings, and access Gini equity index.

## CLI & REST
```bash
kharta optimize-hubs 3
kharta solar Ouarzazate --kwp 5
kharta wind dakhla --mw 50
```
- `GET /v1/sim/hubs?k=3`
- `GET /v1/sim/solar?city=Ouarzazate&kwp=5`
- `GET /v1/sim/wind?site=dakhla&mw=50`

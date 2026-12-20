# `@kharta/transport-ma` — Offline Multi-Modal Morocco Mobility & Logistics

Complete offline routing graph connecting **37 hubs** from Tanger & Tanger Med down to Dakhla & Lagouira (plus international ferry terminals in Spain & France).

## Covered Networks
- **Al Boraq LGV** (`Tanger ↔ Kénitra ↔ Rabat ↔ Casablanca`)
- **ONCF Classic Rail & TNR** (`23` major stations, schedules & headway templates)
- **ADM Autoroutes (`A1`–`A7`)** with junction-to-junction Class `1 / 2 / 3` toll tables, rest areas (`Aires de Repos`), and Jawaz budget estimator
- **CTM / Supratours Intercity Coaches** & **National Roads (`N1`–`N16`)**
- **ONDA Airports (`18` civil hubs)**, **ANP / Tanger Med Ports (`11` ports)** & **Mediterranean Ferry Crossings**
- **Urban Tram / BRT lines** (`Casablanca`, `Rabat-Salé`, `Agadir`, `Tanger`)
- **Multi-Depot Capacitated VRP (`solveMultiDepotVrp`)** with nearest-neighbor + 2-opt tour improvement and GeoJSON export

## CLI & REST
```bash
kharta train tanger marrakech --objective fastest
kharta toll A3 --class 1
kharta isochrone rabat --minutes 120
```
- `GET /v1/transport/route?from=tanger&to=marrakech&objective=lowest_co2`
- `GET /v1/transport/compare?from=tanger&to=casa`
- `GET /v1/transport/tolls?highway=A3&class=1`
- `GET /v1/transport/timetables?corridor=lgv`

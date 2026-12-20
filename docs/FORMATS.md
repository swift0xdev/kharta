# Spatial Analytics & Interchange Codecs

## `@kharta/spatial`

| Function | Purpose |
|---|---|
| `vincentyDirect(origin, bearingDeg, distanceM)` | Exact WGS84 ellipsoidal forward geodesic |
| `destinationKm`, `midpoint`, `polylineLengthKm`, `compassLabel` | Navigation & polyline primitives |
| `pointToSegmentDistanceKm`, `pointToLineDistanceKm` | Distance to route / corridor |
| `boundingCircle`, `weightedCentroid`, `standardDistanceKm` | Point-cloud center & spread |
| `convexHull`, `convexHullPolygon`, `spatialDiameterKm` | Andrew's monotone chain `O(n log n)` |
| `circleBuffer`, `corridorSegmentBuffers`, `clipPolygonToBBox` | Geodesic buffering & Sutherland-Hodgman clip |
| `aggregateHexbins`, `aggregateSquareGrid`, `computeKdeGrid` | Flat-top axial hexbins, square bins, Gaussian KDE |
| `kmeansGeo`, `dbscanGeo`, `silhouetteScore` | Seeded K-means++, DBSCAN density clusters |
| `moransI`, `gearysC`, `getisOrdGiStar` | Spatial autocorrelation & hotspot Z-scores |
| `giniCoefficient`, `hhiIndex`, `pearsonCorrelation`, `spearmanCorrelation`, `locationQuotient` | Inequality, concentration & specialization |
| `kNearestFeatures`, `batchPointsInLayer` | R-tree accelerated batch queries |

## `@kharta/formats`

| Codec | Functions |
|---|---|
| WKT | `pointToWkt`, `lineToWkt`, `polygonToWkt`, `multiPolygonToWkt`, `parseWkt` |
| KML 2.2 | `layerToKml` (Google Earth styled polygons + RGPH metadata) |
| GPX 1.1 | `routeToGpx` (GPS tracks & hub waypoints) |
| PostGIS SQL | `layerToPostGisSql` (DDL + GiST index + `ST_GeomFromText`) |
| TopoJSON v1 | `layerToTopoJson` (quantized delta-encoded arc reuse) |
| GeoHash | `encodeGeoHash`, `decodeGeoHash`, `geoHashBounds`, `geoHashNeighbors` |
| Encoded Polyline | `encodePolyline`, `decodePolyline` |
| RFC 4180 CSV | `parseCsv` (auto `,`/`;`/`\t` delimiter + BOM), `writeCsv` (Arabic-safe UTF-8 BOM) |

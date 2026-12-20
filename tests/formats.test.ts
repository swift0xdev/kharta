import { describe, expect, test } from "bun:test";
import { decodeTopoObject } from "@kharta/core";
import { loadRegions } from "@kharta/data";
import {
  decodeGeoHash,
  decodePolyline,
  encodeGeoHash,
  encodePolyline,
  geoHashNeighbors,
  layerToKml,
  layerToPostGisSql,
  layerToTopoJson,
  lineToWkt,
  parseCsv,
  parseWkt,
  pointToWkt,
  polygonToWkt,
  routeToGpx,
  writeCsv,
} from "@kharta/formats";

describe("@kharta/formats — WKT, KML, GPX, SQL, TopoJSON, GeoHash, Polyline & CSV", () => {
  test("WKT serializes and parses geometries accurately", () => {
    const pt = pointToWkt([-7.5898, 33.5731], 4);
    expect(pt).toBe("POINT (-7.5898 33.5731)");
    expect(parseWkt(pt)).toEqual({ type: "Point", coordinates: [-7.5898, 33.5731] });

    const ln = lineToWkt([[-7.5, 33.5], [-6.8, 34.0]], 2);
    expect(parseWkt(ln).type).toBe("LineString");

    const pg = polygonToWkt([[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]], 1);
    expect(parseWkt(pg).type).toBe("Polygon");
  });

  test("exports valid KML, GPX, PostGIS SQL, and round-trips TopoJSON", async () => {
    const reg = await loadRegions(2);
    const kml = layerToKml(reg);
    expect(kml).toContain("<kml ");
    expect(kml).toContain("Dakhla-Oued Ed-Dahab");

    const gpx = routeToGpx([
      { coord: [-7.5898, 33.5731], name: "Casablanca" },
      { coord: [-6.8498, 34.0209], name: "Rabat" },
    ]);
    expect(gpx).toContain("<gpx ");
    expect(gpx).toContain("<trkpt");

    const sql = layerToPostGisSql(reg, "ma_regions");
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS ma_regions");
    expect(sql).toContain("ST_GeomFromText('MULTIPOLYGON");
    expect(sql).toContain("'Dakhla-Oued Ed-Dahab'");

    const topo = layerToTopoJson(reg, 10_000);
    const decoded = decodeTopoObject(topo, "region");
    expect(decoded.length).toBe(12);
  });

  test("GeoHash, Encoded Polyline, and RFC 4180 CSV round-trip", () => {
    const gh = encodeGeoHash([-7.5898, 33.5731], 7);
    const [lon, lat] = decodeGeoHash(gh);
    expect(Math.abs(lon + 7.5898)).toBeLessThan(0.01);
    expect(Math.abs(lat - 33.5731)).toBeLessThan(0.01);
    expect(geoHashNeighbors(gh).length).toBe(8);

    const pts: Array<[number, number]> = [[-7.5898, 33.5731], [-6.8498, 34.0209], [-5.8327, 35.7595]];
    const enc = encodePolyline(pts);
    const dec = decodePolyline(enc);
    expect(dec.length).toBe(3);
    expect(Math.abs(dec[2]![1] - 35.7595)).toBeLessThan(1e-4);

    const csv = writeCsv(
      ["city", "ar", "note"],
      [{ city: "Casablanca", ar: "الدار البيضاء", note: 'Hub, "North-West"' }],
      { bom: true }
    );
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const parsed = parseCsv(csv);
    expect(parsed.rows[0]!.ar).toBe("الدار البيضاء");
    expect(parsed.rows[0]!.note).toBe('Hub, "North-West"');

    // Auto semicolon detection
    const semi = parseCsv("ville;total\nCasa;10\nRabat;20");
    expect(semi.rows.length).toBe(2);
    expect(semi.rows[1]!.total).toBe("20");
  });
});

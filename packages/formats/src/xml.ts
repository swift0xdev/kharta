import type { KhbLayer, LngLat } from "@kharta/core";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function hexToKmlColor(hex: string, alpha = 0xcc): string {
  const clean = hex.replace("#", "");
  const r = clean.slice(0, 2);
  const g = clean.slice(2, 4);
  const b = clean.slice(4, 6);
  return `${alpha.toString(16).padStart(2, "0")}${b}${g}${r}`.toLowerCase();
}

/** Export any Kharta layer to Google Earth KML 2.2. */
export function layerToKml(
  layer: KhbLayer,
  options: { name?: string; colorByCode?: Record<string, string>; defaultColor?: string } = {}
): string {
  const docName = options.name ?? `Kharta Morocco — ${layer.level}`;
  const defaultHex = options.defaultColor ?? "#0f766e";
  const lines: string[] = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<kml xmlns="http://www.opengis.net/kml/2.2">`,
    `<Document>`,
    `<name>${esc(docName)}</name>`,
    `<description>© OpenStreetMap contributors (ODbL v1.0) · HCP RGPH 2024</description>`,
  ];

  for (const f of layer.features) {
    const fill = hexToKmlColor(options.colorByCode?.[f.meta.code] ?? defaultHex, 0xa8);
    lines.push(`<Placemark id="${esc(f.meta.code)}">`);
    lines.push(`<name>${esc(f.meta.name.fr)} — ${esc(f.meta.name.ar)}</name>`);
    lines.push(`<Style><LineStyle><color>ffd4af37</color><width>1.2</width></LineStyle><PolyStyle><color>${fill}</color></PolyStyle></Style>`);
    lines.push(`<ExtendedData>`);
    lines.push(`<Data name="code"><value>${esc(f.meta.code)}</value></Data>`);
    if (f.meta.population2024 !== undefined) {
      lines.push(`<Data name="population2024"><value>${f.meta.population2024}</value></Data>`);
    }
    if (f.meta.areaKm2 !== undefined) {
      lines.push(`<Data name="areaKm2"><value>${f.meta.areaKm2}</value></Data>`);
    }
    lines.push(`</ExtendedData>`);
    lines.push(`<MultiGeometry>`);
    for (const poly of f.polygons) {
      lines.push(`<Polygon>`);
      poly.forEach((ring, rIdx) => {
        const tag = rIdx === 0 ? "outerBoundaryIs" : "innerBoundaryIs";
        const coords = ring.map((p) => `${p[0].toFixed(5)},${p[1].toFixed(5)},0`).join(" ");
        lines.push(`<${tag}><LinearRing><coordinates>${coords}</coordinates></LinearRing></${tag}>`);
      });
      lines.push(`</Polygon>`);
    }
    lines.push(`</MultiGeometry>`);
    lines.push(`</Placemark>`);
  }

  lines.push(`</Document></kml>`);
  return lines.join("\n");
}

/** Export a route path (array of waypoints) into GPS-standard GPX 1.1 XML. */
export function routeToGpx(
  points: ReadonlyArray<{ coord: LngLat; name?: string }>,
  trackName = "Kharta Morocco Route"
): string {
  const lines: string[] = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<gpx version="1.1" creator="Kharta" xmlns="http://www.topografix.com/GPX/1/1">`,
    `<metadata><name>${esc(trackName)}</name></metadata>`,
  ];
  for (const pt of points) {
    if (pt.name) {
      lines.push(
        `<wpt lat="${pt.coord[1].toFixed(6)}" lon="${pt.coord[0].toFixed(6)}"><name>${esc(pt.name)}</name></wpt>`
      );
    }
  }
  lines.push(`<trk><name>${esc(trackName)}</name><trkseg>`);
  for (const pt of points) {
    lines.push(`<trkpt lat="${pt.coord[1].toFixed(6)}" lon="${pt.coord[0].toFixed(6)}"/>`);
  }
  lines.push(`</trkseg></trk></gpx>`);
  return lines.join("\n");
}

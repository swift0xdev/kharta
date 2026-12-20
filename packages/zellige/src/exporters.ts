import { resolvePalette, type ZelligeCell, type ZelligeConfig, type ZelligePalette } from "./types.js";
import { signedArea } from "./geometry.js";

function faceColor(role: string, pal: ZelligePalette): string {
  switch (role) {
    case "core": return pal.core;
    case "petal": return pal.petal;
    case "kite": return pal.kite;
    case "border": return pal.border;
    default: return pal.background;
  }
}

/** Render a Zellige cell or multi-tile field to crisp vector SVG. */
export function exportZelligeSvg(cell: ZelligeCell, config: ZelligeConfig = {}): string {
  const pal = resolvePalette(config.palette);
  const pad = 12;
  const b = cell.bounds;
  const w = b.maxX - b.minX + pad * 2;
  const h = b.maxY - b.minY + pad * 2;
  const vb = `${(b.minX - pad).toFixed(1)} ${(b.minY - pad).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${Math.round(w)}" height="${Math.round(h)}" role="img" aria-label="${cell.fold}-fold Moroccan Zellige">`,
    ...(config.includeBackdrop === false
      ? []
      : [`<rect x="${(b.minX - pad).toFixed(1)}" y="${(b.minY - pad).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${pal.mortar}"/>`]),
  ];

  for (const f of cell.faces) {
    if (f.points.length < 3) continue;
    const d = f.points
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
      .join("") + "Z";
    parts.push(
      `<path d="${d}" fill="${faceColor(f.role, pal)}" stroke="${pal.stroke}" stroke-width="0.6" stroke-linejoin="round" data-role="${f.role}"/>`
    );
  }
  parts.push(`</svg>`);
  return parts.join("");
}

/** Export CSS `background-image: url("data:image/svg+xml,...")` utility string. */
export function exportZelligeCss(cell: ZelligeCell, config: ZelligeConfig = {}): string {
  const svg = exportZelligeSvg(cell, config);
  const encoded = encodeURIComponent(svg);
  return `.zellige-${cell.fold} {\n  background-image: url("data:image/svg+xml,${encoded}");\n  background-repeat: repeat;\n  background-size: 180px 180px;\n}\n`;
}

/**
 * Export AutoCAD R12 DXF with closed POLYLINE entities per ceramic tile face (CNC / laser-cutter ready).
 */
export function exportZelligeDxf(cell: ZelligeCell, units: "mm" | "cm" = "mm"): string {
  const scaleFactor = units === "cm" ? 0.1 : 1;
  const out: string[] = [
    "0", "SECTION", "2", "HEADER",
    "9", "$ACADVER", "1", "AC1009",
    "9", "$INSUNITS", "70", units === "cm" ? "5" : "4",
    "0", "ENDSEC",
    "0", "SECTION", "2", "ENTITIES",
  ];

  for (const f of cell.faces) {
    if (f.points.length < 3) continue;
    out.push("0", "POLYLINE", "8", f.role.toUpperCase(), "66", "1", "70", "1");
    for (const p of f.points) {
      out.push(
        "0", "VERTEX", "8", f.role.toUpperCase(),
        "10", (p.x * scaleFactor).toFixed(4),
        "20", (p.y * scaleFactor).toFixed(4),
        "30", "0.0"
      );
    }
    out.push("0", "SEQEND");
  }

  out.push("0", "ENDSEC", "0", "EOF");
  return out.join("\n") + "\n";
}

/**
 * Export 3D extruded ceramic tile geometry as Wavefront `.OBJ` mesh (base plate + beveled glazed tops).
 */
export function exportZelligeObj(cell: ZelligeCell, thickness = 10): string {
  const lines: string[] = [
    `# Kharta @kharta/zellige — ${cell.fold}-fold Moroccan Zellige 3D Mesh`,
    `# Faces: ${cell.faces.length}`,
  ];
  let vOffset = 1;

  for (const f of cell.faces) {
    if (f.points.length < 3) continue;
    const pts = signedArea(f.points) < 0 ? [...f.points].reverse() : f.points;
    const n = pts.length;
    const roleHeight =
      f.role === "core" ? thickness * 1.15 : f.role === "petal" ? thickness * 1.0 : thickness * 0.9;

    lines.push(`o ${f.id}`);
    // Bottom ring (z = 0)
    for (const p of pts) lines.push(`v ${p.x.toFixed(3)} ${p.y.toFixed(3)} 0.000`);
    // Top ring (z = roleHeight)
    for (const p of pts) lines.push(`v ${p.x.toFixed(3)} ${p.y.toFixed(3)} ${roleHeight.toFixed(3)}`);

    // Top fan
    const topStart = vOffset + n;
    for (let i = 1; i < n - 1; i++) {
      lines.push(`f ${topStart} ${topStart + i} ${topStart + i + 1}`);
    }
    // Side walls
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      const b0 = vOffset + i;
      const b1 = vOffset + next;
      const t0 = topStart + i;
      const t1 = topStart + next;
      lines.push(`f ${b0} ${b1} ${t1} ${t0}`);
    }
    vOffset += n * 2;
  }
  return lines.join("\n") + "\n";
}

/** Generate a procedural WebGL/GLSL fragment shader rendering animated Moroccan Zellige star rosettes. */
export function exportZelligeGlsl(config: ZelligeConfig = {}): string {
  const fold = config.fold ?? 12;
  const pal = resolvePalette(config.palette);
  const hexToVec3 = (hex: string): string => {
    const clean = hex.replace("#", "");
    const r = (parseInt(clean.slice(0, 2), 16) / 255).toFixed(3);
    const g = (parseInt(clean.slice(2, 4), 16) / 255).toFixed(3);
    const b = (parseInt(clean.slice(4, 6), 16) / 255).toFixed(3);
    return `vec3(${r}, ${g}, ${b})`;
  };
  return `// Kharta @kharta/zellige — Procedural ${fold}-Fold Moroccan Star Fragment Shader
precision highp float;
uniform vec2 u_resolution;
uniform float u_time;

const float PI = 3.14159265359;
const float FOLD = ${fold}.0;

float zelligeStar(vec2 p, float r, float depth) {
  float a = atan(p.y, p.x);
  float sector = 2.0 * PI / FOLD;
  float k = abs(mod(a + sector * 0.5, sector) - sector * 0.5);
  float edge = r * (1.0 - depth * sin(k * FOLD * 0.5));
  return length(p) - edge;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
  vec2 tiled = fract(uv * 3.0 + 0.5) - 0.5;
  float rot = u_time * 0.08;
  mat2 m = mat2(cos(rot), -sin(rot), sin(rot), cos(rot));
  vec2 p = m * tiled;

  float dCore = zelligeStar(p, 0.24, 0.34);
  float dPetal = zelligeStar(p, 0.38, 0.24);
  float dBorder = zelligeStar(p, 0.47, 0.14);

  vec3 col = ${hexToVec3(pal.background)};
  if (dBorder < 0.0) col = ${hexToVec3(pal.border)};
  if (dPetal < 0.0) col = ${hexToVec3(pal.petal)};
  if (dCore < 0.0) col = ${hexToVec3(pal.core)};

  float mortar = smoothstep(0.008, 0.016, min(abs(dCore), min(abs(dPetal), abs(dBorder))));
  col = mix(${hexToVec3(pal.mortar)}, col, mortar);
  gl_FragColor = vec4(col, 1.0);
}
`;
}

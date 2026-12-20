# Moroccan Zellige Geometry & Fabrication Guide (`@kharta/zellige`)

`@kharta/zellige` generates mathematically exact Euclidean star-and-rosette Moroccan *zellige* tessellations inspired by the *maâlems* of Fès, Meknès, Rabat, and Marrakech.

## Parametric Controls

| Parameter | Range | Description |
|---|---|---|
| `fold` | `6 \| 8 \| 10 \| 12 \| 16` | Rotational symmetry order (points of the central *khatam* star) |
| `radius` | mm / px | Circumradius of each rosette cell |
| `contactAngleDeg` | `35°..80°` | Hankin polygonal ray contact angle controlling petal sharpness |
| `innerRatio` | `0.25..0.72` | Valley depth ratio of the central star |
| `mortarGap` | `0..6 px/mm` | Uniform inward polygon inset simulating cut glazed mortar seams |
| `palette` | 5 presets | `fez-cobalt`, `emerald-royal`, `marrakech-terracotta`, `ivory-brass`, `obsidian-cyan` |

## Export Targets

- **SVG**: lossless vector tiles with `data-role="core|petal|kite|border"` ceramic layers.
- **CSS Data-URI**: drop-in repeatable `.zellige-<fold>` utility class for web headers & cards.
- **AutoCAD R12 DXF**: closed `POLYLINE` entities scaled in millimeters or centimeters, split by layer for CNC waterjet or laser cutting.
- **Wavefront 3D `.OBJ`**: beveled extruded glazed tile geometry for Blender, Godot, Unity, or Three.js.
- **GLSL Fragment Shader**: procedural real-time shader for WebGL2 / GPU backgrounds.

## Interactive CAD Lab

```bash
node apps/zellige-lab/serve.mjs
# Open http://127.0.0.1:4175
```

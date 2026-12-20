import type { Segment2, SymmetryFold, TileFace, Vec2, ZelligeCell, ZelligeConfig } from "./types.js";

const DEG = Math.PI / 180;

export function add(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function sub(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function scale(v: Vec2, s: number): Vec2 {
  return { x: v.x * s, y: v.y * s };
}

export function len(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

export function normalize(v: Vec2): Vec2 {
  const l = len(v) || 1;
  return { x: v.x / l, y: v.y / l };
}

export function rotate(v: Vec2, rad: number): Vec2 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
}

export function dot(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

export function cross(a: Vec2, b: Vec2): number {
  return a.x * b.y - a.y * b.x;
}

export function centroid(pts: readonly Vec2[]): Vec2 {
  if (pts.length === 0) return { x: 0, y: 0 };
  let x = 0;
  let y = 0;
  for (const p of pts) {
    x += p.x;
    y += p.y;
  }
  return { x: x / pts.length, y: y / pts.length };
}

export function signedArea(pts: readonly Vec2[]): number {
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!;
    const b = pts[(i + 1) % pts.length]!;
    sum += a.x * b.y - b.x * a.y;
  }
  return sum * 0.5;
}

/** Exact ray-ray intersection `p + t*r = q + u*s`. Returns null if parallel or behind origin. */
export function intersectRays(p: Vec2, r: Vec2, q: Vec2, s: Vec2): { pt: Vec2; t: number; u: number } | null {
  const denom = cross(r, s);
  if (Math.abs(denom) < 1e-9) return null;
  const qp = sub(q, p);
  const t = cross(qp, s) / denom;
  const u = cross(qp, r) / denom;
  if (t < -1e-7 || u < -1e-7) return null;
  return { pt: add(p, scale(r, t)), t, u };
}

/** Shrink a convex/star polygon slightly toward its centroid to create glazed mortar joints. */
export function insetPolygon(pts: readonly Vec2[], gap: number): Vec2[] {
  if (gap <= 0 || pts.length < 3) return pts.map((p) => ({ x: p.x, y: p.y }));
  const c = centroid(pts);
  return pts.map((p) => {
    const d = sub(p, c);
    const l = len(d);
    if (l <= gap * 1.15) return { x: p.x, y: p.y };
    const ratio = (l - gap) / l;
    return add(c, scale(d, ratio));
  });
}

/** Translate a polygon by `(dx, dy)`. */
export function translatePoints(pts: readonly Vec2[], dx: number, dy: number): Vec2[] {
  return pts.map((p) => ({ x: p.x + dx, y: p.y + dy }));
}

/**
 * Construct an authentic N-fold Moroccan Zellige rosette using Hankin polygons-in-contact rays
 * projected inward from the regular N-gon boundary midpoints.
 */
export function buildZelligeRosette(config: ZelligeConfig = {}): ZelligeCell {
  const fold: SymmetryFold = config.fold ?? 12;
  const R = config.radius ?? 100;
  const innerRatio = Math.max(0.28, Math.min(0.72, config.innerRatio ?? (fold >= 12 ? 0.56 : 0.48)));
  const contactDeg = Math.max(30, Math.min(82, config.contactAngleDeg ?? (fold >= 12 ? 67.5 : 60)));
  const rotRad = (config.rotationDeg ?? 0) * DEG;
  const mortar = config.mortarGap ?? 1.4;

  const sector = (2 * Math.PI) / fold;
  const outerVerts: Vec2[] = [];
  const midPoints: Vec2[] = [];

  for (let i = 0; i < fold; i++) {
    const a = rotRad + i * sector - Math.PI / 2;
    outerVerts.push({ x: Math.cos(a) * R, y: Math.sin(a) * R });
  }
  for (let i = 0; i < fold; i++) {
    const p1 = outerVerts[i]!;
    const p2 = outerVerts[(i + 1) % fold]!;
    midPoints.push({ x: (p1.x + p2.x) * 0.5, y: (p1.y + p2.y) * 0.5 });
  }

  // Hankin ray intersection: shoot two symmetric rays inward from each edge midpoint
  const angleRad = contactDeg * DEG;
  const coreStar: Vec2[] = [];
  const petalOuterTips: Vec2[] = [];
  const segments: Segment2[] = [];

  for (let i = 0; i < fold; i++) {
    const vCurr = outerVerts[i]!;
    const vNext = outerVerts[(i + 1) % fold]!;
    const mCurr = midPoints[i]!;
    const mPrev = midPoints[(i - 1 + fold) % fold]!;

    const edgeDir = normalize(sub(vNext, vCurr));
    const prevEdgeDir = normalize(sub(vCurr, outerVerts[(i - 1 + fold) % fold]!));

    // Inward rays from mCurr (back toward vertex vCurr) and mPrev (forward toward vCurr)
    const rFromCurr = rotate(scale(edgeDir, -1), -angleRad);
    const rFromPrev = rotate(prevEdgeDir, angleRad);
    const hit = intersectRays(mCurr, rFromCurr, mPrev, rFromPrev);

    const aOuter = rotRad + i * sector - Math.PI / 2;
    const valleyAngle = aOuter + sector * 0.5;
    const corePeakR = hit ? Math.min(R * 0.88, Math.max(R * 0.3, len(hit.pt))) : R * 0.72;
    const valleyR = corePeakR * innerRatio;

    const peakPt: Vec2 = { x: Math.cos(aOuter) * corePeakR, y: Math.sin(aOuter) * corePeakR };
    const valleyPt: Vec2 = { x: Math.cos(valleyAngle) * valleyR, y: Math.sin(valleyAngle) * valleyR };
    const tipPt: Vec2 = { x: Math.cos(aOuter) * (R * 0.94), y: Math.sin(aOuter) * (R * 0.94) };

    coreStar.push(peakPt, valleyPt);
    petalOuterTips.push(tipPt);

    segments.push({ a: mCurr, b: peakPt, kind: "ray" });
    segments.push({ a: mPrev, b: peakPt, kind: "ray" });
    segments.push({ a: vCurr, b: vNext, kind: "frame" });
  }

  const faces: TileFace[] = [];

  // Central N-pointed khatam star
  faces.push({
    id: `core-${fold}`,
    role: "core",
    points: insetPolygon(coreStar, mortar),
  });

  // Ring of alternating almond/petal tiles (Safras / Louza) around each star point
  for (let i = 0; i < fold; i++) {
    const peak = coreStar[i * 2]!;
    const vRight = coreStar[(i * 2 + 1) % (fold * 2)]!;
    const vLeft = coreStar[(i * 2 - 1 + fold * 2) % (fold * 2)]!;
    const mRight = midPoints[i]!;
    const mLeft = midPoints[(i - 1 + fold) % fold]!;

    faces.push({
      id: `petal-${i}`,
      role: "petal",
      points: insetPolygon([vLeft, peak, vRight, scale(add(mLeft, mRight), 0.5)], mortar * 0.85),
    });

    // Kite / shield tiles linking adjacent petals to the outer frame
    const tip = petalOuterTips[i]!;
    const nextTip = petalOuterTips[(i + 1) % fold]!;
    faces.push({
      id: `kite-${i}`,
      role: "kite",
      points: insetPolygon([mRight, tip, vRight, nextTip], mortar * 0.85),
    });

    if (config.includeOuterRing !== false) {
      const outerA = outerVerts[i]!;
      const outerB = outerVerts[(i + 1) % fold]!;
      faces.push({
        id: `border-${i}`,
        role: "border",
        points: insetPolygon([outerA, outerB, mRight, tip], mortar * 0.75),
      });
    }

    segments.push({ a: vLeft, b: peak, kind: "star" });
    segments.push({ a: peak, b: vRight, kind: "star" });
    segments.push({ a: peak, b: tip, kind: "petal" });
  }

  return {
    fold,
    radius: R,
    faces,
    segments,
    bounds: { minX: -R, minY: -R, maxX: R, maxY: R },
  };
}

/** Generate a seamless multi-tile grid of Moroccan Zellige rosettes. */
export function buildZelligeField(config: ZelligeConfig = {}): ZelligeCell {
  const cols = Math.max(1, config.tileCols ?? 3);
  const rows = Math.max(1, config.tileRows ?? 3);
  const R = config.radius ?? 80;
  const base = buildZelligeRosette({ ...config, radius: R });
  const stepX = R * 1.98;
  const stepY = R * 1.98;

  const faces: TileFace[] = [];
  const segments: Segment2[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const dx = col * stepX;
      const dy = row * stepY;
      for (const f of base.faces) {
        faces.push({
          id: `${row}_${col}_${f.id}`,
          role: f.role,
          points: translatePoints(f.points, dx, dy),
        });
      }
      for (const s of base.segments) {
        segments.push({
          a: { x: s.a.x + dx, y: s.a.y + dy },
          b: { x: s.b.x + dx, y: s.b.y + dy },
          ...(s.kind ? { kind: s.kind } : {}),
        });
      }
    }
  }

  return {
    fold: base.fold,
    radius: R,
    faces,
    segments,
    bounds: {
      minX: -R,
      minY: -R,
      maxX: (cols - 1) * stepX + R,
      maxY: (rows - 1) * stepY + R,
    },
  };
}

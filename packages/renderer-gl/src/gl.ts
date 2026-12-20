import {
  getProjection,
  greatCircleArc,
  mergeBBoxes,
  triangulateMultiPolygon,
  type KhbFeature,
  type KhbLayer,
  type LngLat,
  type ProjectionId,
} from "@kharta/core";
import {
  buildColorScale,
  getTheme,
  hexToRgbUnit,
  type KhartaTheme,
  type MapArc,
  type ScaleMode,
  type ThemeId,
} from "@kharta/renderer-svg";
import {
  ARC_FRAG,
  ARC_VERT,
  LINE_FRAG,
  LINE_VERT,
  MESH_FRAG,
  MESH_VERT,
  PICK_FRAG,
  PICK_VERT,
} from "./shaders.js";

/** Return true when the current browser environment supports hardware WebGL2. */
export function isWebGL2Available(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}

export interface KhartaGLOptions {
  canvas: HTMLCanvasElement;
  layer: KhbLayer;
  theme?: ThemeId | KhartaTheme;
  projection?: ProjectionId;
  values?: Record<string, number>;
  scaleMode?: ScaleMode;
  arcs?: readonly MapArc[];
  /** Extrusion mode in [0..1] (0 = flat 2D, 1 = full 3D extruded). */
  extrusion?: number;
  maxHeight?: number;
  onHover?: (feature: KhbFeature | null) => void;
  onClick?: (feature: KhbFeature | null) => void;
  onViewChange?: () => void;
}

// Minimal column-major 4x4 matrix math (zero deps)
type Mat4 = Float32Array;

function mat4Perspective(fovyRad: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan(fovyRad / 2);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4LookAt(eye: [number, number, number], target: [number, number, number], up: [number, number, number]): Mat4 {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const out = new Float32Array(16);
  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}

function mat4Mul(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row]! * b[col * 4 + 0]! +
        a[1 * 4 + row]! * b[col * 4 + 1]! +
        a[2 * 4 + row]! * b[col * 4 + 2]! +
        a[3 * 4 + row]! * b[col * 4 + 3]!;
    }
  }
  return out;
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("WebGL2: failed to create shader");
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) ?? "unknown";
    gl.deleteShader(shader);
    throw new Error(`WebGL2 shader compile error: ${info}`);
  }
  return shader;
}

function linkProgram(gl: WebGL2RenderingContext, vertSrc: string, fragSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error("WebGL2: failed to create program");
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog) ?? "unknown";
    gl.deleteProgram(prog);
    throw new Error(`WebGL2 link error: ${info}`);
  }
  return prog;
}

/**
 * 60 FPS WebGL2 2D/3D Morocco Map Engine with GPU color-ID picking,
 * smooth 2D↔3D morphing, and animated great-circle flow arcs.
 */
export class KhartaGL {
  private readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGL2RenderingContext;
  private readonly meshProg: WebGLProgram;
  private readonly pickProg: WebGLProgram;
  private readonly lineProg: WebGLProgram;
  private readonly arcProg: WebGLProgram;

  private readonly meshVao: WebGLVertexArrayObject;
  private readonly meshVbo: WebGLBuffer;
  private readonly lineVao: WebGLVertexArrayObject;
  private readonly lineVbo: WebGLBuffer;
  private readonly arcVao: WebGLVertexArrayObject;
  private readonly arcVbo: WebGLBuffer;

  private pickFbo: WebGLFramebuffer | null = null;
  private pickTex: WebGLTexture | null = null;
  private pickDepth: WebGLRenderbuffer | null = null;
  private pickW = 0;
  private pickH = 0;

  private layer: KhbLayer;
  private theme: KhartaTheme;
  private projectionId: ProjectionId;
  private values: Record<string, number> | undefined;
  private scaleMode: ScaleMode;
  private arcs: readonly MapArc[];
  private maxHeight: number;
  private onHover: ((f: KhbFeature | null) => void) | undefined;
  private onClick: ((f: KhbFeature | null) => void) | undefined;
  private onViewChange: (() => void) | undefined;
  private heightByCode = new Map<string, number>();
  private readonly pickPixel = new Uint8Array(4);
  private readonly activePointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  private meshVertexCount = 0;
  private lineVertexCount = 0;
  private arcVertexCount = 0;

  private worldCenterX = 0;
  private worldCenterY = 0;
  private worldScale = 1;

  // Camera state
  private targetX = 0;
  private targetY = -0.04;
  private distance = 3.65;
  private pitch = 0.0; // radians from straight down (0 = 2D, ~0.72 = gentle 3D)
  private yaw = 0.0;
  private targetExtrusion = 0;
  private currentExtrusion = 0;
  private targetPitch = 0;
  private targetYaw = 0;
  private hoverId = 0; // 1-based index into layer.features (0 = none)
  private selectedId = 0;
  private autoOrbit = false;
  private showBorders = true;

  private rafId = 0;
  private disposed = false;
  private startTime = performance.now();

  // Pointer interaction state
  private dragging = false;
  private dragMoved = false;
  private dragButton = 0;
  private lastX = 0;
  private lastY = 0;

  private readonly boundPointerDown: (e: PointerEvent) => void;
  private readonly boundPointerMove: (e: PointerEvent) => void;
  private readonly boundPointerUp: (e: PointerEvent) => void;
  private readonly boundWheel: (e: WheelEvent) => void;
  private readonly boundContextMenu: (e: MouseEvent) => void;
  private readonly boundDblClick: () => void;

  constructor(options: KhartaGLOptions) {
    this.canvas = options.canvas;
    const gl = this.canvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true });
    if (!gl) {
      throw new Error("WebGL2 is unavailable in this environment; fall back to @kharta/renderer-svg.");
    }
    this.gl = gl;
    this.layer = options.layer;
    this.theme = getTheme(options.theme ?? "obsidian");
    this.projectionId = options.projection ?? "albers-morocco";
    this.values = options.values;
    this.scaleMode = options.scaleMode ?? "jenks";
    this.arcs = options.arcs ?? [];
    this.maxHeight = options.maxHeight ?? 0.34;
    this.onHover = options.onHover;
    this.onClick = options.onClick;
    this.onViewChange = options.onViewChange;

    const ext = Math.max(0, Math.min(1, options.extrusion ?? 0));
    this.currentExtrusion = ext;
    this.targetExtrusion = ext;
    this.pitch = ext * 0.72;
    this.targetPitch = this.pitch;
    this.yaw = ext * -0.18;
    this.targetYaw = this.yaw;

    this.meshProg = linkProgram(gl, MESH_VERT, MESH_FRAG);
    this.pickProg = linkProgram(gl, PICK_VERT, PICK_FRAG);
    this.lineProg = linkProgram(gl, LINE_VERT, LINE_FRAG);
    this.arcProg = linkProgram(gl, ARC_VERT, ARC_FRAG);

    this.meshVao = gl.createVertexArray()!;
    this.meshVbo = gl.createBuffer()!;
    this.lineVao = gl.createVertexArray()!;
    this.lineVbo = gl.createBuffer()!;
    this.arcVao = gl.createVertexArray()!;
    this.arcVbo = gl.createBuffer()!;

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    this.rebuildGeometry();
    this.rebuildArcs();

    this.boundPointerDown = this.handlePointerDown.bind(this);
    this.boundPointerMove = this.handlePointerMove.bind(this);
    this.boundPointerUp = this.handlePointerUp.bind(this);
    this.boundWheel = this.handleWheel.bind(this);
    this.boundContextMenu = (e: MouseEvent) => e.preventDefault();
    this.boundDblClick = () => this.resetCamera();

    this.canvas.addEventListener("pointerdown", this.boundPointerDown);
    window.addEventListener("pointermove", this.boundPointerMove);
    window.addEventListener("pointerup", this.boundPointerUp);
    window.addEventListener("pointercancel", this.boundPointerUp);
    this.canvas.addEventListener("wheel", this.boundWheel, { passive: false });
    this.canvas.addEventListener("contextmenu", this.boundContextMenu);
    this.canvas.addEventListener("dblclick", this.boundDblClick);

    this.loop();
  }

  private toWorld(coord: LngLat): [number, number] {
    const proj = getProjection(this.projectionId);
    const p = proj.project(coord);
    const yIsUp = proj.id === "mercator" || proj.id.startsWith("epsg:");
    const wx = (p[0] - this.worldCenterX) * this.worldScale;
    const wy = (yIsUp ? p[1] - this.worldCenterY : this.worldCenterY - p[1]) * this.worldScale;
    return [wx, wy];
  }

  private rebuildGeometry(): void {
    const gl = this.gl;
    const proj = getProjection(this.projectionId);
    const bbox = mergeBBoxes(this.layer.features.map((f) => f.bbox));
    const samples: LngLat[] = [
      [bbox[0], bbox[1]],
      [bbox[2], bbox[1]],
      [bbox[0], bbox[3]],
      [bbox[2], bbox[3]],
    ];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const s of samples) {
      const p = proj.project(s);
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    this.worldCenterX = (minX + maxX) * 0.5;
    this.worldCenterY = (minY + maxY) * 0.5;
    const span = Math.max(maxX - minX, maxY - minY) || 1;
    this.worldScale = 2.0 / span;

    const vals = this.values
      ? this.layer.features
          .map((f) => this.values![f.meta.code])
          .filter((v): v is number => v !== undefined && Number.isFinite(v))
      : [];
    const maxVal = vals.length > 0 ? Math.max(...vals) : 1;
    const minVal = vals.length > 0 ? Math.min(...vals) : 0;
    const valSpan = maxVal - minVal || 1;
    const palette = this.scaleMode === "diverging" ? this.theme.diverging : this.theme.ramp;
    const colorScale = buildColorScale(vals, palette, this.scaleMode, this.theme.landFill);

    // Vertex stride: pos(3) + normal(3) + color(3) + featureId(1) = 10 floats
    const meshData: number[] = [];
    // Border line stride: pos(3) = 3 floats
    const lineData: number[] = [];
    this.heightByCode.clear();

    const pushVert = (
      x: number, y: number, z: number,
      nx: number, ny: number, nz: number,
      r: number, g: number, b: number,
      id: number
    ) => {
      meshData.push(x, y, z, nx, ny, nz, r, g, b, id);
    };

    for (let fi = 0; fi < this.layer.features.length; fi++) {
      const feat = this.layer.features[fi]!;
      const fid = fi + 1;
      const metric = this.values?.[feat.meta.code];
      const hNorm =
        metric !== undefined && Number.isFinite(metric)
          ? 0.08 + 0.92 * ((metric - minVal) / valSpan)
          : 0.12;
      this.heightByCode.set(feat.meta.code, hNorm);
      const [r, g, b] = this.values
        ? hexToRgbUnit(colorScale.getColor(metric))
        : this.theme.gl.base;

      // Top face triangulation
      const mesh = triangulateMultiPolygon(feat.polygons);
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const i0 = mesh.indices[i]! * 2;
        const i1 = mesh.indices[i + 1]! * 2;
        const i2 = mesh.indices[i + 2]! * 2;
        const p0 = this.toWorld([mesh.vertices[i0]!, mesh.vertices[i0 + 1]!]);
        const p1 = this.toWorld([mesh.vertices[i1]!, mesh.vertices[i1 + 1]!]);
        const p2 = this.toWorld([mesh.vertices[i2]!, mesh.vertices[i2 + 1]!]);
        pushVert(p0[0], p0[1], hNorm, 0, 0, 1, r, g, b, fid);
        pushVert(p1[0], p1[1], hNorm, 0, 0, 1, r, g, b, fid);
        pushVert(p2[0], p2[1], hNorm, 0, 0, 1, r, g, b, fid);
      }

      // Extruded side walls + top border lines
      for (const poly of feat.polygons) {
        for (const ring of poly) {
          for (let i = 0; i < ring.length - 1; i++) {
            const a = this.toWorld(ring[i]!);
            const bPt = this.toWorld(ring[i + 1]!);
            const dx = bPt[0] - a[0];
            const dy = bPt[1] - a[1];
            const len = Math.hypot(dx, dy);
            if (len < 1e-7) continue;
            const nx = dy / len;
            const ny = -dx / len;
            // Side quad (2 tris)
            pushVert(a[0], a[1], 0, nx, ny, 0, r * 0.85, g * 0.85, b * 0.85, fid);
            pushVert(bPt[0], bPt[1], 0, nx, ny, 0, r * 0.85, g * 0.85, b * 0.85, fid);
            pushVert(bPt[0], bPt[1], hNorm, nx, ny, 0, r * 0.92, g * 0.92, b * 0.92, fid);

            pushVert(a[0], a[1], 0, nx, ny, 0, r * 0.85, g * 0.85, b * 0.85, fid);
            pushVert(bPt[0], bPt[1], hNorm, nx, ny, 0, r * 0.92, g * 0.92, b * 0.92, fid);
            pushVert(a[0], a[1], hNorm, nx, ny, 0, r * 0.92, g * 0.92, b * 0.92, fid);

            // Elevated outline edge
            lineData.push(a[0], a[1], hNorm, bPt[0], bPt[1], hNorm);
          }
        }
      }
    }

    const meshArr = new Float32Array(meshData);
    this.meshVertexCount = meshArr.length / 10;
    gl.bindVertexArray(this.meshVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.meshVbo);
    gl.bufferData(gl.ARRAY_BUFFER, meshArr, gl.STATIC_DRAW);
    const stride = 10 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, stride, 6 * 4);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, stride, 9 * 4);

    const lineArr = new Float32Array(lineData);
    this.lineVertexCount = lineArr.length / 3;
    gl.bindVertexArray(this.lineVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.lineVbo);
    gl.bufferData(gl.ARRAY_BUFFER, lineArr, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 3 * 4, 0);
    gl.bindVertexArray(null);
    this.onViewChange?.();
  }

  private rebuildArcs(): void {
    const gl = this.gl;
    // Stride: pos(3) + progress(1) + seed(1) = 5 floats
    const data: number[] = [];
    const segs = 40;
    for (let ai = 0; ai < this.arcs.length; ai++) {
      const arc = this.arcs[ai]!;
      const pts = greatCircleArc(arc.from, arc.to, segs);
      const wStart = this.toWorld(pts[0]!);
      const wEnd = this.toWorld(pts[pts.length - 1]!);
      const arcSpan = Math.hypot(wEnd[0] - wStart[0], wEnd[1] - wStart[1]);
      const peak = Math.min(0.42, 0.08 + arcSpan * 0.28);
      const seed = (ai * 0.317) % 1;
      const extForArc = this.targetExtrusion;
      for (let i = 0; i < pts.length - 1; i++) {
        const t0 = i / segs;
        const t1 = (i + 1) / segs;
        const p0 = this.toWorld(pts[i]!);
        const p1 = this.toWorld(pts[i + 1]!);
        const z0 = Math.sin(t0 * Math.PI) * peak + this.maxHeight * extForArc * 0.48 + 0.025;
        const z1 = Math.sin(t1 * Math.PI) * peak + this.maxHeight * extForArc * 0.48 + 0.025;
        data.push(p0[0], p0[1], z0, t0, seed, p1[0], p1[1], z1, t1, seed);
      }
    }
    const arr = new Float32Array(data);
    this.arcVertexCount = arr.length / 5;
    gl.bindVertexArray(this.arcVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.arcVbo);
    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 5 * 4, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 5 * 4, 3 * 4);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 5 * 4, 4 * 4);
    gl.bindVertexArray(null);
    this.onViewChange?.();
  }

  private ensurePickBuffer(w: number, h: number): void {
    const gl = this.gl;
    if (this.pickFbo && this.pickW === w && this.pickH === h) return;
    if (this.pickFbo) gl.deleteFramebuffer(this.pickFbo);
    if (this.pickTex) gl.deleteTexture(this.pickTex);
    if (this.pickDepth) gl.deleteRenderbuffer(this.pickDepth);

    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    const depth = gl.createRenderbuffer()!;
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);

    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    this.pickFbo = fbo;
    this.pickTex = tex;
    this.pickDepth = depth;
    this.pickW = w;
    this.pickH = h;
  }

  private computeViewProj(): Mat4 {
    const rect = this.canvas.getBoundingClientRect();
    const aspect = (rect.width || 1) / (rect.height || 1);
    const proj = mat4Perspective((42 * Math.PI) / 180, aspect, 0.05, 50);
    const sinP = Math.sin(this.pitch);
    const cosP = Math.cos(this.pitch);
    const eye: [number, number, number] = [
      this.targetX + Math.sin(this.yaw) * sinP * this.distance,
      this.targetY - Math.cos(this.yaw) * sinP * this.distance,
      cosP * this.distance,
    ];
    const up: [number, number, number] =
      this.pitch < 0.05 ? [-Math.sin(this.yaw), Math.cos(this.yaw), 0] : [0, 0, 1];
    const view = mat4LookAt(eye, [this.targetX, this.targetY, 0], up);
    return mat4Mul(proj, view);
  }

  private pickAtClient(clientX: number, clientY: number): number {
    const gl = this.gl;
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    const x = Math.floor((clientX - rect.left) * dpr);
    const y = h - 1 - Math.floor((clientY - rect.top) * dpr);
    if (x < 0 || y < 0 || x >= w || y >= h) return 0;

    this.ensurePickBuffer(w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.pickFbo);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);

    const vp = this.computeViewProj();
    gl.useProgram(this.pickProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.pickProg, "uViewProj"), false, vp);
    gl.uniform1f(
      gl.getUniformLocation(this.pickProg, "uExtrudeScale"),
      this.maxHeight * this.currentExtrusion
    );
    gl.bindVertexArray(this.meshVao);
    gl.drawArrays(gl.TRIANGLES, 0, this.meshVertexCount);

    gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.pickPixel);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.enable(gl.BLEND);

    return this.pickPixel[0]! + (this.pickPixel[1]! << 8) + (this.pickPixel[2]! << 16);
  }

  private handlePointerDown(e: PointerEvent): void {
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic/unsupported pointer capture safely ignored
    }
    if (this.activePointers.size === 2) {
      const pts = [...this.activePointers.values()];
      this.lastPinchDist = Math.hypot(pts[1]!.x - pts[0]!.x, pts[1]!.y - pts[0]!.y);
      this.dragging = false;
      return;
    }
    this.dragging = true;
    this.dragMoved = false;
    this.dragButton = e.button;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    this.canvas.style.cursor = "grabbing";
  }

  private handlePointerMove(e: PointerEvent): void {
    if (this.disposed) return;
    if (this.activePointers.has(e.pointerId)) {
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (this.activePointers.size === 2) {
      const pts = [...this.activePointers.values()];
      const dist = Math.hypot(pts[1]!.x - pts[0]!.x, pts[1]!.y - pts[0]!.y);
      if (this.lastPinchDist > 4 && dist > 4) {
        this.zoomBy(this.lastPinchDist / dist);
      }
      this.lastPinchDist = dist;
      return;
    }
    if (this.dragging) {
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      if (Math.hypot(dx, dy) > 2) this.dragMoved = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      if (this.dragButton === 2 || e.shiftKey || (this.targetExtrusion > 0.25 && e.altKey)) {
        this.targetYaw -= dx * 0.006;
        this.targetPitch = Math.max(0.0, Math.min(1.22, this.targetPitch + dy * 0.006));
      } else {
        const panScale = this.distance * 0.0012;
        const cosY = Math.cos(this.yaw);
        const sinY = Math.sin(this.yaw);
        this.targetX -= (dx * cosY - dy * sinY) * panScale;
        this.targetY += (dx * sinY + dy * cosY) * panScale;
      }
      return;
    }

    const id = this.pickAtClient(e.clientX, e.clientY);
    if (id !== this.hoverId) {
      this.hoverId = id;
      const feat = id > 0 ? (this.layer.features[id - 1] ?? null) : null;
      this.canvas.style.cursor = feat ? "pointer" : "grab";
      this.onHover?.(feat);
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size < 2) this.lastPinchDist = 0;
    if (!this.dragging) return;
    this.dragging = false;
    this.canvas.style.cursor = "grab";
    if (!this.dragMoved) {
      const id = this.pickAtClient(e.clientX, e.clientY);
      this.selectedId = id;
      const feat = id > 0 ? (this.layer.features[id - 1] ?? null) : null;
      this.onClick?.(feat);
    }
  }

  private handleWheel(e: WheelEvent): void {
    e.preventDefault();
    const factor = Math.exp(e.deltaY * 0.0011);
    this.distance = Math.max(0.45, Math.min(8.0, this.distance * factor));
  }

  private render(): void {
    const gl = this.gl;
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }

    // Smooth camera / extrusion interpolation + optional viral turntable orbit
    this.currentExtrusion += (this.targetExtrusion - this.currentExtrusion) * 0.1;
    this.pitch += (this.targetPitch - this.pitch) * 0.1;
    if (this.autoOrbit && !this.dragging) {
      this.targetYaw += 0.0065;
    }
    this.yaw += (this.targetYaw - this.yaw) * 0.1;

    const extScale = this.maxHeight * this.currentExtrusion;
    const vp = this.computeViewProj();

    gl.viewport(0, 0, w, h);
    const bg = this.theme.gl.clear;
    gl.clearColor(bg[0], bg[1], bg[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // 1. Extruded mesh pass
    gl.useProgram(this.meshProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.meshProg, "uViewProj"), false, vp);
    gl.uniform1f(gl.getUniformLocation(this.meshProg, "uExtrudeScale"), extScale);
    gl.uniform1f(gl.getUniformLocation(this.meshProg, "uHoverId"), this.hoverId);
    gl.uniform1f(gl.getUniformLocation(this.meshProg, "uSelectedId"), this.selectedId);
    gl.uniform3fv(gl.getUniformLocation(this.meshProg, "uHoverColor"), this.theme.gl.hover);
    gl.uniform3f(gl.getUniformLocation(this.meshProg, "uLightDir"), -0.45, -0.55, 0.9);
    gl.bindVertexArray(this.meshVao);
    gl.drawArrays(gl.TRIANGLES, 0, this.meshVertexCount);

    // 2. Crisp border lines pass
    if (this.showBorders) {
      gl.useProgram(this.lineProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.lineProg, "uViewProj"), false, vp);
      gl.uniform1f(gl.getUniformLocation(this.lineProg, "uExtrudeScale"), extScale);
      gl.uniform1f(gl.getUniformLocation(this.lineProg, "uLift"), 0.004);
      const bc = this.theme.gl.border;
      gl.uniform4f(gl.getUniformLocation(this.lineProg, "uColor"), bc[0], bc[1], bc[2], 0.92);
      gl.bindVertexArray(this.lineVao);
      gl.drawArrays(gl.LINES, 0, this.lineVertexCount);
    }

    // 3. Animated 3D flow arcs pass
    if (this.arcVertexCount > 0) {
      gl.useProgram(this.arcProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.arcProg, "uViewProj"), false, vp);
      gl.uniform1f(
        gl.getUniformLocation(this.arcProg, "uTime"),
        (performance.now() - this.startTime) / 1000
      );
      gl.uniform3fv(gl.getUniformLocation(this.arcProg, "uColor"), this.theme.gl.arc);
      gl.bindVertexArray(this.arcVao);
      gl.drawArrays(gl.LINES, 0, this.arcVertexCount);
    }

    gl.bindVertexArray(null);
    this.onViewChange?.();
  }

  private loop = (): void => {
    if (this.disposed) return;
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  setTheme(theme: ThemeId | KhartaTheme): void {
    this.theme = getTheme(theme);
    this.rebuildGeometry();
  }

  setLayer(layer: KhbLayer, values?: Record<string, number>): void {
    this.layer = layer;
    this.values = values;
    this.hoverId = 0;
    this.selectedId = 0;
    this.onHover?.(null);
    this.rebuildGeometry();
    this.rebuildArcs();
  }

  setValues(values?: Record<string, number>, scaleMode?: ScaleMode): void {
    this.values = values;
    if (scaleMode) this.scaleMode = scaleMode;
    this.rebuildGeometry();
  }

  setArcs(arcs: readonly MapArc[]): void {
    this.arcs = arcs;
    this.rebuildArcs();
  }

  setProjection(projection: ProjectionId): void {
    this.projectionId = projection;
    this.rebuildGeometry();
    this.rebuildArcs();
  }

  /** Smoothly animate between flat 2D (`0`) and tilted extruded 3D (`1`). */
  setMode3D(enabled: boolean): void {
    this.targetExtrusion = enabled ? 1 : 0;
    this.targetPitch = enabled ? 0.68 : 0;
    this.targetYaw = enabled ? -0.16 : 0;
    this.targetY = enabled ? -0.14 : -0.04;
    this.distance = enabled ? 4.45 : 3.72;
    this.rebuildArcs();
  }

  zoomBy(factor: number): void {
    this.distance = Math.max(0.45, Math.min(8.0, this.distance * factor));
  }

  nudgePitch(deltaRad: number): void {
    this.targetPitch = Math.max(0.0, Math.min(1.2, this.targetPitch + deltaRad));
    if (this.targetPitch > 0.08 && this.targetExtrusion < 0.5) {
      this.targetExtrusion = 1;
    }
  }

  setPitch(pitchRad: number): void {
    const p = Math.max(0.0, Math.min(1.2, pitchRad));
    this.targetPitch = p;
    this.targetExtrusion = p > 0.06 ? Math.min(1, p / 0.72) : 0;
    this.rebuildArcs();
  }

  getPitch(): number {
    return this.targetPitch;
  }

  getDistance(): number {
    return this.distance;
  }

  panByNormalized(dx: number, dy: number): void {
    const cosY = Math.cos(this.yaw);
    const sinY = Math.sin(this.yaw);
    this.targetX += (dx * cosY - dy * sinY) * this.distance * 0.14;
    this.targetY += (dx * sinY + dy * cosY) * this.distance * 0.14;
  }

  getFeatureHeightNorm(code: string): number {
    return this.heightByCode.get(code) ?? 0.12;
  }

  /** Project a WGS84 [lon, lat] point + optional extrusion height [0..1] to CSS pixels on canvas. */
  projectToScreen(coord: LngLat, heightNorm = 0): { x: number; y: number; visible: boolean } | null {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const [wx, wy] = this.toWorld(coord);
    const wz = heightNorm * this.maxHeight * this.currentExtrusion + 0.008;
    const vp = this.computeViewProj();
    const cx = vp[0]! * wx + vp[4]! * wy + vp[8]! * wz + vp[12]!;
    const cy = vp[1]! * wx + vp[5]! * wy + vp[9]! * wz + vp[13]!;
    const cz = vp[2]! * wx + vp[6]! * wy + vp[10]! * wz + vp[14]!;
    const cw = vp[3]! * wx + vp[7]! * wy + vp[11]! * wz + vp[15]!;
    if (cw <= 0.001) return null;
    const ndcX = cx / cw;
    const ndcY = cy / cw;
    const ndcZ = cz / cw;
    const visible = ndcX >= -1.08 && ndcX <= 1.08 && ndcY >= -1.08 && ndcY <= 1.08 && ndcZ >= -1 && ndcZ <= 1;
    return {
      x: (ndcX * 0.5 + 0.5) * rect.width,
      y: (-ndcY * 0.5 + 0.5) * rect.height,
      visible,
    };
  }

  /** Enable/disable smooth turntable auto-orbit for launch video recordings. */
  setAutoOrbit(enabled: boolean): void {
    this.autoOrbit = enabled;
    if (enabled && this.targetExtrusion < 0.5) this.setMode3D(true);
  }

  setShowBorders(enabled: boolean): void {
    this.showBorders = enabled;
  }

  setHeightScale(maxHeight: number): void {
    this.maxHeight = Math.max(0.05, Math.min(1.2, maxHeight));
    this.rebuildArcs();
  }

  resetCamera(): void {
    this.targetX = 0;
    this.targetY = this.targetExtrusion > 0.5 ? -0.14 : -0.04;
    this.distance = this.targetExtrusion > 0.5 ? 4.45 : 3.72;
    this.targetPitch = this.targetExtrusion * 0.68;
    this.targetYaw = this.targetExtrusion * -0.16;
  }

  focusCoord(coord: LngLat, zoomDistance = 1.15): void {
    const [wx, wy] = this.toWorld(coord);
    this.targetX = wx;
    this.targetY = wy;
    this.distance = zoomDistance;
  }

  /** Export the live WebGL2 canvas frame as a PNG data URL. */
  toDataURL(): string {
    this.render();
    return this.canvas.toDataURL("image/png");
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.canvas.removeEventListener("pointerdown", this.boundPointerDown);
    window.removeEventListener("pointermove", this.boundPointerMove);
    window.removeEventListener("pointerup", this.boundPointerUp);
    window.removeEventListener("pointercancel", this.boundPointerUp);
    this.canvas.removeEventListener("wheel", this.boundWheel);
    this.canvas.removeEventListener("contextmenu", this.boundContextMenu);
    this.canvas.removeEventListener("dblclick", this.boundDblClick);

    const gl = this.gl;
    gl.deleteBuffer(this.meshVbo);
    gl.deleteBuffer(this.lineVbo);
    gl.deleteBuffer(this.arcVbo);
    gl.deleteVertexArray(this.meshVao);
    gl.deleteVertexArray(this.lineVao);
    gl.deleteVertexArray(this.arcVao);
    gl.deleteProgram(this.meshProg);
    gl.deleteProgram(this.pickProg);
    gl.deleteProgram(this.lineProg);
    gl.deleteProgram(this.arcProg);
    if (this.pickFbo) gl.deleteFramebuffer(this.pickFbo);
    if (this.pickTex) gl.deleteTexture(this.pickTex);
    if (this.pickDepth) gl.deleteRenderbuffer(this.pickDepth);
  }
}

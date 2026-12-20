import type { BBox } from "./types.js";

/**
 * Static packed flat R-tree spatial index (zero-allocation typed arrays).
 * Inspired by Flatbush: sort items by Hilbert-like / interleaved grid key,
 * then pack bottom-up into a contiguous node buffer.
 */
export class StaticRTree {
  private readonly nodeSize: number;
  private readonly numItems: number;
  private readonly levelBounds: number[];
  private readonly boxes: Float64Array;
  private readonly indices: Int32Array;
  private readonly minX: number;
  private readonly minY: number;
  private readonly maxX: number;
  private readonly maxY: number;

  constructor(items: readonly BBox[], nodeSize = 16) {
    this.numItems = items.length;
    this.nodeSize = Math.min(Math.max(nodeSize, 2), 65535);
    this.levelBounds = [];

    if (this.numItems === 0) {
      this.boxes = new Float64Array(0);
      this.indices = new Int32Array(0);
      this.minX = 0;
      this.minY = 0;
      this.maxX = 0;
      this.maxY = 0;
      return;
    }

    // Precompute total node count across tree levels
    let n = this.numItems;
    let numNodes = n;
    this.levelBounds.push(n);
    while (n > 1) {
      n = Math.ceil(n / this.nodeSize);
      numNodes += n;
      this.levelBounds.push(numNodes);
    }

    this.boxes = new Float64Array(numNodes * 4);
    this.indices = new Int32Array(numNodes);

    let gMinX = Infinity;
    let gMinY = Infinity;
    let gMaxX = -Infinity;
    let gMaxY = -Infinity;

    for (let i = 0; i < this.numItems; i++) {
      const b = items[i]!;
      this.boxes[i * 4] = b[0];
      this.boxes[i * 4 + 1] = b[1];
      this.boxes[i * 4 + 2] = b[2];
      this.boxes[i * 4 + 3] = b[3];
      this.indices[i] = i;
      if (b[0] < gMinX) gMinX = b[0];
      if (b[1] < gMinY) gMinY = b[1];
      if (b[2] > gMaxX) gMaxX = b[2];
      if (b[3] > gMaxY) gMaxY = b[3];
    }

    this.minX = gMinX;
    this.minY = gMinY;
    this.maxX = gMaxX;
    this.maxY = gMaxY;

    if (this.numItems <= this.nodeSize) {
      // Single root node directly covering all leaves
      this.boxes[this.numItems * 4] = gMinX;
      this.boxes[this.numItems * 4 + 1] = gMinY;
      this.boxes[this.numItems * 4 + 2] = gMaxX;
      this.boxes[this.numItems * 4 + 3] = gMaxY;
      this.indices[this.numItems] = 0;
      return;
    }

    // Sort leaf items by 2D Morton (Z-order) key of bbox center
    const w = gMaxX - gMinX || 1;
    const h = gMaxY - gMinY || 1;
    const morton = new Uint32Array(this.numItems);
    for (let i = 0; i < this.numItems; i++) {
      const cx = (this.boxes[i * 4]! + this.boxes[i * 4 + 2]!) * 0.5;
      const cy = (this.boxes[i * 4 + 1]! + this.boxes[i * 4 + 3]!) * 0.5;
      const qx = Math.max(0, Math.min(0xffff, Math.floor(((cx - gMinX) / w) * 0xffff)));
      const qy = Math.max(0, Math.min(0xffff, Math.floor(((cy - gMinY) / h) * 0xffff)));
      morton[i] = interleaveBits16(qx, qy);
    }

    quicksortByKey(morton, this.boxes, this.indices, 0, this.numItems - 1);

    // Pack internal levels bottom-up
    let pos = 0;
    for (let level = 0; level < this.levelBounds.length - 1; level++) {
      const end = this.levelBounds[level]!;
      let writePos = end;
      while (pos < end) {
        const nodeStart = pos;
        let bMinX = Infinity;
        let bMinY = Infinity;
        let bMaxX = -Infinity;
        let bMaxY = -Infinity;
        for (let k = 0; k < this.nodeSize && pos < end; k++, pos++) {
          const base = pos * 4;
          if (this.boxes[base]! < bMinX) bMinX = this.boxes[base]!;
          if (this.boxes[base + 1]! < bMinY) bMinY = this.boxes[base + 1]!;
          if (this.boxes[base + 2]! > bMaxX) bMaxX = this.boxes[base + 2]!;
          if (this.boxes[base + 3]! > bMaxY) bMaxY = this.boxes[base + 3]!;
        }
        const wb = writePos * 4;
        this.boxes[wb] = bMinX;
        this.boxes[wb + 1] = bMinY;
        this.boxes[wb + 2] = bMaxX;
        this.boxes[wb + 3] = bMaxY;
        this.indices[writePos] = nodeStart;
        writePos++;
      }
      pos = end;
    }
  }

  get size(): number {
    return this.numItems;
  }

  get bounds(): BBox {
    return [this.minX, this.minY, this.maxX, this.maxY];
  }

  /** Return all item indices whose bbox contains (x, y). */
  searchPoint(x: number, y: number): number[] {
    return this.search(x, y, x, y);
  }

  /** Return all item indices whose bbox intersects [minX, minY, maxX, maxY]. */
  search(minX: number, minY: number, maxX: number, maxY: number): number[] {
    if (this.numItems === 0) return [];
    const results: number[] = [];
    const stack: number[] = [];
    let nodeIndex = this.boxes.length / 4 - 1;
    let level = this.levelBounds.length - 1;

    while (true) {
      const end = Math.min(nodeIndex + this.nodeSize, this.levelBounds[level]!);
      for (let pos = nodeIndex; pos < end; pos++) {
        const base = pos * 4;
        if (maxX < this.boxes[base]!) continue;
        if (maxY < this.boxes[base + 1]!) continue;
        if (minX > this.boxes[base + 2]!) continue;
        if (minY > this.boxes[base + 3]!) continue;
        const idx = this.indices[pos]!;
        if (level === 0) {
          results.push(idx);
        } else {
          stack.push(idx, level - 1);
        }
      }
      if (stack.length === 0) break;
      level = stack.pop()!;
      nodeIndex = stack.pop()!;
    }
    return results;
  }
}

function part1By1(v: number): number {
  let n = v & 0xffff;
  n = (n | (n << 8)) & 0x00ff00ff;
  n = (n | (n << 4)) & 0x0f0f0f0f;
  n = (n | (n << 2)) & 0x33333333;
  n = (n | (n << 1)) & 0x55555555;
  return n >>> 0;
}

function interleaveBits16(x: number, y: number): number {
  return (part1By1(x) | (part1By1(y) << 1)) >>> 0;
}

function swapItems(
  keys: Uint32Array,
  boxes: Float64Array,
  indices: Int32Array,
  i: number,
  j: number
): void {
  if (i === j) return;
  const tk = keys[i]!;
  keys[i] = keys[j]!;
  keys[j] = tk;

  const ti = indices[i]!;
  indices[i] = indices[j]!;
  indices[j] = ti;

  const bi = i * 4;
  const bj = j * 4;
  for (let k = 0; k < 4; k++) {
    const tb = boxes[bi + k]!;
    boxes[bi + k] = boxes[bj + k]!;
    boxes[bj + k] = tb;
  }
}

function quicksortByKey(
  keys: Uint32Array,
  boxes: Float64Array,
  indices: Int32Array,
  left: number,
  right: number
): void {
  const stack: number[] = [left, right];
  while (stack.length > 0) {
    const r = stack.pop()!;
    const l = stack.pop()!;
    if (l >= r) continue;
    const pivot = keys[(l + r) >>> 1]!;
    let i = l;
    let j = r;
    while (i <= j) {
      while (keys[i]! < pivot) i++;
      while (keys[j]! > pivot) j--;
      if (i <= j) {
        swapItems(keys, boxes, indices, i, j);
        i++;
        j--;
      }
    }
    if (l < j) {
      stack.push(l, j);
    }
    if (i < r) {
      stack.push(i, r);
    }
  }
}

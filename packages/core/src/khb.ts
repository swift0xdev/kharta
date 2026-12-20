import {
  ADMIN_LEVEL_CODE,
  CODE_TO_ADMIN_LEVEL,
  type AdminLevel,
  type BBox,
  type KhbFeature,
  type KhbFeatureMeta,
  type KhbLayer,
  type LngLat,
  type MultiPolygon,
  type Polygon,
  type Ring,
} from "./types.js";
import { multiPolygonBBox } from "./geometry.js";

/**
 * Kharta Binary Format (`.khb` v1)
 * --------------------------------
 * Compact, little-endian, CRC32-verified binary representation of administrative
 * layers with zero `JSON.parse` overhead for geometry coordinates.
 *
 * Header (48 bytes):
 *   0..3   : ASCII "KHB1"
 *   4      : u8  level (0=national, 1=region, 2=province, 3=commune, 4=arrondissement)
 *   5      : u8  lod (0..3)
 *   6..7   : u16 version (1)
 *   8..11  : u32 featureCount
 *   12..15 : u32 polygonCount
 *   16..19 : u32 ringCount
 *   20..23 : u32 vertexCount
 *   24..27 : u32 scale (quantization multiplier, e.g. 100000 ≈ 1.1m)
 *   28..31 : i32 originLonQ
 *   32..35 : i32 originLatQ
 *   36..39 : u32 metaLen (UTF-8 JSON metadata byte length)
 *   40..43 : u32 bodyCrc32 (CRC32 over bytes [48 .. totalBytes))
 *   44..47 : u32 totalBytes
 *
 * Body (starts at byte 48):
 *   featurePolygonOffsets : u32[featureCount + 1]
 *   polygonRingOffsets    : u32[polygonCount + 1]
 *   ringVertexOffsets     : u32[ringCount + 1]
 *   featureBBoxes         : f32[featureCount * 4]
 *   metaUtf8              : u8[metaLen]
 *   vertexDeltas          : zigzag LEB128 varints (dx, dy) relative to origin/prev vertex
 */

const MAGIC = 0x3142484b; // "KHB1" in little-endian
const HEADER_BYTES = 48;
const FORMAT_VERSION = 1;

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

export function crc32(bytes: Uint8Array, start = 0, end = bytes.length): number {
  let crc = 0xffffffff;
  for (let i = start; i < end; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]!) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeZigZagVarint(out: number[], value: number): void {
  // ZigZag map signed 32-bit int -> unsigned 32-bit int
  let v = ((value << 1) ^ (value >> 31)) >>> 0;
  while (v >= 0x80) {
    out.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  out.push(v);
}

class VarintReader {
  private pos: number;
  constructor(
    private readonly bytes: Uint8Array,
    start: number,
    private readonly end: number
  ) {
    this.pos = start;
  }

  readSigned(): number {
    let result = 0;
    let shift = 0;
    while (true) {
      if (this.pos >= this.end) {
        throw new Error("KHB decode error: truncated varint stream");
      }
      const byte = this.bytes[this.pos++]!;
      result |= (byte & 0x7f) << shift;
      if ((byte & 0x80) === 0) break;
      shift += 7;
      if (shift > 35) {
        throw new Error("KHB decode error: malformed varint (> 35 bits)");
      }
    }
    const unsigned = result >>> 0;
    return (unsigned >>> 1) ^ -(unsigned & 1);
  }
}

export interface EncodeKhbOptions {
  level: AdminLevel;
  lod: number;
  scale?: number;
  features: readonly { meta: KhbFeatureMeta; polygons: MultiPolygon }[];
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

/** Encode a feature layer into a compact CRC32-verified `.khb` binary buffer. */
export function encodeKhb(options: EncodeKhbOptions): Uint8Array {
  const scale = options.scale ?? 100_000;
  const featureCount = options.features.length;

  let polygonCount = 0;
  let ringCount = 0;
  let vertexCount = 0;
  let minLon = Infinity;
  let minLat = Infinity;

  const featurePolyOffsets = new Uint32Array(featureCount + 1);
  const featureBBoxes = new Float32Array(featureCount * 4);
  const metas: KhbFeatureMeta[] = new Array(featureCount);

  for (let f = 0; f < featureCount; f++) {
    const feat = options.features[f]!;
    metas[f] = feat.meta;
    featurePolyOffsets[f] = polygonCount;
    const bbox = multiPolygonBBox(feat.polygons);
    featureBBoxes[f * 4] = bbox[0];
    featureBBoxes[f * 4 + 1] = bbox[1];
    featureBBoxes[f * 4 + 2] = bbox[2];
    featureBBoxes[f * 4 + 3] = bbox[3];
    if (bbox[0] < minLon) minLon = bbox[0];
    if (bbox[1] < minLat) minLat = bbox[1];

    for (let p = 0; p < feat.polygons.length; p++) {
      polygonCount++;
      const poly = feat.polygons[p]!;
      for (let r = 0; r < poly.length; r++) {
        ringCount++;
        vertexCount += poly[r]!.length;
      }
    }
  }
  featurePolyOffsets[featureCount] = polygonCount;

  const originLonQ = Number.isFinite(minLon) ? Math.round(minLon * scale) : 0;
  const originLatQ = Number.isFinite(minLat) ? Math.round(minLat * scale) : 0;

  const polygonRingOffsets = new Uint32Array(polygonCount + 1);
  const ringVertexOffsets = new Uint32Array(ringCount + 1);
  const deltaBytes: number[] = [];

  let pIdx = 0;
  let rIdx = 0;
  let vIdx = 0;
  for (let f = 0; f < featureCount; f++) {
    const polys = options.features[f]!.polygons;
    for (let p = 0; p < polys.length; p++) {
      polygonRingOffsets[pIdx++] = rIdx;
      const poly = polys[p]!;
      for (let r = 0; r < poly.length; r++) {
        ringVertexOffsets[rIdx++] = vIdx;
        const ring = poly[r]!;
        let prevX = originLonQ;
        let prevY = originLatQ;
        for (let v = 0; v < ring.length; v++) {
          const pt = ring[v]!;
          const qx = Math.round(pt[0] * scale);
          const qy = Math.round(pt[1] * scale);
          writeZigZagVarint(deltaBytes, qx - prevX);
          writeZigZagVarint(deltaBytes, qy - prevY);
          prevX = qx;
          prevY = qy;
          vIdx++;
        }
      }
    }
  }
  polygonRingOffsets[polygonCount] = rIdx;
  ringVertexOffsets[ringCount] = vIdx;

  const metaBytes = textEncoder.encode(JSON.stringify(metas));
  const offsetsBytes =
    featurePolyOffsets.byteLength +
    polygonRingOffsets.byteLength +
    ringVertexOffsets.byteLength +
    featureBBoxes.byteLength;
  const bodyBytes = offsetsBytes + metaBytes.byteLength + deltaBytes.length;
  const totalBytes = HEADER_BYTES + bodyBytes;

  const buf = new Uint8Array(totalBytes);
  const view = new DataView(buf.buffer);

  // Copy body arrays
  let cursor = HEADER_BYTES;
  const writeTyped = (arr: ArrayBufferView) => {
    buf.set(new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength), cursor);
    cursor += arr.byteLength;
  };
  writeTyped(featurePolyOffsets);
  writeTyped(polygonRingOffsets);
  writeTyped(ringVertexOffsets);
  writeTyped(featureBBoxes);
  buf.set(metaBytes, cursor);
  cursor += metaBytes.byteLength;
  for (let i = 0; i < deltaBytes.length; i++) {
    buf[cursor + i] = deltaBytes[i]!;
  }

  const checksum = crc32(buf, HEADER_BYTES, totalBytes);

  view.setUint32(0, MAGIC, true);
  view.setUint8(4, ADMIN_LEVEL_CODE[options.level]);
  view.setUint8(5, options.lod & 0xff);
  view.setUint16(6, FORMAT_VERSION, true);
  view.setUint32(8, featureCount, true);
  view.setUint32(12, polygonCount, true);
  view.setUint32(16, ringCount, true);
  view.setUint32(20, vertexCount, true);
  view.setUint32(24, scale, true);
  view.setInt32(28, originLonQ, true);
  view.setInt32(32, originLatQ, true);
  view.setUint32(36, metaBytes.byteLength, true);
  view.setUint32(40, checksum, true);
  view.setUint32(44, totalBytes, true);

  return buf;
}

/** Decode and integrity-check a `.khb` binary buffer into typed features. */
export function decodeKhb(input: Uint8Array): KhbLayer {
  if (input.byteLength < HEADER_BYTES) {
    throw new Error(`KHB decode error: buffer too small (${input.byteLength} bytes)`);
  }
  const view = new DataView(input.buffer, input.byteOffset, input.byteLength);
  const magic = view.getUint32(0, true);
  if (magic !== MAGIC) {
    throw new Error(`KHB decode error: invalid magic 0x${magic.toString(16)}`);
  }
  const levelCode = view.getUint8(4);
  const level = CODE_TO_ADMIN_LEVEL[levelCode];
  if (!level) {
    throw new Error(`KHB decode error: unknown admin level code ${levelCode}`);
  }
  const lod = view.getUint8(5);
  const version = view.getUint16(6, true);
  if (version !== FORMAT_VERSION) {
    throw new Error(`KHB decode error: unsupported version ${version}`);
  }

  const featureCount = view.getUint32(8, true);
  const polygonCount = view.getUint32(12, true);
  const ringCount = view.getUint32(16, true);
  const vertexCount = view.getUint32(20, true);
  const scale = view.getUint32(24, true);
  const originLonQ = view.getInt32(28, true);
  const originLatQ = view.getInt32(32, true);
  const metaLen = view.getUint32(36, true);
  const expectedCrc = view.getUint32(40, true);
  const totalBytes = view.getUint32(44, true);

  if (scale === 0) {
    throw new Error("KHB decode error: scale must be > 0");
  }
  if (totalBytes !== input.byteLength) {
    throw new Error(
      `KHB decode error: length mismatch (header=${totalBytes}, actual=${input.byteLength})`
    );
  }
  const actualCrc = crc32(input, HEADER_BYTES, totalBytes);
  if (actualCrc !== expectedCrc) {
    throw new Error(
      `KHB decode error: CRC32 mismatch (expected=0x${expectedCrc.toString(16)}, actual=0x${actualCrc.toString(16)})`
    );
  }

  const readU32Slice = (offset: number, count: number): Uint32Array => {
    const byteEnd = offset + count * 4;
    if (byteEnd > totalBytes) throw new Error("KHB decode error: truncated offset table");
    // Copy via slice only if unaligned
    if ((input.byteOffset + offset) % 4 === 0) {
      return new Uint32Array(input.buffer, input.byteOffset + offset, count);
    }
    const copy = input.slice(offset, byteEnd);
    return new Uint32Array(copy.buffer, copy.byteOffset, count);
  };

  let cursor = HEADER_BYTES;
  const featurePolyOffsets = readU32Slice(cursor, featureCount + 1);
  cursor += (featureCount + 1) * 4;
  const polygonRingOffsets = readU32Slice(cursor, polygonCount + 1);
  cursor += (polygonCount + 1) * 4;
  const ringVertexOffsets = readU32Slice(cursor, ringCount + 1);
  cursor += (ringCount + 1) * 4;

  const bboxByteEnd = cursor + featureCount * 16;
  if (bboxByteEnd > totalBytes) throw new Error("KHB decode error: truncated bbox table");
  const featureBBoxes =
    (input.byteOffset + cursor) % 4 === 0
      ? new Float32Array(input.buffer, input.byteOffset + cursor, featureCount * 4)
      : new Float32Array(input.slice(cursor, bboxByteEnd).buffer);
  cursor = bboxByteEnd;

  if (cursor + metaLen > totalBytes) throw new Error("KHB decode error: truncated metadata");
  const metas = JSON.parse(
    textDecoder.decode(input.subarray(cursor, cursor + metaLen))
  ) as KhbFeatureMeta[];
  cursor += metaLen;

  if (metas.length !== featureCount) {
    throw new Error(`KHB decode error: metadata count mismatch (${metas.length} vs ${featureCount})`);
  }

  const reader = new VarintReader(input, cursor, totalBytes);
  const invScale = 1 / scale;
  const features: KhbFeature[] = new Array(featureCount);

  let decodedVertices = 0;
  for (let f = 0; f < featureCount; f++) {
    const pStart = featurePolyOffsets[f]!;
    const pEnd = featurePolyOffsets[f + 1]!;
    if (pEnd < pStart || pEnd > polygonCount) {
      throw new Error("KHB decode error: invalid polygon offset range");
    }
    const polygons: MultiPolygon = new Array(pEnd - pStart);
    for (let p = pStart; p < pEnd; p++) {
      const rStart = polygonRingOffsets[p]!;
      const rEnd = polygonRingOffsets[p + 1]!;
      if (rEnd < rStart || rEnd > ringCount) {
        throw new Error("KHB decode error: invalid ring offset range");
      }
      const poly: Polygon = new Array(rEnd - rStart);
      for (let r = rStart; r < rEnd; r++) {
        const vStart = ringVertexOffsets[r]!;
        const vEnd = ringVertexOffsets[r + 1]!;
        if (vEnd < vStart || vEnd > vertexCount) {
          throw new Error("KHB decode error: invalid vertex offset range");
        }
        const len = vEnd - vStart;
        const ring: Ring = new Array(len);
        let qx = originLonQ;
        let qy = originLatQ;
        for (let v = 0; v < len; v++) {
          qx += reader.readSigned();
          qy += reader.readSigned();
          ring[v] = [qx * invScale, qy * invScale] as LngLat;
        }
        decodedVertices += len;
        poly[r - rStart] = ring;
      }
      polygons[p - pStart] = poly;
    }

    const bbox: BBox = [
      featureBBoxes[f * 4]!,
      featureBBoxes[f * 4 + 1]!,
      featureBBoxes[f * 4 + 2]!,
      featureBBoxes[f * 4 + 3]!,
    ];
    features[f] = { meta: metas[f]!, bbox, polygons };
  }

  if (decodedVertices !== vertexCount) {
    throw new Error(
      `KHB decode error: vertex count mismatch (decoded=${decodedVertices}, header=${vertexCount})`
    );
  }

  return { level, lod, scale, features };
}

/**
 * Compact Binary Feature Chunk Encoder/Decoder (v2 interchange codec)
 * Format:
 *   [0..3]  magic "KHC2"
 *   [4..7]  uint32 payloadByteLength (LE)
 *   [8..11] uint32 crc32 (LE)
 *   [12..15] uint32 featureCount (LE)
 *   [16..]  UTF-8 compact JSON payload (delta-quantized coordinates where requested)
 */

const MAGIC = new Uint8Array([0x4b, 0x48, 0x43, 0x32]); // "KHC2"

function makeCrc32Table(): Uint32Array {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
}

const CRC_TABLE = makeCrc32Table();

export function crc32Bytes(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    const idx = (crc ^ (bytes[i] ?? 0)) & 0xff;
    crc = (CRC_TABLE[idx] ?? 0) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export interface CompactFeatureItem {
  readonly id: string;
  readonly props: Readonly<Record<string, string | number | boolean | null>>;
  /** Quantized integer deltas (lon*1e5, lat*1e5) flat array */
  readonly deltaCoords: readonly number[];
}

export function encodeCompactChunk(features: readonly CompactFeatureItem[]): Uint8Array {
  const text = JSON.stringify(features);
  const payload = new TextEncoder().encode(text);
  const crc = crc32Bytes(payload);
  const out = new Uint8Array(16 + payload.length);
  out.set(MAGIC, 0);
  const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
  view.setUint32(4, payload.length, true);
  view.setUint32(8, crc, true);
  view.setUint32(12, features.length, true);
  out.set(payload, 16);
  return out;
}

export function decodeCompactChunk(bytes: Uint8Array): {
  readonly featureCount: number;
  readonly crc32: number;
  readonly features: readonly CompactFeatureItem[];
} {
  if (bytes.length < 16) {
    throw new Error("Invalid KHC2 chunk: header too short.");
  }
  for (let i = 0; i < 4; i++) {
    if (bytes[i] !== MAGIC[i]) {
      throw new Error("Invalid KHC2 chunk: bad magic bytes.");
    }
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const len = view.getUint32(4, true);
  const expectedCrc = view.getUint32(8, true);
  const count = view.getUint32(12, true);
  if (16 + len !== bytes.length) {
    throw new Error(`Invalid KHC2 chunk: length mismatch (expected ${len}, got ${bytes.length - 16}).`);
  }
  const payload = bytes.subarray(16);
  const actualCrc = crc32Bytes(payload);
  if (actualCrc !== expectedCrc) {
    throw new Error(`KHC2 CRC32 mismatch (expected ${expectedCrc.toString(16)}, got ${actualCrc.toString(16)}).`);
  }
  const decoded = JSON.parse(new TextDecoder().decode(payload)) as readonly CompactFeatureItem[];
  return { featureCount: count, crc32: actualCrc, features: decoded };
}

/**
 * Quantize floating-point [lon, lat] ring to signed 1e-5 degree delta array (~1.1 m precision).
 */
export function quantizeDeltaRing(ring: readonly (readonly [number, number])[]): number[] {
  const out: number[] = [];
  let prevX = 0;
  let prevY = 0;
  for (const [lon, lat] of ring) {
    const qx = Math.round(lon * 1e5);
    const qy = Math.round(lat * 1e5);
    out.push(qx - prevX, qy - prevY);
    prevX = qx;
    prevY = qy;
  }
  return out;
}

export function dequantizeDeltaRing(deltas: readonly number[]): [number, number][] {
  const out: [number, number][] = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i + 1 < deltas.length; i += 2) {
    x += deltas[i] ?? 0;
    y += deltas[i + 1] ?? 0;
    out.push([x / 1e5, y / 1e5]);
  }
  return out;
}

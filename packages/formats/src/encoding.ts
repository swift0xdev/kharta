import type { BBox, LngLat } from "@kharta/core";

const BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz";

/** Encode a WGS84 (lon, lat) point as a GeoHash string (precision 1..12). */
export function encodeGeoHash(coord: LngLat, precision = 7): string {
  const [lon, lat] = coord;
  let minLat = -90;
  let maxLat = 90;
  let minLon = -180;
  let maxLon = 180;
  let isEven = true;
  let bit = 0;
  let ch = 0;
  let hash = "";

  while (hash.length < precision) {
    if (isEven) {
      const mid = (minLon + maxLon) * 0.5;
      if (lon >= mid) {
        ch |= 1 << (4 - bit);
        minLon = mid;
      } else {
        maxLon = mid;
      }
    } else {
      const mid = (minLat + maxLat) * 0.5;
      if (lat >= mid) {
        ch |= 1 << (4 - bit);
        minLat = mid;
      } else {
        maxLat = mid;
      }
    }
    isEven = !isEven;
    if (bit < 4) {
      bit++;
    } else {
      hash += BASE32[ch]!;
      bit = 0;
      ch = 0;
    }
  }
  return hash;
}

/** Decode a GeoHash string into its bounding box [minLon, minLat, maxLon, maxLat]. */
export function geoHashBounds(hash: string): BBox {
  let minLat = -90;
  let maxLat = 90;
  let minLon = -180;
  let maxLon = 180;
  let isEven = true;

  for (const c of hash.toLowerCase()) {
    const idx = BASE32.indexOf(c);
    if (idx === -1) throw new Error(`Invalid GeoHash character "${c}"`);
    for (let bit = 4; bit >= 0; bit--) {
      const mask = 1 << bit;
      if (isEven) {
        const mid = (minLon + maxLon) * 0.5;
        if ((idx & mask) !== 0) minLon = mid;
        else maxLon = mid;
      } else {
        const mid = (minLat + maxLat) * 0.5;
        if ((idx & mask) !== 0) minLat = mid;
        else maxLat = mid;
      }
      isEven = !isEven;
    }
  }
  return [minLon, minLat, maxLon, maxLat];
}

/** Decode a GeoHash string to its center [lon, lat]. */
export function decodeGeoHash(hash: string): LngLat {
  const b = geoHashBounds(hash);
  return [(b[0] + b[2]) * 0.5, (b[1] + b[3]) * 0.5];
}

/** Return the 8 surrounding GeoHash neighbor cells at the same precision. */
export function geoHashNeighbors(hash: string): string[] {
  const b = geoHashBounds(hash);
  const w = b[2] - b[0];
  const h = b[3] - b[1];
  const cx = (b[0] + b[2]) * 0.5;
  const cy = (b[1] + b[3]) * 0.5;
  const p = hash.length;
  const offsets: Array<[number, number]> = [
    [-w, h], [0, h], [w, h],
    [-w, 0],         [w, 0],
    [-w, -h], [0, -h], [w, -h],
  ];
  return offsets.map(([dx, dy]) => encodeGeoHash([cx + dx, Math.max(-89.99, Math.min(89.99, cy + dy))], p));
}

/** Encode a polyline using Google's Encoded Polyline Algorithm (default precision 1e5). */
export function encodePolyline(points: readonly LngLat[], factor = 1e5): string {
  const encodeSigned = (val: number): string => {
    let v = val < 0 ? ~(val << 1) : val << 1;
    let out = "";
    while (v >= 0x20) {
      out += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    out += String.fromCharCode(v + 63);
    return out;
  };
  let prevLat = 0;
  let prevLon = 0;
  let result = "";
  for (const [lon, lat] of points) {
    const iLat = Math.round(lat * factor);
    const iLon = Math.round(lon * factor);
    result += encodeSigned(iLat - prevLat) + encodeSigned(iLon - prevLon);
    prevLat = iLat;
    prevLon = iLon;
  }
  return result;
}

/** Decode a Google Encoded Polyline string into WGS84 [lon, lat] tuples. */
export function decodePolyline(encoded: string, factor = 1e5): LngLat[] {
  const out: LngLat[] = [];
  let index = 0;
  let lat = 0;
  let lon = 0;
  while (index < encoded.length) {
    let shift = 0;
    let res = 0;
    let b: number;
    do {
      b = encoded.charCodeAt(index++) - 63;
      res |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20 && index < encoded.length);
    lat += (res & 1) !== 0 ? ~(res >> 1) : res >> 1;

    shift = 0;
    res = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      res |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20 && index < encoded.length);
    lon += (res & 1) !== 0 ? ~(res >> 1) : res >> 1;

    out.push([lon / factor, lat / factor]);
  }
  return out;
}

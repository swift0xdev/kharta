"""Kharta Binary (.khb v1) decoder with full CRC32 verification."""

from __future__ import annotations

import json
import struct
import zlib
from dataclasses import dataclass
from pathlib import Path
from typing import Any

MAGIC = 0x3142484B  # "KHB1"
HEADER_BYTES = 48
LEVELS = ("national", "region", "province", "commune", "arrondissement")


@dataclass(slots=True)
class KhbFeature:
    meta: dict[str, Any]
    bbox: tuple[float, float, float, float]
    polygons: list[list[list[tuple[float, float]]]]


@dataclass(slots=True)
class KhbLayer:
    level: str
    lod: int
    scale: int
    features: list[KhbFeature]


def _read_zigzag_varint(buf: memoryview, pos: int, end: int) -> tuple[int, int]:
    result = 0
    shift = 0
    while True:
        if pos >= end:
            raise ValueError("KHB decode error: truncated varint stream")
        b = buf[pos]
        pos += 1
        result |= (b & 0x7F) << shift
        if (b & 0x80) == 0:
            break
        shift += 7
        if shift > 35:
            raise ValueError("KHB decode error: malformed varint (> 35 bits)")
    u = result & 0xFFFFFFFF
    val = (u >> 1) ^ -(u & 1)
    return val, pos


def decode_khb(data: bytes) -> KhbLayer:
    """Decode and verify a `.khb` v1 binary Morocco layer."""
    n = len(data)
    if n < HEADER_BYTES:
        raise ValueError(f"KHB decode error: buffer too small ({n} bytes)")

    magic, level_code, lod, version = struct.unpack_from("<IBBH", data, 0)
    if magic != MAGIC:
        raise ValueError(f"KHB decode error: invalid magic 0x{magic:08x}")
    if level_code >= len(LEVELS):
        raise ValueError(f"KHB decode error: unknown level code {level_code}")
    if version != 1:
        raise ValueError(f"KHB decode error: unsupported version {version}")

    (
        feature_count,
        polygon_count,
        ring_count,
        vertex_count,
        scale,
        origin_lon_q,
        origin_lat_q,
        meta_len,
        expected_crc,
        total_bytes,
    ) = struct.unpack_from("<IIIIIiiIII", data, 8)

    if scale == 0:
        raise ValueError("KHB decode error: scale must be > 0")
    if total_bytes != n:
        raise ValueError(f"KHB decode error: length mismatch ({total_bytes} != {n})")

    actual_crc = zlib.crc32(memoryview(data)[HEADER_BYTES:total_bytes]) & 0xFFFFFFFF
    if actual_crc != expected_crc:
        raise ValueError(
            f"KHB decode error: CRC32 mismatch (expected=0x{expected_crc:08x}, actual=0x{actual_crc:08x})"
        )

    cursor = HEADER_BYTES
    f_offsets = struct.unpack_from(f"<{feature_count + 1}I", data, cursor)
    cursor += (feature_count + 1) * 4
    p_offsets = struct.unpack_from(f"<{polygon_count + 1}I", data, cursor)
    cursor += (polygon_count + 1) * 4
    r_offsets = struct.unpack_from(f"<{ring_count + 1}I", data, cursor)
    cursor += (ring_count + 1) * 4
    bboxes = struct.unpack_from(f"<{feature_count * 4}f", data, cursor)
    cursor += feature_count * 16

    metas = json.loads(data[cursor : cursor + meta_len].decode("utf-8"))
    cursor += meta_len
    if len(metas) != feature_count:
        raise ValueError("KHB decode error: metadata count mismatch")

    mv = memoryview(data)
    inv_scale = 1.0 / scale
    features: list[KhbFeature] = []
    decoded_vertices = 0

    for f_idx in range(feature_count):
        p_start, p_end = f_offsets[f_idx], f_offsets[f_idx + 1]
        polys: list[list[list[tuple[float, float]]]] = []
        for p_idx in range(p_start, p_end):
            r_start, r_end = p_offsets[p_idx], p_offsets[p_idx + 1]
            rings: list[list[tuple[float, float]]] = []
            for r_idx in range(r_start, r_end):
                v_start, v_end = r_offsets[r_idx], r_offsets[r_idx + 1]
                ring: list[tuple[float, float]] = []
                qx, qy = origin_lon_q, origin_lat_q
                for _ in range(v_end - v_start):
                    dx, cursor = _read_zigzag_varint(mv, cursor, total_bytes)
                    dy, cursor = _read_zigzag_varint(mv, cursor, total_bytes)
                    qx += dx
                    qy += dy
                    ring.append((qx * inv_scale, qy * inv_scale))
                decoded_vertices += len(ring)
                rings.append(ring)
            polys.append(rings)

        bb = (
            bboxes[f_idx * 4],
            bboxes[f_idx * 4 + 1],
            bboxes[f_idx * 4 + 2],
            bboxes[f_idx * 4 + 3],
        )
        features.append(KhbFeature(meta=metas[f_idx], bbox=bb, polygons=polys))

    if decoded_vertices != vertex_count:
        raise ValueError("KHB decode error: vertex count mismatch")

    return KhbLayer(level=LEVELS[level_code], lod=lod, scale=scale, features=features)


def load_khb(path: str | Path) -> KhbLayer:
    return decode_khb(Path(path).read_bytes())

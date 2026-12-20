/**
 * Zero-dependency PDF 1.4 vector writer generating compact, spec-compliant A4 PDF documents
 * (ASCII/Latin-1 text, tables, accent bars, and vector line art) directly in Node/Bun/browsers.
 */

export interface PdfLineItem {
  text: string;
  x: number;
  y: number;
  size?: number;
  bold?: boolean;
  colorRgb?: readonly [number, number, number];
}

export interface PdfRectItem {
  x: number;
  y: number;
  w: number;
  h: number;
  fillRgb?: readonly [number, number, number];
  strokeRgb?: readonly [number, number, number];
  lineWidth?: number;
}

function pdfEsc(s: string): string {
  // Replace non-Latin1 safely in pure Helvetica base-14 PDF stream
  const asciiSafe = s.replace(/[^\x20-\x7E\xA0-\xFF]/g, "?");
  return asciiSafe.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/** Build a valid binary PDF 1.4 Uint8Array on a standard A4 page (595 × 842 pt). */
export function buildVectorPdf(
  lines: readonly PdfLineItem[],
  rects: readonly PdfRectItem[] = [],
  options: { width?: number; height?: number; title?: string } = {}
): Uint8Array {
  const w = options.width ?? 595.28;
  const h = options.height ?? 841.89;

  const streamOps: string[] = [];
  for (const r of rects) {
    if (r.fillRgb) {
      streamOps.push(`${r.fillRgb[0].toFixed(3)} ${r.fillRgb[1].toFixed(3)} ${r.fillRgb[2].toFixed(3)} rg`);
    }
    if (r.strokeRgb) {
      streamOps.push(`${r.strokeRgb[0].toFixed(3)} ${r.strokeRgb[1].toFixed(3)} ${r.strokeRgb[2].toFixed(3)} RG`);
      streamOps.push(`${(r.lineWidth ?? 0.8).toFixed(2)} w`);
    }
    const op = r.fillRgb && r.strokeRgb ? "B" : r.fillRgb ? "f" : "S";
    streamOps.push(`${r.x.toFixed(2)} ${r.y.toFixed(2)} ${r.w.toFixed(2)} ${r.h.toFixed(2)} re ${op}`);
  }

  for (const l of lines) {
    const col = l.colorRgb ?? [0.06, 0.09, 0.16];
    const font = l.bold ? "/F2" : "/F1";
    const sz = l.size ?? 10;
    streamOps.push("BT");
    streamOps.push(`${col[0].toFixed(3)} ${col[1].toFixed(3)} ${col[2].toFixed(3)} rg`);
    streamOps.push(`${font} ${sz.toFixed(1)} Tf`);
    streamOps.push(`${l.x.toFixed(2)} ${l.y.toFixed(2)} Td`);
    streamOps.push(`(${pdfEsc(l.text)}) Tj`);
    streamOps.push("ET");
  }

  const streamStr = streamOps.join("\n");
  const objects: string[] = [
    `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`,
    `2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n`,
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w.toFixed(2)} ${h.toFixed(2)}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    `4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`,
    `5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`,
    `6 0 obj\n<< /Length ${Buffer.byteLength(streamStr, "latin1")} >>\nstream\n${streamStr}\nendstream\nendobj\n`,
  ];

  const chunks: string[] = ["%PDF-1.4\n"];
  const offsets: number[] = [0];
  let bytePos = Buffer.byteLength(chunks[0]!, "latin1");

  for (const obj of objects) {
    offsets.push(bytePos);
    chunks.push(obj);
    bytePos += Buffer.byteLength(obj, "latin1");
  }

  const xrefPos = bytePos;
  chunks.push(`xref\n0 ${objects.length + 1}\n`);
  chunks.push(`0000000000 65535 f \n`);
  for (let i = 1; i <= objects.length; i++) {
    chunks.push(`${String(offsets[i]!).padStart(10, "0")} 00000 n \n`);
  }
  chunks.push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`
  );

  return Uint8Array.from(Buffer.from(chunks.join(""), "latin1"));
}

/** Generate a standalone vector A4 summary PDF for a Kharta regional report. */
export function buildRegionalSummaryPdf(
  title: string,
  rows: ReadonlyArray<{ code: string; name: string; value: string }>
): Uint8Array {
  const rects: PdfRectItem[] = [
    { x: 0, y: 782, w: 595.28, h: 60, fillRgb: [0.02, 0.03, 0.07] },
    { x: 0, y: 778, w: 595.28, h: 4, fillRgb: [0, 0.384, 0.2] },
  ];
  const lines: PdfLineItem[] = [
    { text: title, x: 40, y: 806, size: 17, bold: true, colorRgb: [1, 1, 1] },
    { text: "Kharta v0.3 · HCP RGPH 2024 · Offline Vector PDF", x: 40, y: 790, size: 9, colorRgb: [0.58, 0.64, 0.72] },
    { text: "CODE", x: 40, y: 745, size: 9, bold: true },
    { text: "REGION", x: 96, y: 745, size: 9, bold: true },
    { text: "METRIC", x: 440, y: 745, size: 9, bold: true },
  ];

  let y = 720;
  for (let i = 0; i < Math.min(rows.length, 24); i++) {
    const r = rows[i]!;
    if (i % 2 === 0) rects.push({ x: 36, y: y - 5, w: 523, h: 20, fillRgb: [0.95, 0.96, 0.98] });
    lines.push({ text: r.code, x: 40, y, size: 9.5, bold: true });
    lines.push({ text: r.name, x: 96, y, size: 9.5 });
    lines.push({ text: r.value, x: 440, y, size: 9.5, bold: true });
    y -= 22;
  }

  lines.push({
    text: "Data: © OpenStreetMap contributors (ODbL v1.0) · Haut-Commissariat au Plan (RGPH 2024)",
    x: 40,
    y: 36,
    size: 8,
    colorRgb: [0.45, 0.5, 0.56],
  });

  return buildVectorPdf(lines, rects);
}

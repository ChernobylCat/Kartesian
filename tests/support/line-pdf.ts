/** A small vector PDF for the field detector, given in millimetres from the top left corner. */
export type Quad = [number, number, number, number];
export type LineForm = {
  width: number;
  height: number;
  /** `y` is the baseline; `size` is in points; `turn` 90 writes the text upwards. */
  texts: { text: string; x: number; y: number; size?: number; turn?: 90 }[];
  /** Each entry is one PDF path; its lines are x1, y1, x2, y2. */
  paths: Quad[][];
  /** Each entry is one PDF path; its boxes are x, y, width, height. */
  boxes?: Quad[][];
  /**
   * Stores the page turned, with a `/Rotate` that turns it back. All other values stay as they
   * are on the page that the reader sees.
   */
  rotate?: 0 | 90 | 180 | 270;
};

export function linePdf({
  width,
  height,
  texts,
  paths,
  boxes = [],
  rotate = 0,
}: LineForm): Uint8Array {
  const pt = (mm: number) => Number(((mm * 72) / 25.4).toFixed(3));
  const up = (y: number) => pt(height - y);
  const [storedWidth, storedHeight] = rotate % 180 ? [height, width] : [width, height];
  const turn = {
    0: '1 0 0 1 0 0',
    90: `0 1 -1 0 ${pt(height)} 0`,
    180: `-1 0 0 -1 ${pt(width)} ${pt(height)}`,
    270: `0 -1 1 0 0 ${pt(width)}`,
  }[rotate];
  const content = [
    `${turn} cm`,
    `${pt(0.25)} w`,
    ...paths.map(
      (path) =>
        `${path.map(([x1, y1, x2, y2]) => `${pt(x1)} ${up(y1)} m ${pt(x2)} ${up(y2)} l`).join(' ')} S`,
    ),
    ...boxes.map(
      (path) =>
        `${path.map(([x, y, w, h]) => `${pt(x)} ${up(y + h)} ${pt(w)} ${pt(h)} re`).join(' ')} S`,
    ),
    ...texts.map(
      ({ text, x, y, size = 11, turn: side }) =>
        `BT /F1 ${size} Tf ${side ? '0 1 -1 0' : '1 0 0 1'} ${pt(x)} ${up(y)} Tm (${text}) Tj ET`,
    ),
  ].join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pt(storedWidth)} ${pt(storedHeight)}] /Rotate ${rotate} /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let source = '%PDF-1.4\n';
  const offsets = objects.map((body, index) => {
    const offset = source.length;
    source += `${index + 1} 0 obj\n${body}\nendobj\n`;
    return `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  const start = source.length;
  source += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.join('')}`;
  source += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return new TextEncoder().encode(source);
}

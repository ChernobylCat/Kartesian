import { describe, it, expect } from 'vitest';
import {
  normalizePlaceholderKey,
  deduplicateCandidates,
  applyFieldCandidates,
  multiplyTransform,
  convertPdfRectToCanvas,
  scanPdfDocument,
} from '@/infrastructure/pdf/field-detector';
import type { Candidate } from '@/application/ports';
import type { LegacyDocument } from '@/domain/document/schema';
import { DETECTOR_SPACE } from '@/domain/document/background';
import { linePdf, type LineForm, type Quad } from '../support/line-pdf';

/** Scans a form given in millimetres and returns its candidates in millimetres. */
async function scanForm(form: LineForm) {
  const { getDocument, OPS } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = getDocument({ data: linePdf(form), verbosity: 0, useSystemFonts: false });
  try {
    const candidates = await scanPdfDocument(await task.promise, { ops: OPS });
    return candidates.map(({ label, source, x, y, width, height }) => ({
      label,
      source,
      left: (x * form.width) / DETECTOR_SPACE.width,
      right: ((x + width) * form.width) / DETECTOR_SPACE.width,
      top: (y * form.height) / DETECTOR_SPACE.height,
      bottom: ((y + height) * form.height) / DETECTOR_SPACE.height,
    }));
  } finally {
    await task.destroy();
  }
}

describe('field-detector (native TypeScript)', () => {
  it('normalizes placeholder keys properly', () => {
    expect(normalizePlaceholderKey('Nama Lengkap:')).toBe('nama_lengkap');
    expect(normalizePlaceholderKey('  Tanda Tangan  ')).toBe('tanda_tangan');
    expect(normalizePlaceholderKey('NIK / Paspor (WNA)')).toBe('nik_paspor_wna');
    expect(normalizePlaceholderKey('   ')).toBe('field');
    expect(normalizePlaceholderKey('', 'custom_fallback')).toBe('custom_fallback');
  });

  it('multiplies 2D affine transform matrices correctly', () => {
    const identity = [1, 0, 0, 1, 0, 0];
    const translation = [1, 0, 0, 1, 50, 100];
    const result = multiplyTransform(identity, translation);
    expect(result).toEqual([1, 0, 0, 1, 50, 100]);
  });

  it('converts PDF rect to canvas rect using viewport', () => {
    const mockViewport = {
      width: 1000,
      height: 1500,
      convertToViewportPoint(x: number, y: number): [number, number] {
        return [x * 2, y * 2];
      },
    };
    const rect = convertPdfRectToCanvas([10, 20, 110, 120], mockViewport);
    expect(rect).not.toBeNull();
    if (rect) {
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.y).toBeGreaterThanOrEqual(0);
      expect(rect.width).toBeGreaterThan(0);
      expect(rect.height).toBeGreaterThan(0);
    }
  });

  it('deduplicates overlapping candidates respecting source priority', () => {
    const candidates: Candidate[] = [
      {
        id: '1',
        pageNumber: 1,
        source: 'vector-line',
        label: 'Nama',
        key: 'nama',
        placeholder: '{{nama}}',
        x: 20,
        y: 50,
        width: 60,
        height: 6,
        confidence: 0.8,
      },
      {
        id: '2',
        pageNumber: 1,
        source: 'acroform', // higher priority than vector-line
        label: 'Nama Pemohon',
        key: 'nama_pemohon',
        placeholder: '{{nama_pemohon}}',
        x: 20.5,
        y: 50.2,
        width: 59.5,
        height: 6,
        confidence: 0.99,
      },
      {
        id: '3',
        pageNumber: 1,
        source: 'vector-line',
        label: 'Alamat',
        key: 'alamat',
        placeholder: '{{alamat}}',
        x: 20,
        y: 100,
        width: 80,
        height: 10,
        confidence: 0.85,
      },
    ];

    const deduplicated = deduplicateCandidates(candidates);
    expect(deduplicated).toHaveLength(2);
    // The acroform candidate should win over vector-line
    expect(deduplicated[0]?.source).toBe('acroform');
    expect(deduplicated[1]?.key).toBe('alamat');
  });

  it('applies field candidates cleanly to document data without duplicate pollution', () => {
    const doc: LegacyDocument = [
      {
        title: 'Dokumen Uji',
        pages: [
          {
            page_number: 1,
            items: [],
          },
        ],
      },
    ];

    const candidates: Candidate[] = [
      {
        id: 'cand-1',
        pageNumber: 1,
        source: 'table-cell',
        label: 'Nomor Kontrak',
        key: 'nomor_kontrak',
        placeholder: '{{nomor_kontrak}}',
        x: 30,
        y: 40,
        width: 50,
        height: 8,
        confidence: 0.9,
      },
    ];

    const result = applyFieldCandidates(doc, candidates);
    expect(result.addedCount).toBe(1);
    expect(result.appliedCandidateIds).toContain('cand-1');
    expect(result.data[0]?.pages[0]?.items).toHaveLength(1);
    expect(result.data[0]?.pages[0]?.items[0]?.text).toBe('{{nomor_kontrak}}');

    // Applying same candidate again should not duplicate
    const reapply = applyFieldCandidates(result.data, candidates);
    expect(reapply.addedCount).toBe(0);
    expect(reapply.data[0]?.pages[0]?.items).toHaveLength(1);
  });
});

describe('fill-in lines on real vector PDFs', () => {
  const A5_LANDSCAPE = { width: 210, height: 148 };
  const A4 = { width: 210, height: 297 };
  const ROWS = [
    { label: 'Telah terima dari', baseline: 41.4, line: 47 },
    { label: 'Uang sejumlah', baseline: 55.4, line: 61 },
    { label: 'Untuk pembayaran', baseline: 69.4, line: 75 },
  ];
  const texts = ROWS.map((row) => ({ text: row.label, x: 14, y: row.baseline }));
  const lines = ROWS.map(({ line }): Quad => [14, line, 196, line]);
  const receipt = { ...A5_LANDSCAPE, texts, paths: lines.map((line) => [line]) };

  it.each([
    ['one path per line', receipt],
    ['all lines in one path', { ...receipt, paths: [lines] }],
  ])('finds the rows of an A5 landscape receipt drawn with %s', async (_, form) => {
    const found = await scanForm(form);
    expect(found.map((field) => field.label)).toEqual(ROWS.map((row) => row.label));
    found.forEach((field, index) => {
      const row = ROWS[index]!;
      expect(field.source).toBe('vector-line');
      // Right of the label (the longest ends at 46 mm), up to the end of the line.
      expect(field.left).toBeGreaterThan(36);
      expect(field.left).toBeLessThan(62);
      expect(field.right).toBeCloseTo(196, 0);
      // On the row of the label, down to the line, clear of the row above.
      expect(field.top).toBeGreaterThan(row.line - 14);
      expect(field.top).toBeLessThan(row.baseline - 3);
      expect(Math.abs(field.bottom - row.line)).toBeLessThan(1.5);
    });
  });

  it('keeps the title rule and a row of printed choices out of the results', async () => {
    const found = await scanForm({
      ...receipt,
      texts: [
        ...texts,
        { text: 'KWITANSI', x: 14, y: 26, size: 24 },
        { text: 'Cara bayar', x: 14, y: 83.4 },
        { text: 'Tunai', x: 69, y: 83.4 },
        { text: 'Transfer', x: 101, y: 83.4 },
      ],
      paths: [[[14, 33, 196, 33]], ...receipt.paths, [[14, 89, 196, 89]]],
    });
    expect(found.map((field) => field.label)).toEqual(ROWS.map((row) => row.label));
  });

  it('does not take the address above a letterhead rule for a label', async () => {
    const found = await scanForm({
      ...A5_LANDSCAPE,
      texts: [
        { text: 'Yayasan Pendidikan Contoh', x: 14, y: 20, size: 14 },
        { text: 'Jalan Merdeka 10, Bandung', x: 14, y: 26, size: 9 },
      ],
      paths: [[[14, 31, 196, 31]]],
    });
    expect(found).toEqual([]);
  });

  it('separates lines and boxes that share one path on any paper size', async () => {
    const labels = ['Nama', 'Alamat', 'Pekerjaan'];
    const form = {
      ...A4,
      texts: labels.map((text, index) => ({ text, x: 15, y: 40 + index * 10 })),
    };
    const asLines = await scanForm({
      ...form,
      paths: [labels.map((_, index) => [50, 41 + index * 10, 195, 41 + index * 10])],
    });
    expect(asLines.map(({ label, source }) => [label, source])).toEqual(
      labels.map((label) => [label, 'vector-line']),
    );
    const asBoxes = await scanForm({
      ...form,
      paths: [],
      boxes: [labels.map((_, index) => [50, 35 + index * 10, 145, 7])],
    });
    expect(asBoxes.map(({ label, source }) => [label, source])).toEqual(
      labels.map((label) => [label, 'vector-box']),
    );
  });

  it('still reads a box that is drawn from separate strokes as one box', async () => {
    const dividers = Array.from({ length: 17 }, (_, index) => 50 + index * 5);
    const found = await scanForm({
      ...A4,
      texts: [{ text: 'NIK', x: 15, y: 41 }],
      paths: [[[50, 36, 130, 36], [50, 43, 130, 43], ...dividers.map((x): Quad => [x, 36, x, 43])]],
    });
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ label: 'NIK', source: 'vector-box' });
  });

  it('does not turn the rows of a data table in one path into fields', async () => {
    const rows = Array.from({ length: 8 }, (_, index) => 48 + index * 8);
    const found = await scanForm({
      ...A4,
      texts: rows.flatMap((y) => [
        { text: 'Barang contoh', x: 32, y: y - 2.5 },
        { text: 'Rp 10.000', x: 120, y: y - 2.5 },
      ]),
      paths: [[40, ...rows].map((y) => [15, y, 195, y])],
    });
    expect(found).toEqual([]);
  });

  it('does not count the lines of one path as a crowded page', async () => {
    const labels = ['Nama', 'Alamat', 'Pekerjaan', 'Agama'];
    const found = await scanForm({
      ...A4,
      texts: labels.map((text, index) => ({ text, x: 15, y: 12 + index * 7 })),
      paths: [
        ...labels.map((_, index): Quad[] => [[50, 13 + index * 7, 195, 13 + index * 7]]),
        // A grid without outer sides, as on squared paper.
        [
          ...Array.from({ length: 12 }, (_, index): Quad => [
            15,
            40 + index * 5,
            195,
            40 + index * 5,
          ]),
          ...Array.from({ length: 24 }, (_, index): Quad => [
            20 + index * 7,
            40,
            20 + index * 7,
            95,
          ]),
        ],
      ],
    });
    expect(found.map((field) => field.label)).toEqual(labels);
  });

  it('starts the value after a label that stands on its line', async () => {
    const rows = [40, 47, 54];
    const found = await scanForm({
      ...A4,
      texts: rows.flatMap((y, index) => [
        { text: ['Nama', 'Alamat', 'Pekerjaan'][index]!, x: 15, y },
        { text: ':', x: 45, y },
      ]),
      paths: rows.map((y) => [[15, y + 1.2, 195, y + 1.2]]),
    });
    expect(found.map((field) => field.label)).toEqual(['Nama', 'Alamat', 'Pekerjaan']);
    found.forEach((field) => {
      expect(field.left).toBeGreaterThan(46);
      expect(field.right).toBeCloseTo(195, 0);
    });
  });
});

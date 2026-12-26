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

  it.each([90, 180, 270] as const)(
    'reads a page stored with /Rotate %i as shown',
    async (rotate) => {
      const upright = await scanForm(receipt);
      const turned = await scanForm({ ...receipt, rotate });
      expect(turned.map(({ label, source }) => [label, source])).toEqual(
        ROWS.map((row) => [row.label, 'vector-line']),
      );
      turned.forEach((field, index) => {
        for (const side of ['left', 'right', 'top', 'bottom'] as const)
          expect(Math.abs(field[side] - upright[index]![side])).toBeLessThan(0.2);
      });
    },
  );

  it('does not read text along the side of the page as the label of a line', async () => {
    const side = { text: 'Lembar arsip untuk bank', x: 9, y: 80, turn: 90 as const };
    const lines = [40, 50, 60].map((y): Quad[] => [[15, y, 195, y]]);
    expect(await scanForm({ ...A4, texts: [side], paths: lines })).toEqual([]);
  });

  // Short and long labels, so that the label of the next row can be closer than the right one.
  const LABELS = [
    ...['Nama', 'Tanggal lahir', 'NIK', 'Alamat tempat tinggal', 'RT / RW', 'Kelurahan'],
    ...['Kota', 'Nomor telepon rumah', 'Email', 'Pendidikan terakhir', 'Agama', 'Pekerjaan'],
    ...['Hobi', 'Nomor kartu keluarga', 'Suku', 'Status perkawinan'],
  ];
  const COLUMNS = [
    { name: 'ayah', text: 17, from: 57, to: 102 },
    { name: 'ibu', text: 112, from: 150, to: 195 },
  ];

  describe('on a page with 30 or more shapes', () => {
    /** Two columns of 16 fill-in lines, each with its label on the left. */
    function crowdedForm({ pitch = 7.5, drop = 1, value = '' } = {}) {
      const rows = COLUMNS.flatMap(({ name, text, from, to }) =>
        LABELS.map((label, index) => ({
          label: `${label} ${name}`,
          text,
          from,
          to,
          baseline: 30 + index * pitch,
          line: 30 + index * pitch + drop,
        })),
      );
      return {
        rows,
        form: {
          ...A4,
          texts: rows.flatMap(({ label, text, from, baseline }) => [
            { text: label, x: text, y: baseline, size: 8 },
            ...(value ? [{ text: value, x: from + 2, y: baseline, size: 8 }] : []),
          ]),
          paths: rows.map(({ from, to, line }): Quad[] => [[from, line, to, line]]),
        },
      };
    }

    it.each([
      ['7.5 mm apart', {}],
      ['6 mm apart', { pitch: 6 }],
      ['2 mm under the text', { drop: 2 }],
      ['with a currency on the line', { value: 'Rp' }],
    ])('finds fill-in lines %s', async (_, layout) => {
      const { rows, form } = crowdedForm(layout);
      const found = await scanForm(form);
      expect(found).toHaveLength(rows.length);
      rows.forEach((row) => {
        const field = found.find(({ label }) => label === row.label);
        expect(field, row.label).toBeDefined();
        expect(field!.source).toBe('vector-line');
        expect(Math.abs(field!.left - row.from)).toBeLessThan(0.5);
        expect(Math.abs(field!.right - row.to)).toBeLessThan(0.5);
        expect(Math.abs(field!.bottom - row.line)).toBeLessThan(1.5);
      });
    });

    it('skips lines that already hold a value', async () => {
      expect(await scanForm(crowdedForm({ value: 'Budi' }).form)).toEqual([]);
    });

    const ROW_LINES = Array.from({ length: 35 }, (_, index) => 30 + index * 7);

    it.each([
      [
        'filled',
        (y: number) => [
          { text: 'Barang contoh', x: 18, y },
          { text: 'Rp 10.000', x: 120, y },
        ],
      ],
      ['with one filled column', (y: number) => [{ text: 'Barang contoh', x: 18, y }]],
      ['blank, with row numbers on the left', (y: number) => [{ text: '7.', x: 8, y }]],
    ])('does not turn the row lines of a data table into fields: %s', async (_, cells) => {
      const found = await scanForm({
        ...A4,
        texts: ROW_LINES.slice(1).flatMap((y) => cells(y - 2)),
        paths: ROW_LINES.map((y) => [[15, y, 195, y]]),
      });
      expect(found).toEqual([]);
    });

    it.each([
      ['next to a filled cell', 15, [{ text: 'Barang contoh', x: 72 }]],
      [
        'after a row title and a filled cell',
        80,
        [
          { text: 'Kayu', x: 68 },
          { text: 'buah', x: 84 },
        ],
      ],
    ])('does not turn a blank table cell into a field %s', async (_, from, cells) => {
      // Each cell has a line of its own, and the rows are too high to be paired as table cells.
      const lines = Array.from({ length: 16 }, (_, index) => 30 + index * 14.5);
      const found = await scanForm({
        ...A4,
        texts: lines.slice(1, -1).flatMap((y) => cells.map((cell) => ({ ...cell, y: y - 2 }))),
        paths: lines.flatMap((y): Quad[][] => [[[from, y, 100, y]], [[104, y, 195, y]]]),
      });
      expect(found).toEqual([]);
    });
  });

  describe('with boxes next to each other', () => {
    type Row = { label: string; box: Quad };

    /** Every box is found once, under its own label and in its own place. */
    async function expectBoxes(form: LineForm, rows: Row[]) {
      const found = await scanForm(form);
      expect(found).toHaveLength(rows.length);
      rows.forEach(({ label, box: [x, y, width, height] }) => {
        const field = found.find((entry) => entry.label === label);
        expect(field, label).toBeDefined();
        expect(field!.source).toBe('vector-box');
        expect(Math.abs(field!.left - x)).toBeLessThan(0.5);
        expect(Math.abs(field!.right - (x + width))).toBeLessThan(0.5);
        expect(Math.abs(field!.top - y)).toBeLessThan(0.5);
        expect(Math.abs(field!.bottom - (y + height))).toBeLessThan(0.5);
      });
    }

    /** Two columns of fill-in boxes, each with its label on the left. */
    function boxForm({ perColumn = 12, pitch = 7.5, value = '' } = {}) {
      const rows = COLUMNS.flatMap(({ name, text, from, to }) =>
        LABELS.slice(0, perColumn).map((label, index) => ({
          label: `${label} ${name}`,
          text,
          baseline: 30 + index * pitch,
          box: [from, 26 + index * pitch, to - from, 5.5] as Quad,
        })),
      );
      const form: LineForm = {
        ...A4,
        texts: rows.flatMap(({ label, text, baseline, box }) => [
          { text: label, x: text, y: baseline, size: 8 },
          ...(value ? [{ text: value, x: box[0] + 2, y: baseline, size: 8 }] : []),
        ]),
        paths: [],
        boxes: rows.map(({ box }) => [box]),
      };
      return { rows, form };
    }

    it.each([
      ['16 boxes', { perColumn: 8 }],
      ['24 boxes', {}],
      ['32 boxes', { perColumn: 16 }],
      ['32 boxes, 6 mm apart', { perColumn: 16, pitch: 6 }],
      ['24 boxes with a currency in them', { value: 'Rp' }],
    ])('finds two columns with %s', async (_, layout) => {
      const { rows, form } = boxForm(layout);
      await expectBoxes(form, rows);
    });

    it('takes the label and not the currency between the label and the box', async () => {
      const { rows, form } = boxForm({ perColumn: 16 });
      // Longer labels end so close to the currency that they are read as one text with it.
      const short = rows.filter(({ label }) => label.length <= 20);
      expect(short.length).toBeGreaterThanOrEqual(20);
      await expectBoxes(
        {
          ...form,
          texts: short.flatMap(({ label, text, baseline, box }) => [
            { text: label, x: text, y: baseline, size: 8 },
            { text: 'Rp', x: box[0] - 5, y: baseline, size: 8 },
          ]),
          boxes: short.map(({ box }) => [box]),
        },
        short,
      );
    });

    it.each([1, 10])('finds three labelled boxes on a row, %i rows', async (count) => {
      const rows = Array.from({ length: count }, (_, index) => 30 + index * 9).flatMap((y, index) =>
        [
          { label: 'RT', text: 15, from: 35 },
          { label: 'RW', text: 75, from: 95 },
          { label: 'Kode pos', text: 135, from: 160 },
        ].map(({ label, text, from }) => ({
          label: `${label} ${'ABCDEFGHIJ'[index]}`,
          text: { text: `${label} ${'ABCDEFGHIJ'[index]}`, x: text, y, size: 9 },
          box: [from, y - 4.5, 30, 6] as Quad,
        })),
      );
      await expectBoxes(
        { ...A4, texts: rows.map(({ text }) => text), paths: [], boxes: rows.map((r) => [r.box]) },
        rows,
      );
    });

    it('skips a box that already holds a value, but not the box next to it', async () => {
      const { rows, form } = boxForm();
      const filled = rows.filter((_, index) => index % 3 === 0);
      await expectBoxes(
        {
          ...form,
          texts: [
            ...form.texts,
            ...filled.map(({ box, baseline }) => ({
              text: 'Contoh isian',
              x: box[0] + 2,
              y: baseline,
              size: 8,
            })),
          ],
        },
        rows.filter((row) => !filled.includes(row)),
      );
    });

    // A cost table: the number and unit columns are narrower than any fill-in box.
    const CELLS = [
      { x: 15, width: 10, text: '7.' },
      { x: 25, width: 60, text: 'Semen putih' },
      { x: 85, width: 20, text: '12' },
      { x: 105, width: 12, text: 'kg' },
      { x: 117, width: 38, text: 'Rp 10.000' },
      { x: 155, width: 40, text: 'Rp 120.000' },
    ];
    const TABLE_ROWS = Array.from({ length: 16 }, (_, index) => 40 + index * 7);

    /** A data table with a box per cell; `blank` columns are empty, `open` columns have no box. */
    function cellTable({
      blank = [],
      open = [],
      gap = 0,
    }: {
      blank?: number[];
      open?: number[];
      gap?: number;
    }): LineForm {
      return {
        ...A4,
        texts: TABLE_ROWS.flatMap((y) =>
          CELLS.filter((_, index) => !blank.includes(index)).map(({ x, text }) => ({
            text,
            x: x + 1.5,
            y: y + 4.8,
            size: 9,
          })),
        ),
        paths: [],
        boxes: TABLE_ROWS.flatMap((y) =>
          CELLS.filter((_, index) => !open.includes(index)).map(({ x, width }): Quad[] => [
            [x, y, width - gap, 7 - gap],
          ]),
        ),
      };
    }

    it.each([
      ['filled', {}],
      ['filled, with space between the cells', { gap: 1 }],
      ['with blank price columns', { blank: [4, 5] }],
      ['with blank price columns and space between the cells', { blank: [4, 5], gap: 1 }],
      ['with a blank column on both sides of the unit', { blank: [2, 4] }],
      ['with row titles outside the cells', { blank: [2, 3, 4, 5], open: [0, 1] }],
      ['with row titles and units outside the cells', { blank: [2, 4, 5], open: [0, 1, 3] }],
    ])('does not turn the cells of a data table into fields: %s', async (_, table) => {
      expect(await scanForm(cellTable(table))).toEqual([]);
    });

    it('does not turn the shaded cells of a table with ruled columns into fields', async () => {
      const shaded = [2, 4];
      const table = cellTable({ blank: shaded, open: [0, 1, 3, 5] });
      const found = await scanForm({
        ...table,
        paths: [15, 25, 85, 105, 117, 155, 195].map((x) => [[x, 40, x, 40 + 16 * 7]]),
      });
      expect(found).toEqual([]);
    });
  });
});

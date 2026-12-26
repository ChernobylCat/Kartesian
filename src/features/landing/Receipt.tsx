import type { CSSProperties } from 'react';
import { codeShapes } from '@/domain/document/codes';
import { fillPlaceholders } from '@/domain/merge/placeholders';
import type { Locale } from '@/i18n/core';
import type { ReceiptCopy } from './content';

/*
 * The example form: a pre-printed receipt (A5 landscape, 210 × 148 mm) drawn in millimetres, so
 * one SVG unit is one millimetre. It is printed with two plates: the form in red, the data in
 * black. Values are filled by the editor's own merge code, and the QR and barcode are drawn by
 * its own code generator, so what the page shows is what the editor prints.
 */
export type ReceiptExtras = { check: boolean; qr: boolean; barcode: boolean };
export const DEFAULT_EXTRAS: ReceiptExtras = { check: true, qr: true, barcode: false };

type Box = [x: number, y: number, width: number, height: number];
type Field = keyof ReceiptCopy['fields'];

/** Where each value may go, the baseline it is printed on, and its largest type size. */
const FIELDS: Record<Field, { box: Box; x: number; y: number; size: number }> = {
  number: { box: [138, 18.6, 58, 8.6], x: 140, y: 25, size: 5 },
  from: { box: [60, 35, 136, 9.6], x: 62, y: 41.6, size: 5 },
  sum: { box: [60, 49, 136, 9.6], x: 62, y: 55.4, size: 4.6 },
  purpose: { box: [60, 63, 136, 9.6], x: 62, y: 69.6, size: 5 },
  amount: { box: [12, 103, 114, 17], x: 14, y: 116, size: 14 },
  date: { box: [128, 94, 68, 8.6], x: 130, y: 100, size: 4.6 },
};
const FIELD_ORDER = Object.keys(FIELDS) as Field[];
/** A long amount in words takes two lines of this size in the same row. */
const SUM_LINES = { y: 52.6, leading: 5.6, size: 4.2 };
const QR: Box = [176, 113.6, 20, 20];
/** Starts left of the margin by its quiet zone, so the first bar lines up with the amount. */
const BARCODE: Box = [7.9, 124, 70, 10];
/** Tick boxes for the way of paying; the first one is ticked. */
const TICKS = [62, 94];
const TICK_Y = 79.9;
/** The hairlines under the four rows. */
const ROWS = [47, 61, 75, 89];

/** JetBrains Mono advances 0.6 em per character. */
const ADVANCE = 0.6;
/** "Shrink to fit": the largest size at which the text still fits the width. */
const shrink = (text: string, size: number, width: number) =>
  Math.min(size, width / (Math.max(1, text.length) * ADVANCE));

/** Splits a long amount in words over two lines, as close to the middle as a space allows. */
function halves(text: string): string[] {
  const middle = text.length / 2;
  const spaces = [...text.matchAll(/ /g)].map((match) => match.index);
  const at = spaces.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
  return at === undefined ? [text] : [text.slice(0, at), text.slice(at + 1)];
}

/** One path for all bars of a code; far smaller than a rectangle per module. */
export function codePath(kind: 'qr' | 'barcode', value: string, width: number, height: number) {
  const [shape] = codeShapes(kind, value, 'code128', width, height, '#000');
  if (shape?.kind !== 'bars') return '';
  const n = (number: number) => Number(number.toFixed(3));
  return shape.bars
    .map((bar) => `M${n(bar.x)} ${n(bar.y)}h${n(bar.width)}v${n(bar.height)}h${-n(bar.width)}z`)
    .join('');
}

function RegistrationMarks({ className }: { className: string }) {
  return (
    <g className={className}>
      {[3.6, 144.4].map((y) => (
        <g key={y}>
          <circle cx="105" cy={y} r="1.4" />
          <path d={`M102.4 ${y}h5.2M105 ${y - 2.6}v5.2`} />
        </g>
      ))}
    </g>
  );
}

function Form({ copy }: { copy: ReceiptCopy }) {
  return (
    <>
      <g className="rc-rules">
        <path d="M14 33h182" strokeWidth="1.2" />
        {ROWS.map((y) => (
          <path key={y} d={`M14 ${y}h182`} />
        ))}
        {TICKS.map((x) => (
          <rect key={x} x={x} y={TICK_Y} width="4.4" height="4.4" strokeWidth="0.4" />
        ))}
        <path d="M130 128h38" />
      </g>
      <RegistrationMarks className="rc-marks" />
      <text className="rc-title" x="13" y="25.4">
        {copy.title}
      </text>
      <g className="rc-labels">
        <text x="130" y="25">
          {copy.number}
        </text>
        <text x="14" y="41.4">
          {copy.from}
        </text>
        <text x="14" y="55.4">
          {copy.sum}
        </text>
        <text x="14" y="69.4">
          {copy.purpose}
        </text>
        <text x="14" y="83.4">
          {copy.method}
        </text>
        {copy.ways.map((way, index) => (
          <text key={way} x={TICKS[index]! + 7} y="83.4">
            {way}
          </text>
        ))}
        <text x="14" y="100">
          {copy.amount}
        </text>
        <text x="130" y="133.6">
          {copy.receiver}
        </text>
      </g>
    </>
  );
}

/** The detected fields, each holding its placeholder. */
function Fields({ copy }: { copy: ReceiptCopy }) {
  const boxes: [string, Box][] = [
    ...FIELD_ORDER.map((field): [string, Box] => [copy.fields[field], FIELDS[field].box]),
    ['QR', QR],
  ];
  return (
    <g className="rc-fields">
      {boxes.map(([text, [x, y, width, height]]) => (
        <g key={text}>
          <rect x={x} y={y} width={width} height={height} />
          <text x={x + 3} y={y + height / 2 + 1.4} fontSize={shrink(text, 4, width - 6)}>
            {text}
          </text>
        </g>
      ))}
    </g>
  );
}

function Data({
  copy,
  locale,
  row,
  extras,
}: {
  copy: ReceiptCopy;
  locale: Locale;
  row: Record<string, string>;
  extras: ReceiptExtras;
}) {
  const text = (field: Field) => fillPlaceholders(copy.fields[field], row, locale).text;
  const number = text('number');
  return (
    <>
      <RegistrationMarks className="rc-marks" />
      {FIELD_ORDER.map((field) => {
        const { box, x, y, size } = FIELDS[field];
        const value = text(field);
        const width = box[0] + box[2] - x;
        if (field === 'sum' && value.length * size * ADVANCE > width) {
          const lines = halves(value);
          const longest = lines.reduce((a, b) => (a.length > b.length ? a : b));
          return lines.map((line, index) => (
            <text
              key={index}
              x={x}
              y={SUM_LINES.y + index * SUM_LINES.leading}
              fontSize={shrink(longest, SUM_LINES.size, width)}
            >
              {line}
            </text>
          ));
        }
        return (
          <text key={field} x={x} y={y} fontSize={shrink(value, size, width)}>
            {value}
          </text>
        );
      })}
      {extras.check && (
        <path
          className="rc-tick"
          d={`M${TICKS[0]! + 0.9} ${TICK_Y + 2}l1.4 1.6 3 -4.2`}
          pathLength={1}
        />
      )}
      {extras.qr && (
        <path
          transform={`translate(${QR[0]} ${QR[1]})`}
          d={codePath('qr', `${number} | ${text('from')} | ${text('amount')}`, QR[2], QR[3])}
        />
      )}
      {extras.barcode && (
        <path
          transform={`translate(${BARCODE[0]} ${BARCODE[1]})`}
          d={codePath('barcode', number, BARCODE[2], BARCODE[3])}
        />
      )}
    </>
  );
}

export default function Receipt({
  copy,
  locale,
  mode,
  label,
  row = copy.example,
  offset = [0, 0],
  extras = DEFAULT_EXTRAS,
}: {
  copy: ReceiptCopy;
  locale: Locale;
  /** The empty form, the form with its fields marked, or the filled form. */
  mode: 'form' | 'fields' | 'print';
  /** Accessible description of the picture. */
  label: string;
  row?: Record<string, string>;
  /** Printer offset in millimetres: how far the data plate is off register. */
  offset?: [number, number];
  extras?: ReceiptExtras;
}) {
  return (
    <svg className="rc" viewBox="0 0 210 148" role="img" aria-label={label}>
      <Form copy={copy} />
      {mode === 'fields' && <Fields copy={copy} />}
      {mode === 'print' && (
        <g
          className="rc-data"
          style={{ '--dx': `${offset[0]}px`, '--dy': `${offset[1]}px` } as CSSProperties}
        >
          <g>
            <Data copy={copy} locale={locale} row={row} extras={extras} />
          </g>
        </g>
      )}
    </svg>
  );
}

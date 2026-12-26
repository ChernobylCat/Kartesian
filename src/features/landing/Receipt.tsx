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
  number: { box: [152, 19, 44, 8.4], x: 154, y: 25.2, size: 4.6 },
  from: { box: [62, 41, 134, 8.6], x: 64, y: 47.6, size: 4.6 },
  sum: { box: [62, 56, 134, 13], x: 65, y: 64, size: 3.7 },
  purpose: { box: [62, 74, 134, 8.6], x: 64, y: 80.6, size: 4.6 },
  amount: { box: [14, 104, 80, 22], x: 19, y: 118, size: 7.6 },
  date: { box: [124, 98, 72, 8.6], x: 126, y: 104.6, size: 4.2 },
};
const FIELD_ORDER = Object.keys(FIELDS) as Field[];
const QR: Box = [98, 104, 22, 22];
const BARCODE: Box = [14, 128.4, 80, 9.4];
/** Tick boxes for the way of paying; the first one is ticked. */
const TICKS = [62, 94];
const TICK_Y = 87;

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

function Form({ copy, dots }: { copy: ReceiptCopy; dots: string }) {
  return (
    <>
      <defs>
        <pattern id={dots} width="1.7" height="1.7" patternUnits="userSpaceOnUse">
          <circle className="rc-dot" cx="0.85" cy="0.85" r="0.34" />
        </pattern>
      </defs>
      <g className="rc-rules">
        <rect x="7" y="7" width="196" height="134" strokeWidth="1.1" />
        <path d="M7 34h196" strokeWidth="0.5" />
        <path className="rc-dotted" d="M152 26.5h44M62 49h134M62 82h134M124 106h72" />
        {TICKS.map((x) => (
          <rect key={x} x={x} y={TICK_Y} width="4.6" height="4.6" strokeWidth="0.5" />
        ))}
        <rect x="14" y="104" width="80" height="22" strokeWidth="1.1" />
        <path d="M138 132h44" strokeWidth="0.35" />
      </g>
      <RegistrationMarks className="rc-marks" />
      <rect x="62" y="56" width="134" height="13" fill={`url(#${dots})`} />
      <text className="rc-title" x="14" y="28.4">
        {copy.title}
      </text>
      <g className="rc-labels">
        <text x="140" y="25.4">
          {copy.number}
        </text>
        <text x="14" y="47.6">
          {copy.from}
        </text>
        <text x="14" y="63.8">
          {copy.sum}
        </text>
        <text x="14" y="80.6">
          {copy.purpose}
        </text>
        {copy.ways.map((way, index) => (
          <text key={way} x={TICKS[index]! + 7} y={TICK_Y + 3.6}>
            {way}
          </text>
        ))}
        <text x="14" y="100.8">
          {copy.amount}
        </text>
        <text x="160" y="112" textAnchor="middle">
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
        const width = box[0] + box[2] - x - 2;
        if (field === 'sum' && value.length * size * ADVANCE > width) {
          const lines = halves(value);
          const longest = lines.reduce((a, b) => (a.length > b.length ? a : b));
          return lines.map((line, index) => (
            <text key={index} x={x} y={61.4 + index * 5} fontSize={shrink(longest, 3.4, width)}>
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
          d={`M${TICKS[0]! + 0.9} ${TICK_Y + 2.1}l1.5 1.7 3.2 -4.4`}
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
  id,
  mode,
  label,
  row = copy.example,
  offset = [0, 0],
  extras = DEFAULT_EXTRAS,
}: {
  copy: ReceiptCopy;
  locale: Locale;
  /** Prefix for the SVG ids, unique per receipt on the page. */
  id: string;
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
      <Form copy={copy} dots={`${id}-dots`} />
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

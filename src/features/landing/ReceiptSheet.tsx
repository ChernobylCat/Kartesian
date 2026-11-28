import type { CSSProperties } from 'react';
import { fillPlaceholders } from '@/domain/merge/placeholders';
import type { Locale } from '@/i18n/core';
import type { ReceiptCopy } from './content';

/*
 * A pre-printed receipt (A5 landscape, 210 × 148 mm) drawn in millimetres: one SVG unit is
 * one millimetre, so an offset of 0.1 here is 0.1 mm on the form. The form layer stays put;
 * each CSV row is a separate ink layer that the page moves into register (see landing.css).
 */
export const RECEIPT_ROW_OFFSETS: [number, number][] = [
  [4.6, -3.2],
  [-3.8, 2.6],
  [2.9, 3.7],
];

type Field = keyof ReceiptCopy['fields'];

/** Field boxes (where a value may go) and the baseline its value is printed on. */
const FIELDS: Record<
  Field,
  { box: [number, number, number, number]; x: number; y: number; size: number }
> = {
  number: { box: [153, 18.5, 41, 7.5], x: 155, y: 23.6, size: 4 },
  from: { box: [64, 38.6, 130, 7.6], x: 66, y: 44, size: 4.4 },
  sum: { box: [64, 54.5, 130, 10.5], x: 67, y: 61.3, size: 3.5 },
  purpose: { box: [64, 75.6, 130, 7.6], x: 66, y: 81, size: 4 },
  amount: { box: [16, 110, 72, 16], x: 21, y: 120.4, size: 5.6 },
  date: { box: [126, 99.6, 68, 7.4], x: 128, y: 104.6, size: 3.8 },
};
const FIELD_ORDER: Field[] = ['number', 'from', 'sum', 'purpose', 'amount', 'date'];

/** Registration marks sit in the side margins; the ink layer carries its own copy. */
const MARKS: [number, number][] = [
  [4, 74],
  [206, 74],
];

/** Plex Mono advances 0.6 em; longer values are squeezed to the box, like "shrink to fit". */
function fit(text: string, size: number, width: number) {
  return text.length * size * 0.6 > width - 3 ? width - 3 : undefined;
}

function Mark({ x, y, className }: { x: number; y: number; className: string }) {
  return (
    <g className={className}>
      <circle cx={x} cy={y} r={1.6} />
      <path d={`M${x - 3} ${y}h6M${x} ${y - 3}v6`} />
    </g>
  );
}

function Value({ field, text }: { field: Field; text: string }) {
  const { x, y, size, box } = FIELDS[field];
  const length = fit(text, size, box[2] - (x - box[0]));
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      textLength={length}
      lengthAdjust={length ? 'spacingAndGlyphs' : undefined}
    >
      {text}
    </text>
  );
}

export default function ReceiptSheet({
  copy,
  locale,
  id,
  rows = copy.rows.length,
  fields = false,
}: {
  copy: ReceiptCopy;
  locale: Locale;
  /** Prefix for the SVG ids, unique per sheet on the page. */
  id: string;
  /** How many CSV rows to print as ink layers. */
  rows?: number;
  /** Also draw the detected fields with their placeholders (for "How it works"). */
  fields?: boolean;
}) {
  const hatch = `${id}-hatch`;
  const filled = copy.rows
    .slice(0, rows)
    .map(
      (row) =>
        Object.fromEntries(
          FIELD_ORDER.map((field) => [
            field,
            fillPlaceholders(copy.fields[field], row, locale).text,
          ]),
        ) as Record<Field, string>,
    );
  return (
    <div className="rs">
      <svg className="rs-svg" viewBox="0 0 210 148" aria-hidden="true" focusable="false">
        <defs>
          <pattern
            id={hatch}
            width="1.6"
            height="1.6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <path d="M0 0v1.6" className="rs-hatch" />
          </pattern>
        </defs>
        <rect className="rs-paper" width="210" height="148" />

        <g className="rs-form">
          <rect className="rs-rule" x="8" y="8" width="194" height="132" strokeWidth="0.6" />
          <rect
            className="rs-rule"
            x="9.6"
            y="9.6"
            width="190.8"
            height="128.8"
            strokeWidth="0.2"
          />
          <text className="rs-title" x="16" y="25.5" fontSize="8.6">
            {copy.title}
          </text>
          <text className="rs-label" x="145" y="23.6" fontSize="3.4">
            {copy.number}
          </text>
          <path className="rs-dots" d="M153 25.2h41" />
          {(
            [
              [copy.from, 44, 'M64 45.6h130'],
              [copy.sum, 61.3, ''],
              [copy.purpose, 81, 'M64 82.6h130M64 92.6h130'],
            ] as const
          ).map(([label, y, line]) => (
            <g key={label}>
              <text className="rs-label" x="16" y={y} fontSize="3.6">
                {label}
              </text>
              <text className="rs-label" x="60.5" y={y} fontSize="3.6">
                :
              </text>
              {line && <path className="rs-dots" d={line} />}
            </g>
          ))}
          <rect x="64" y="54.5" width="130" height="10.5" fill={`url(#${hatch})`} />
          <rect className="rs-rule" x="64" y="54.5" width="130" height="10.5" strokeWidth="0.25" />
          <text className="rs-label" x="16" y="106.5" fontSize="3.2">
            {copy.amount}
          </text>
          <rect className="rs-rule" x="16" y="110" width="72" height="16" strokeWidth="0.8" />
          <path className="rs-dots" d="M126 106.2h68" />
          <text className="rs-label" x="160" y="113.5" fontSize="3.2" textAnchor="middle">
            {copy.receiver}
          </text>
          <path className="rs-rule" d="M137 133.2h46" strokeWidth="0.25" />
          <text className="rs-label" x="134.4" y="134" fontSize="3.6">
            (
          </text>
          <text className="rs-label" x="184.2" y="134" fontSize="3.6">
            )
          </text>
          {MARKS.map(([x, y]) => (
            <Mark key={x} x={x} y={y} className="rs-mark" />
          ))}
        </g>

        {fields && (
          <g className="rs-fields">
            {FIELD_ORDER.map((field) => {
              const [x, y, width, height] = FIELDS[field].box;
              return (
                <g key={field}>
                  <rect x={x} y={y} width={width} height={height} />
                  <text
                    x={x + 1.4}
                    y={y + height / 2 + 1.1}
                    fontSize="3"
                    textLength={fit(copy.fields[field], 3, width)}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {copy.fields[field]}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {filled.map((values, row) => {
          const [dx, dy] = RECEIPT_ROW_OFFSETS[row % RECEIPT_ROW_OFFSETS.length]!;
          return (
            <g
              key={row}
              className="rs-data"
              data-row={row}
              style={{ '--dx': dx, '--dy': dy } as CSSProperties}
            >
              {FIELD_ORDER.map((field) => (
                <Value key={field} field={field} text={values[field]} />
              ))}
              {MARKS.map(([x, y]) => (
                <Mark key={x} x={x} y={y} className="rs-mark rs-mark--ink" />
              ))}
            </g>
          );
        })}
      </svg>
      <img
        className="rs-stamp"
        src={copy.stamp}
        alt=""
        width={560}
        height={copy.stamp.includes('paid') ? 249 : 274}
        decoding="async"
      />
    </div>
  );
}

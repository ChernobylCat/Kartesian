'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { Icon } from '@phosphor-icons/react/dist/lib/types';
import { formatValue } from '@/domain/merge/placeholders';
import type { Locale } from '@/i18n/core';
import type { LandingCopy } from './content';
import {
  Barcode,
  Check,
  CheckSquare,
  CursorClick,
  Ink,
  Minus,
  Plus,
  QrCode,
  Undo,
  Warning,
} from './icons';
import Receipt, { DEFAULT_EXTRAS, type ReceiptExtras } from './Receipt';

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);

/** A whole number of rupiah, as the merge code expects it. */
const digits = (text: string) => text.replace(/\D/g, '').replace(/^0+/, '').slice(0, 10);

const LIMIT = 5;
const STEP = 0.5;

const TOOLS: [keyof ReceiptExtras, Icon][] = [
  ['check', CheckSquare],
  ['qr', QrCode],
  ['barcode', Barcode],
];

function Stepper({
  label,
  less,
  more,
  value,
  text,
  onChange,
}: {
  label: string;
  less: string;
  more: string;
  value: number;
  text: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  const button = (name: string, next: number, icon: ReactNode) => (
    <button
      type="button"
      aria-label={fill(name, { field: label })}
      aria-disabled={Math.abs(next) > LIMIT}
      onClick={() => Math.abs(next) <= LIMIT && onChange(next)}
    >
      {icon}
    </button>
  );
  return (
    <div className="lp-field" role="group" aria-labelledby={id}>
      <span className="lp-field-label" id={id}>
        {label}
      </span>
      <div className="lp-stepper">
        {button(less, value - STEP, <Minus size={16} weight="bold" aria-hidden="true" />)}
        {/* Not an <output>: the tag above already announces the offset. */}
        <span>{text}</span>
        {button(more, value + STEP, <Plus size={16} weight="bold" aria-hidden="true" />)}
      </div>
    </div>
  );
}

/** The hero: a receipt that visitors fill in, knock off register, and put back. */
export default function TryReceipt({
  copy,
  receipt,
  locale,
}: {
  copy: LandingCopy['try'];
  receipt: LandingCopy['receipt'];
  locale: Locale;
}) {
  const { inputs, example } = receipt;
  const initial = { name: example[inputs.name]!, amount: example[inputs.amount]! };
  const [values, setValues] = useState(initial);
  const [[x, y], setOffset] = useState<[number, number]>([0, 0]);
  const [extras, setExtras] = useState(DEFAULT_EXTRAS);
  const name = useRef<HTMLInputElement>(null);
  const amountInput = useRef<HTMLInputElement>(null);
  // The fields work before the scripts have loaded: take over what was typed until then.
  useEffect(() => {
    if (name.current && amountInput.current)
      setValues({ name: name.current.value, amount: digits(amountInput.current.value) });
  }, []);

  const mm = (value: number) => {
    const text = `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)}`;
    return locale === 'id' ? text.replace('.', ',') : text;
  };
  const aligned = x === 0 && y === 0;
  const amount = values.amount || '0';
  return (
    <div className="lp-try" role="group" aria-label={copy.group}>
      <div className="lp-try-head">
        <p className="lp-label">
          <CursorClick size={18} weight="bold" aria-hidden="true" />
          {copy.title}
        </p>
        <p className="lp-tag" data-tone={aligned ? 'ink' : 'primary'} role="status">
          {aligned ? (
            <Check size={14} weight="bold" aria-hidden="true" />
          ) : (
            <Warning size={14} weight="bold" aria-hidden="true" />
          )}
          {aligned ? copy.aligned : fill(copy.off, { x: mm(x), y: mm(y) })}
        </p>
      </div>
      <div className="lp-try-stage">
        <div className="lp-tools" role="group" aria-label={copy.tools}>
          {TOOLS.map(([key, icon]) => (
            <button
              key={key}
              type="button"
              aria-pressed={extras[key]}
              onClick={() => setExtras({ ...extras, [key]: !extras[key] })}
            >
              <Ink icon={icon} size={28} />
              {copy[key]}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setValues(initial);
              setOffset([0, 0]);
              setExtras(DEFAULT_EXTRAS);
            }}
          >
            <Undo size={28} aria-hidden="true" />
            {copy.reset}
          </button>
        </div>
        <Receipt
          copy={receipt}
          locale={locale}
          id="try"
          mode="print"
          label={fill(copy.figure, {
            name: values.name,
            amount: formatValue(amount, 'rupiah', locale),
          })}
          row={{ ...example, [inputs.name]: values.name, [inputs.amount]: amount }}
          offset={[x, y]}
          extras={extras}
        />
      </div>
      <div className="lp-try-controls">
        <label className="lp-field">
          <span className="lp-field-label">{copy.name}</span>
          <input
            ref={name}
            className="lp-input"
            value={values.name}
            maxLength={40}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => setValues({ ...values, name: event.target.value })}
          />
        </label>
        <label className="lp-field">
          <span className="lp-field-label">{copy.amount}</span>
          <input
            ref={amountInput}
            className="lp-input"
            value={values.amount}
            inputMode="numeric"
            autoComplete="off"
            onChange={(event) => setValues({ ...values, amount: digits(event.target.value) })}
          />
        </label>
        <Stepper
          label={copy.offsetX}
          less={copy.less}
          more={copy.more}
          value={x}
          text={mm(x)}
          onChange={(value) => setOffset([value, y])}
        />
        <Stepper
          label={copy.offsetY}
          less={copy.less}
          more={copy.more}
          value={y}
          text={mm(y)}
          onChange={(value) => setOffset([x, value])}
        />
      </div>
    </div>
  );
}

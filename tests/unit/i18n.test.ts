import { afterEach, describe, expect, it } from 'vitest';
import { id } from '@/i18n/messages/id';
import { en } from '@/i18n/messages/en';
import {
  DEFAULT_LOCALE,
  EARLIER_USE_KEYS,
  LOCALE_STORAGE_KEY,
  formatFixed,
  getLocale,
  initialLocale,
  setLocale,
  t,
  translate,
} from '@/i18n/core';
import { LEGACY_SETTINGS_KEY, LEGACY_THEME_KEY } from '@/infrastructure/serialization/settings';
import { decodeLegacy } from '@/domain/document/model';
import { execute } from '@/domain/document/commands';
import { paperLabel, presetPaper } from '@/domain/document/paper';
import { LANDING } from '@/features/landing/content';

/** Message parameters; `{{key}}` is literal example text for merge templates, not a parameter. */
const placeholders = (text: string) =>
  [...text.replace(/\{\{[^{}]*\}\}/g, '').matchAll(/\{(\w+)[^}]*\}/g)]
    .map((match) => match[1])
    .sort();

afterEach(() => setLocale('id'));

describe('dictionaries', () => {
  it('translate every key into English with the same parameters', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(id).sort());
    for (const key of Object.keys(id) as (keyof typeof id)[]) {
      expect(en[key].trim(), key).not.toBe('');
      expect([...new Set(placeholders(en[key]))], key).toEqual([...new Set(placeholders(id[key]))]);
    }
  });

  it('give the landing page the same structure in both languages', () => {
    const shape = (value: unknown): unknown =>
      Array.isArray(value)
        ? value.map(shape)
        : value && typeof value === 'object'
          ? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, shape(entry)]))
          : typeof value;
    // The example row names its columns in each language ({{nama}}, {{name}}).
    const withoutExample = (copy: typeof LANDING.id) => ({
      ...copy,
      receipt: { ...copy.receipt, example: Object.keys(copy.receipt.example).length },
    });
    expect(shape(withoutExample(LANDING.en))).toEqual(shape(withoutExample(LANDING.id)));
  });

  it('fills every placeholder of the landing receipt from its example row', async () => {
    const { placeholderKeys, normalizeKey } = await import('@/domain/merge/placeholders');
    for (const copy of Object.values(LANDING)) {
      const { fields, example, inputs } = copy.receipt;
      const keys = Object.values(fields).flatMap(placeholderKeys);
      const columns = Object.keys(example).map(normalizeKey);
      expect(columns).toEqual(expect.arrayContaining(keys));
      expect(columns).toEqual(expect.arrayContaining(Object.values(inputs)));
    }
  });
});

describe('translate', () => {
  it('fills parameters, formats numbers, and picks English plurals', () => {
    expect(translate('id', 'count.elements', { count: 1 })).toBe('1 elemen');
    expect(translate('en', 'count.elements', { count: 1 })).toBe('1 element');
    expect(translate('en', 'count.elements', { count: 5000 })).toBe('5,000 elements');
    expect(translate('id', 'count.elements', { count: 5000 })).toBe('5.000 elemen');
    expect(formatFixed(20, 1, 'id')).toBe('20,0');
    expect(formatFixed(20, 1, 'en')).toBe('20.0');
  });

  it('switches globally', () => {
    expect(getLocale()).toBe('id');
    expect(t('save.saved')).toBe('Tersimpan di perangkat');
    setLocale('en');
    expect(t('save.saved')).toBe('Saved on this device');
  });
});

describe('the first language on a device', () => {
  const device = (saved: Record<string, string> = {}) => {
    const values = new Map(Object.entries(saved));
    return {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
    };
  };

  it('is English, also on the second visit', () => {
    expect(DEFAULT_LOCALE).toBe('en');
    const fresh = device();
    expect(initialLocale('', fresh)).toBe('en');
    fresh.setItem(LEGACY_THEME_KEY, 'light');
    expect(initialLocale('', fresh)).toBe('en');
  });

  it('stays Indonesian where the editor was used before English became the default', () => {
    expect(EARLIER_USE_KEYS).toEqual([LEGACY_THEME_KEY, LEGACY_SETTINGS_KEY]);
    for (const key of EARLIER_USE_KEYS)
      expect(initialLocale('', device({ [key]: 'x' }))).toBe('id');
  });

  it('follows the link first and the saved choice second', () => {
    const returning = device({ [LOCALE_STORAGE_KEY]: 'id' });
    expect(initialLocale('', returning)).toBe('id');
    expect(initialLocale('?lang=xx', returning)).toBe('id');
    expect(initialLocale('?lang=en', returning)).toBe('en');
    expect(returning.getItem(LOCALE_STORAGE_KEY)).toBe('en');
  });

  it('does not need storage', () => {
    const blocked = () => {
      throw new Error('blocked');
    };
    expect(initialLocale('', { getItem: blocked, setItem: blocked })).toBe('en');
    expect(initialLocale('?lang=id', { getItem: blocked, setItem: blocked })).toBe('id');
  });
});

describe('domain messages follow the active language', () => {
  it('words errors, defaults and paper names in English', () => {
    setLocale('en');
    const { document, assets } = decodeLegacy([
      { pages: [{ page_number: 1, items: [{ text: 'A', x: 10, y: 310 }] }] },
    ]);
    expect(document.documents[0]!.title).toBe('Document 1');
    expect(() =>
      execute(document, { type: 'setPaper', paper: presetPaper('a4', false) }, assets),
    ).toThrow('1 element would fall outside the 210 × 297 mm paper. Move or shrink it first.');
    expect(paperLabel({ width: 215.9, height: 279.4 })).toBe('Letter · 215.9 × 279.4 mm');
    expect(paperLabel(presetPaper('a4', true))).toBe('A4 landscape · 297 × 210 mm');
    expect(() =>
      decodeLegacy([
        { title: 'X', pages: [{ page_number: 1, items: [{ text: 'A', x: 999, y: 1 }] }] },
      ]),
    ).toThrow('The X position is outside the paper.');
  });
});

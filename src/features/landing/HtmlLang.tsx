'use client';
import { useEffect } from 'react';
import type { Locale } from '@/i18n/core';

/** The shared root layout is static and says "en"; correct it on the Indonesian page. */
export default function HtmlLang({ locale }: { locale: Locale }) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}

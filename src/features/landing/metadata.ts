import type { Metadata, Viewport } from 'next';
import type { Locale } from '@/i18n/core';
import { LANDING } from './content';

/**
 * The public origin (e.g. `https://kartesian.example`), read at build time. Social previews,
 * the canonical link and the sitemap need absolute URLs, so they are only emitted when it is set.
 */
export const SITE_URL = process.env.SITE_URL?.replace(/\/+$/, '') || undefined;

/** Browser chrome on phones takes the colour of the paper instead of the editor's blue. */
export const landingViewport: Viewport = { themeColor: '#f7f6f2' };

export const landingPath = (locale: Locale) => (locale === 'id' ? '/' : '/en/');

export function landingMetadata(locale: Locale): Metadata {
  const { title, description } = LANDING[locale].meta;
  const path = landingPath(locale);
  const image = {
    url: `/assets/landing/og/og-${locale}.jpg`,
    width: 1200,
    height: 630,
    alt: LANDING[locale].hero.title.join(' '),
  };
  return {
    title,
    description,
    ...(SITE_URL && { metadataBase: new URL(SITE_URL) }),
    alternates: {
      languages: { id: '/', en: '/en/' },
      ...(SITE_URL && { canonical: path }),
    },
    openGraph: {
      type: 'website',
      siteName: 'Kartesian',
      title,
      description,
      locale: locale === 'id' ? 'id_ID' : 'en_US',
      ...(SITE_URL && { url: path, images: [image] }),
    },
    twitter: {
      card: SITE_URL ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(SITE_URL && { images: [image.url] }),
    },
  };
}

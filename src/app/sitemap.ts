import type { MetadataRoute } from 'next';
import { SITE_URL, landingLanguages, landingPath } from '@/features/landing/metadata';

export const dynamic = 'force-static';

/** Empty until SITE_URL is set at build time: sitemap entries must be absolute URLs. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITE_URL) return [];
  return [landingPath('en'), landingPath('id'), '/editor/'].map((path) => ({
    url: `${SITE_URL}${path}`,
    alternates: path === '/editor/' ? undefined : { languages: landingLanguages(SITE_URL) },
  }));
}

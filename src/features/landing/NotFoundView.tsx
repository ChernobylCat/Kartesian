'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useT } from '@/i18n/react';
import { ArrowRight, Ink, Printer } from './icons';
import '@/styles/landing.css';

/** The 404 in the landing page's style: a printer whose plates never line up. */
export default function NotFoundView() {
  const t = useT();
  // The static title is Indonesian; follow the visitor's language once it is known.
  useEffect(() => {
    document.title = `${t('notFound.title')} · Kartesian`;
  }, [t]);
  return (
    <div className="landing">
      <main className="lp-wrap lp-404">
        <div>
          <p className="lp-404-code" aria-hidden="true">
            404
          </p>
          <h1 className="lp-loud">{t('notFound.title')}</h1>
          <p className="lp-lede">{t('notFound.body')}</p>
          <div className="lp-404-actions">
            <Link className="lp-button" href="/">
              {t('notFound.home')}
              <ArrowRight size={18} weight="bold" aria-hidden="true" />
            </Link>
            <a className="lp-button" data-variant="outline" href="/editor/">
              {t('notFound.editor')}
            </a>
          </div>
        </div>
        <Ink icon={Printer} size={480} className="lp-404-printer" />
      </main>
    </div>
  );
}

'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { preload } from 'react-dom';
import { useT } from '@/i18n/react';
import '@/styles/landing.css';

/** The 404 carries the landing page concept: a printer whose paper jammed. */
export default function NotFoundView() {
  const t = useT();
  // The static title is Indonesian; follow the visitor's language once it is known.
  useEffect(() => {
    document.title = `${t('notFound.title')} · Kartesian`;
  }, [t]);
  preload('/assets/landing/fonts/archivo-400_800-normal.woff2', {
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  });
  return (
    <div className="landing lp-404">
      <main className="lp-404-inner">
        <picture className="lp-404-photo">
          <source
            type="image/avif"
            srcSet="/assets/landing/photos/paper-jam-720.avif 720w, /assets/landing/photos/paper-jam-1280.avif 1280w"
            sizes="(max-width: 900px) 100vw, 50vw"
          />
          <img
            src="/assets/landing/photos/paper-jam-1280.webp"
            srcSet="/assets/landing/photos/paper-jam-720.webp 720w, /assets/landing/photos/paper-jam-1280.webp 1280w"
            sizes="(max-width: 900px) 100vw, 50vw"
            width={1280}
            height={832}
            alt=""
          />
        </picture>
        <div>
          <p className="lp-404-code" aria-hidden="true">
            404
          </p>
          <h1 className="lp-display">{t('notFound.title')}</h1>
          <p className="lp-lede">{t('notFound.body')}</p>
          <div className="lp-actions">
            <Link className="lp-button" href="/">
              <span className="lp-marks" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
              {t('notFound.home')}
            </Link>
            <a className="lp-button lp-button--ghost" href="/editor/">
              <span className="lp-marks" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
              {t('notFound.editor')}
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}

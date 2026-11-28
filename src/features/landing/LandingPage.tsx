import { Fragment, type CSSProperties } from 'react';
import { preload } from 'react-dom';
import { ArrowRight } from 'lucide-react';
import StandaloneRedirect from './StandaloneRedirect';
import HtmlLang from './HtmlLang';
import LandingMotion from './LandingMotion';
import ReceiptSheet from './ReceiptSheet';
import { LANDING } from './content';
import { SITE_URL, landingPath } from './metadata';
import type { Locale } from '@/i18n/core';
import '@/styles/landing.css';

const REPOSITORY = 'https://github.com/ChernobylCat/Kartesian';
const ASSETS = '/assets/landing';
/** The editor opens in the language of the landing page it was reached from. */
const editorHref = (locale: Locale) => `/editor/?lang=${locale}`;
/** Recraft icons, in the order of the feature list. */
const FEATURE_ICONS = [
  'paper',
  'edit',
  'merge',
  'text',
  'marks',
  'output',
  'workspaces',
  'detect',
  'offline',
];
/** "How it works": which state of the receipt each step shows. */
const STEP_STATES = ['form', 'fields', 'print'] as const;
/** Ruler ticks every 10 mm across 210 mm, the width of the receipt (A5 landscape). */
const RULER_LABELS = Array.from({ length: 22 }, (_, index) => index * 10);

function Logo() {
  return (
    <svg viewBox="0 0 512 512" aria-hidden="true" className="lp-logo-mark">
      <rect width="512" height="512" rx="96" fill="currentColor" />
      <path d="M112 112h288v288H112z" fill="#fff" opacity=".16" />
      <path d="M112 184h288M184 112v288" stroke="#fff" strokeWidth="24" />
      <circle cx="304" cy="280" r="52" fill="#fff" />
      <path d="m340 316 68 68" stroke="#fff" strokeWidth="28" strokeLinecap="round" />
    </svg>
  );
}

/** Four registration corners that slide in and lock onto a button on hover and focus. */
function Marks() {
  return (
    <span className="lp-marks" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

/** A registration mark used as a small glyph in labels. */
function RegistrationGlyph() {
  return (
    <svg className="lp-glyph" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="3.4" />
      <path d="M8 1v14M1 8h14" />
    </svg>
  );
}

/** Words become separate spans so each can print into register; the spaces stay text. */
function Words({ text }: { text: string }) {
  const words = text.split(' ');
  return words.map((word, index) => (
    <Fragment key={index}>
      <span className="lp-word" style={{ '--i': index } as CSSProperties}>
        {word}
      </span>
      {index < words.length - 1 ? ' ' : null}
    </Fragment>
  ));
}

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));

export default function LandingPage({ locale }: { locale: Locale }) {
  const copy = LANDING[locale];
  const editor = editorHref(locale);
  const total = copy.receipt.rows.length;
  const zero = locale === 'id' ? '+0,0' : '+0.0';
  preload(`${ASSETS}/fonts/archivo-400_800-normal.woff2`, {
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  });
  return (
    <div className="landing" lang={locale}>
      <HtmlLang locale={locale} />
      <StandaloneRedirect />
      <script
        // Runs before the first render. When the page arrives through a view transition
        // (the language switch), the receipt starts printed instead of replaying its intro.
        dangerouslySetInnerHTML={{
          __html:
            "addEventListener('pagereveal',function(e){if(e.viewTransition){var r=document.querySelector('[data-run]');if(r)r.removeAttribute('data-intro')}})",
        }}
      />
      <a className="lp-skip" href="#main">
        {copy.skip}
      </a>
      <header className="lp-nav">
        {/* Plain links: the static export has no RSC payload path for client-side
            navigation to /en/, so every landing link is a full page load. */}
        <a className="lp-brand" href={locale === 'id' ? '/' : '/en/'} aria-label={copy.home}>
          <Logo />
          <span>Kartesian</span>
        </a>
        <nav aria-label={copy.nav.label}>
          <a className="lp-navlink" href="#how-it-works">
            {copy.nav.steps}
          </a>
          <a className="lp-navlink" href="#features">
            {copy.nav.features}
          </a>
          <a className="lp-navlink" href="#privacy">
            {copy.nav.privacy}
          </a>
        </nav>
        <a
          className="lp-language lp-navlink"
          href={copy.switchLanguage.href}
          hrefLang={copy.switchLanguage.lang}
          lang={copy.switchLanguage.lang}
        >
          {copy.switchLanguage.label}
        </a>
        <a className="lp-button lp-button--small" href={editor}>
          <Marks />
          {copy.openEditor}
        </a>
      </header>

      <main id="main">
        <section className="lp-hero" aria-labelledby="hero-title">
          <div className="lp-hero-copy">
            <p className="lp-label">
              <RegistrationGlyph />
              {copy.hero.label}
            </p>
            <h1 id="hero-title" className="lp-display">
              <Words text={copy.hero.title} />
            </h1>
            <p className="lp-lede">{copy.hero.lede}</p>
            <div className="lp-actions">
              <a className="lp-button" href={editor}>
                <Marks />
                {copy.openEditor}
                <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a className="lp-button lp-button--ghost" href="#how-it-works">
                <Marks />
                {copy.hero.secondary}
              </a>
            </div>
            <p className="lp-meta">{copy.hero.meta}</p>
          </div>

          {/* Without JavaScript the first row shows in register and stamped. */}
          <figure className="lp-run" data-run data-row="0" data-phase="stamped" data-intro>
            <ReceiptSheet copy={copy.receipt} locale={locale} id="hero" />
            <figcaption className="lp-readout">
              <span className="lp-visually-hidden">{copy.hero.figure}</span>
              <span className="lp-readout-row" data-run-row aria-hidden="true">
                {fill(copy.run.row, { current: 1, total })}
              </span>
              <span className="lp-readout-offset" aria-hidden="true">
                {copy.run.offset} <span data-run-x>X {zero}</span> <span data-run-y>Y {zero}</span>{' '}
                mm
              </span>
              <button
                type="button"
                className="lp-pause"
                data-run-toggle
                data-pause={copy.run.pause}
                data-play={copy.run.play}
                hidden
              >
                <Marks />
                <span className="lp-pause-icon" aria-hidden="true" />
                <span data-run-label>{copy.run.pause}</span>
              </button>
            </figcaption>
          </figure>
        </section>

        <div className="lp-ruler" aria-hidden="true">
          <div className="lp-ruler-scale" data-ruler>
            {RULER_LABELS.map((mm) => (
              <span key={mm} style={{ left: `${(mm / 210) * 100}%` }}>
                {mm}
              </span>
            ))}
            <b className="lp-ruler-mark" data-ruler-mark>
              <span data-ruler-value>0</span> mm
            </b>
          </div>
        </div>

        <section className="lp-section lp-how" id="how-it-works" aria-labelledby="steps-title">
          <h2 id="steps-title" className="lp-heading">
            {copy.steps.title}
          </h2>
          <div className="lp-how-grid">
            <ol className="lp-steps">
              {copy.steps.items.map(({ title, body }, index) => (
                <li key={title} data-step={STEP_STATES[index]}>
                  <span className="lp-step-number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
            <figure className="lp-stage" data-stage data-state="print">
              <ReceiptSheet copy={copy.receipt} locale={locale} id="stage" rows={1} fields />
              <figcaption className="lp-stage-tags">
                <span className="lp-visually-hidden">{copy.steps.figure}</span>
                <span className="lp-tag" data-for="form" aria-hidden="true">
                  {copy.steps.pdf}
                </span>
                <span className="lp-tag" data-for="fields" aria-hidden="true">
                  {copy.steps.detected}
                </span>
                <span className="lp-tag" data-for="print" aria-hidden="true">
                  {copy.run.offset} X {zero} Y {zero} mm
                </span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="lp-section lp-editor" aria-labelledby="editor-title">
          <figure className="lp-screen">
            <picture>
              <source srcSet={`${ASSETS}/editor-dark.jpg`} media="(prefers-color-scheme: dark)" />
              <img
                src={`${ASSETS}/editor-light.jpg`}
                width={1440}
                height={1120}
                alt={copy.editor.alt}
                loading="lazy"
                decoding="async"
              />
            </picture>
          </figure>
          <div className="lp-editor-copy">
            <h2 id="editor-title" className="lp-heading">
              {copy.editor.title}
            </h2>
            <p>{copy.editor.body}</p>
            <ul>
              {copy.editor.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lp-section lp-features" id="features" aria-labelledby="features-title">
          <h2 id="features-title" className="lp-heading">
            {copy.features.title}
          </h2>
          <ul className="lp-ledger">
            {copy.features.items.map(({ title, body }, index) => (
              <li key={title}>
                <span className="lp-chip">
                  <img
                    src={`${ASSETS}/icons/${FEATURE_ICONS[index]}.svg`}
                    alt=""
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ul>
          <dl className="lp-specs">
            {copy.features.specs.map(({ value, unit, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  {value}
                  <small>{unit}</small>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="lp-privacy" id="privacy" aria-labelledby="privacy-title">
          <picture className="lp-privacy-photo">
            <source
              type="image/avif"
              srcSet={`${ASSETS}/photos/office-800.avif 800w, ${ASSETS}/photos/office-1280.avif 1280w, ${ASSETS}/photos/office-2000.avif 2000w`}
              sizes="100vw"
            />
            <img
              src={`${ASSETS}/photos/office-1280.webp`}
              srcSet={`${ASSETS}/photos/office-800.webp 800w, ${ASSETS}/photos/office-1280.webp 1280w, ${ASSETS}/photos/office-2000.webp 2000w`}
              sizes="100vw"
              width={2000}
              height={1143}
              alt={copy.privacy.alt}
              loading="lazy"
              decoding="async"
            />
          </picture>
          <div className="lp-privacy-inner">
            <h2 id="privacy-title" className="lp-heading">
              {copy.privacy.title}
            </h2>
            <p className="lp-privacy-body">{copy.privacy.body}</p>
            <ul>
              {copy.privacy.points.map(({ title, body }) => (
                <li key={title}>
                  <b>{title}</b> {body}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lp-cta" aria-labelledby="cta-title">
          <div className="lp-cta-sheet">
            <span className="lp-crop" aria-hidden="true" />
            <h2 id="cta-title" className="lp-display lp-display--cta">
              {copy.cta.title}
            </h2>
            <p>{copy.cta.body}</p>
            <a className="lp-button" href={editor}>
              <Marks />
              {copy.openEditor}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <p className="lp-wordmark" aria-hidden="true">
          Kartesian
        </p>
        <div className="lp-footer-row">
          <span className="lp-brand lp-brand--quiet">
            <Logo />
            Kartesian
          </span>
          <span>{copy.footer.license}</span>
          <nav aria-label={copy.footer.label}>
            <a href={editor}>{copy.footer.editor}</a>
            <a href={REPOSITORY} rel="noopener noreferrer">
              {copy.footer.source}
            </a>
          </nav>
        </div>
        <p className="lp-credits">{copy.footer.credits}</p>
      </footer>
      <LandingMotion rows={total} locale={locale} rowLabel={copy.run.row} />
      <script
        type="application/ld+json"
        // JSON-LD is data, not script; `<` is escaped so the text can never close the tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Kartesian',
            description: copy.meta.description,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web browser',
            inLanguage: locale,
            isAccessibleForFree: true,
            license: 'https://www.apache.org/licenses/LICENSE-2.0',
            codeRepository: REPOSITORY,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR' },
            ...(SITE_URL && { url: `${SITE_URL}${landingPath(locale)}` }),
          }).replace(/</g, '\\u003c'),
        }}
      />
    </div>
  );
}

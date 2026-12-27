import type { CSSProperties, ReactNode } from 'react';
import { preload } from 'react-dom';
import type { Icon } from '@phosphor-icons/react/dist/lib/types';
import StandaloneRedirect from './StandaloneRedirect';
import HtmlLang from './HtmlLang';
import MobileMenu from './MobileMenu';
import Receipt, { codePath } from './Receipt';
import TryReceipt from './TryReceipt';
import { LANDING } from './content';
import { SITE_URL, landingPath } from './metadata';
import {
  ArrowRight,
  Barcode,
  BoundingBox,
  Check,
  Circle,
  Coins,
  Cross,
  Crosshair,
  Export,
  FileCsv,
  FilePdf,
  Files,
  FolderOpen,
  Github,
  HandCoins,
  HardDrives,
  IdCard,
  Ink,
  LineSegment,
  Minus,
  Move,
  NoAccount,
  Offline,
  PencilRuler,
  Printer,
  QrCode,
  Rectangle,
  Ruler,
  Scan,
  Shrink,
  Translate,
} from './icons';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/core';
import '@/styles/landing.css';

const REPOSITORY = 'https://github.com/Kookamori-Lab/Kartesian';
const ASSETS = '/assets/landing';
const LANDING_FONTS = [
  'big-shoulders-display-variable',
  'space-grotesk-variable',
  'jetbrains-mono-variable',
];

/** Icons, in the order of the copy they belong to. */
const HERO_ICONS = [HandCoins, NoAccount, Offline];
const STEP_ICONS = [FilePdf, BoundingBox, Printer];
const STEP_MODES = ['form', 'fields', 'print'] as const;
/** Each note's icon also marks its spot on the editor screenshot (left and top, in percent). */
const EDITOR_NOTES: { icon: Icon; spot: [number, number] }[] = [
  { icon: Ruler, spot: [70, 17.8] },
  { icon: Move, spot: [60, 39.2] },
  { icon: Scan, spot: [89, 46.4] },
  { icon: FileCsv, spot: [17.4, 25.1] },
];
const SPEC_ICONS = [Crosshair, Files, Move, Coins, FilePdf, Export, FolderOpen, Scan];
const PRIVACY_ICONS = [HardDrives, NoAccount, Offline, HandCoins];
const MARK_ICONS: Icon[] = [Check, Cross, Circle, Minus, LineSegment, Rectangle];

function Mark() {
  return (
    <svg className="lp-mark" viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" />
      <path d="M8 13h20M13 8v20" />
      <circle cx="22" cy="21" r="4.5" />
    </svg>
  );
}

function SectionHead({
  id,
  index,
  title,
  note,
}: {
  id: string;
  index: string;
  title: string;
  note: string;
}) {
  return (
    <div className="lp-section-head">
      <div>
        <p className="lp-label lp-section-index">{index}</p>
        <h2 id={id} className="lp-title">
          {title}
        </h2>
      </div>
      <p>{note}</p>
    </div>
  );
}

/** One cell of the feature sheet: an icon and a name, then the real thing. */
function Cell({
  area,
  icon,
  title,
  body,
  children,
}: {
  area: string;
  icon: Icon;
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <li className="lp-cell" data-area={area}>
      <div className="lp-cell-text">
        <h3 className="lp-loud">
          <Ink icon={icon} size={40} />
          {title}
        </h3>
        <p>{body}</p>
      </div>
      {children}
    </li>
  );
}

export default function LandingPage({ locale }: { locale: Locale }) {
  const copy = LANDING[locale];
  /** The Indonesian page opens the editor in Indonesian; the default page keeps a saved choice. */
  const editor = locale === DEFAULT_LOCALE ? '/editor/' : `/editor/?lang=${locale}`;
  const { features, receipt } = copy;
  const sections = [
    { href: '#how-it-works', text: copy.nav.steps },
    { href: '#features', text: copy.nav.features },
    { href: '#privacy', text: copy.nav.privacy },
  ];
  for (const font of LANDING_FONTS)
    preload(`${ASSETS}/fonts/${font}.woff2`, {
      as: 'font',
      type: 'font/woff2',
      crossOrigin: 'anonymous',
    });
  return (
    <div className="landing" lang={locale}>
      <HtmlLang locale={locale} />
      <StandaloneRedirect />
      <a className="lp-skip" href="#main">
        {copy.skip}
      </a>
      <header className="lp-nav">
        {/* Plain links: the static export has no RSC payload path for client-side
            navigation to /id/, so every landing link is a full page load. */}
        <a className="lp-lockup" href={landingPath(locale)} aria-label={copy.home}>
          <Mark />
          <span>KARTESIAN</span>
        </a>
        <nav className="lp-nav-links" aria-label={copy.nav.label}>
          {sections.map(({ href, text }) => (
            <a key={href} className="lp-flood" href={href}>
              {text}
            </a>
          ))}
        </nav>
        <div className="lp-nav-right">
          <a
            className="lp-flood"
            href={copy.switchLanguage.href}
            hrefLang={copy.switchLanguage.lang}
            lang={copy.switchLanguage.lang}
            aria-label={copy.switchLanguage.label}
          >
            <Translate size={18} weight="bold" aria-hidden="true" />
            {copy.switchLanguage.short}
          </a>
          <a className="lp-button" data-variant="outline" href={editor}>
            {copy.openEditor}
          </a>
          <MobileMenu label={copy.nav.label} menu={copy.nav.menu} items={sections} />
        </div>
      </header>

      <main id="main">
        <section className="lp-wrap lp-hero" aria-labelledby="hero-title">
          <div className="lp-hero-copy">
            <p className="lp-kicker">{copy.hero.label}</p>
            <h1
              id="hero-title"
              className="lp-headline"
              style={{ '--line': copy.hero.line } as CSSProperties}
            >
              {copy.hero.title.map((line, index) => (
                <span key={line} data-ink={index === copy.hero.highlight || undefined}>
                  {line}{' '}
                </span>
              ))}
            </h1>
            <p className="lp-lede">{copy.hero.lede}</p>
            <a className="lp-button" href={editor}>
              {copy.openEditor}
              <ArrowRight size={18} weight="bold" aria-hidden="true" />
            </a>
            <ul className="lp-facts">
              {copy.hero.facts.map((fact, index) => (
                <li key={fact}>
                  <Ink icon={HERO_ICONS[index]!} size={26} />
                  {fact}
                </li>
              ))}
            </ul>
          </div>
          <TryReceipt copy={copy.try} receipt={receipt} locale={locale} />
        </section>

        <section className="lp-fold" id="how-it-works" aria-labelledby="steps-title">
          <div className="lp-wrap lp-section">
            <SectionHead
              id="steps-title"
              index={copy.steps.index}
              title={copy.steps.title}
              note={copy.steps.note}
            />
            <ol className="lp-steps">
              {copy.steps.items.map(({ title, body, figure }, index) => (
                <li key={title}>
                  <div className="lp-step-figure">
                    <Receipt
                      copy={receipt}
                      locale={locale}
                      mode={STEP_MODES[index]!}
                      label={figure}
                    />
                    {STEP_MODES[index] === 'print' && (
                      <span className="lp-stamp" aria-hidden="true">
                        {receipt.stamp}
                      </span>
                    )}
                  </div>
                  <div className="lp-step-text">
                    <span className="lp-step-icon">
                      <Ink icon={STEP_ICONS[index]!} size={56} />
                    </span>
                    <h3 className="lp-loud">
                      {index + 1}. {title}
                    </h3>
                    <p>{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lp-block" data-ink="primary" aria-labelledby="editor-title">
          <div className="lp-wrap lp-editor">
            <div className="lp-editor-head">
              <div>
                <p className="lp-kicker">{copy.editor.label}</p>
                <h2 id="editor-title" className="lp-loud lp-statement">
                  {copy.editor.title}
                </h2>
              </div>
              <p className="lp-lede">{copy.editor.body}</p>
            </div>
            <figure className="lp-shot">
              <div className="lp-shot-crop">
                <img
                  src={`${ASSETS}/editor-${locale}-1440.webp`}
                  srcSet={`${ASSETS}/editor-${locale}-1440.webp 1440w, ${ASSETS}/editor-${locale}-2880.webp 2880w`}
                  sizes="(max-width: 767px) 262vw, (max-width: 1199px) 92vw, 960px"
                  width={2880}
                  height={1960}
                  alt={copy.editor.alt}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              {EDITOR_NOTES.map(({ icon: Spot, spot: [left, top] }, index) => (
                <span
                  key={index}
                  className="lp-chip"
                  aria-hidden="true"
                  style={{ left: `${left}%`, top: `${top}%` }}
                >
                  <Spot size={20} weight="bold" />
                </span>
              ))}
            </figure>
            <ul className="lp-notes">
              {copy.editor.notes.map(({ title, body }, index) => {
                const Note = EDITOR_NOTES[index]!.icon;
                return (
                  <li key={title}>
                    <span className="lp-chip">
                      <Note size={24} weight="bold" aria-hidden="true" />
                    </span>
                    <h3 className="lp-loud">{title}</h3>
                    <p>{body}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="lp-wrap lp-section" id="features" aria-labelledby="features-title">
          <SectionHead
            id="features-title"
            index={features.index}
            title={features.title}
            note={features.note}
          />
          <ul className="lp-sheet">
            <Cell area="boxes" icon={IdCard} {...features.boxes}>
              <p className="lp-boxes" aria-hidden="true">
                {[...'1234567890123456'].map((digit, index) => (
                  <span key={index}>{digit}</span>
                ))}
              </p>
            </Cell>
            <Cell area="qr" icon={QrCode} title={features.qr.title} body={features.qr.body}>
              <svg className="lp-qr" viewBox="0 0 100 100" role="img" aria-label={features.qr.alt}>
                <path d={codePath('qr', REPOSITORY, 100, 100)} />
              </svg>
            </Cell>
            <Cell
              area="shrink"
              icon={Shrink}
              title={features.shrink.title}
              body={features.shrink.body}
            >
              <div className="lp-shrink" aria-hidden="true">
                {features.shrink.examples.map((name) => (
                  <p key={name} style={{ '--chars': name.length } as CSSProperties}>
                    {name}
                  </p>
                ))}
              </div>
            </Cell>
            <Cell
              area="barcode"
              icon={Barcode}
              title={features.barcode.title}
              body={features.barcode.body}
            >
              <div className="lp-barcode">
                <svg
                  viewBox="0 0 100 34"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={features.barcode.alt}
                >
                  <path d={codePath('barcode', receipt.example.no!, 100, 34)} />
                </svg>
                <span aria-hidden="true">{receipt.example.no}</span>
              </div>
            </Cell>
            <Cell
              area="marks"
              icon={PencilRuler}
              title={features.marks.title}
              body={features.marks.body}
            >
              <p className="lp-marks" aria-hidden="true">
                {MARK_ICONS.map((MarkIcon, index) => (
                  <span key={index}>
                    <MarkIcon size={36} weight={MarkIcon === Circle ? 'fill' : 'bold'} />
                  </span>
                ))}
              </p>
            </Cell>
          </ul>
          <dl className="lp-specs">
            {features.specs.map(({ label, value }, index) => (
              <div key={label}>
                <dt>
                  <Ink icon={SPEC_ICONS[index]!} size={26} />
                  {label}
                </dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="lp-block" data-ink="ink" id="privacy" aria-labelledby="privacy-title">
          <div className="lp-wrap lp-privacy">
            <p className="lp-label">{copy.privacy.label}</p>
            <div className="lp-privacy-head">
              <h2 id="privacy-title" className="lp-loud lp-statement">
                {copy.privacy.title} <span>{copy.privacy.hollow}</span>
              </h2>
              <div>
                <p className="lp-lede">{copy.privacy.body}</p>
                <a className="lp-button" data-variant="sheet" href={editor}>
                  {copy.openEditor}
                  <ArrowRight size={18} weight="bold" aria-hidden="true" />
                </a>
              </div>
            </div>
            <dl className="lp-privacy-facts">
              {copy.privacy.facts.map(({ label, value }, index) => (
                <div key={label}>
                  <Ink icon={PRIVACY_ICONS[index]!} size={72} />
                  <dt className="lp-label">{label}</dt>
                  <dd className="lp-loud">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="lp-block lp-footer" data-ink="primary">
        <div className="lp-wrap">
          <div className="lp-footer-row">
            <p>{copy.footer.license}</p>
            <nav aria-label={copy.footer.label}>
              <a className="lp-flood" href={editor}>
                <PencilRuler size={18} weight="bold" aria-hidden="true" />
                {copy.footer.editor}
              </a>
              <a className="lp-flood" href={REPOSITORY} rel="noopener noreferrer">
                <Github size={18} weight="bold" aria-hidden="true" />
                {copy.footer.source}
              </a>
            </nav>
          </div>
          <p className="lp-wordmark" aria-hidden="true">
            KARTESIAN
          </p>
          <p className="lp-credits">{copy.footer.credits}</p>
        </div>
      </footer>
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

// Regenerates the landing page pictures in assets/landing: the editor screenshots and the social
// previews, in both languages. Run after `pnpm run build` (`pnpm run capture:landing`), then build
// again so the new files are served.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(__dirname, '..', '..');
const { chromium } = require('@playwright/test');
const { skipOnboarding } = require('../../tests/support/onboarding.cjs');
const out = process.argv[2] || path.join(root, 'assets/landing');

/** The example receipt of src/features/landing/content.ts, placed in the editor (mm). */
const LOCALES = {
  id: {
    landing: '/',
    labels: { landscape: 'Ubah ke lanskap', paper: 'Ukuran kertas', review: 'Tinjau kandidat' },
    title: 'Kwitansi SPP',
    number: 'KW/0147',
    sum: 'Satu Juta Dua Ratus Lima Puluh Ribu Rupiah',
    purpose: 'SPP semester ganjil 2026/2027',
    date: 'Bandung, 14 Agustus 2026',
  },
  en: {
    landing: '/en/',
    labels: { landscape: 'Switch to landscape', paper: 'Paper size', review: 'Review field' },
    title: 'School fee receipt',
    number: 'R/0147',
    sum: 'One Million Two Hundred Fifty Thousand Rupiah',
    purpose: 'School fees, first term 2026/2027',
    date: 'Bandung, 14 August 2026',
  },
};
const NAME = 'Budi Santoso';
const AMOUNT = 'Rp 1.250.000';

function layout({ title, number, sum, purpose, date }) {
  const text = (value, x, y, font_size) => ({
    text: value,
    x,
    y,
    font_size,
    bold: true,
    color: '#111113',
    font_family: 'Courier New, Courier, monospace',
  });
  const items = [
    text(number, 154, 21.2, 11),
    text(NAME, 64, 43.6, 12.5),
    text(sum, 64.5, 60, 10.5),
    text(purpose, 64, 76.8, 12),
    text(AMOUNT, 19, 111, 17),
    text(date, 126, 101, 11),
    { type: 'mark', text: 'check', x: 62.3, y: 86.6, width: 4.6, height: 4.6, color: '#111113' },
    {
      type: 'qr',
      text: `${number} | ${NAME} | ${AMOUNT}`,
      x: 98,
      y: 104,
      width: 22,
      height: 22,
      color: '#111113',
    },
  ];
  return [{ title, pages: [{ page_number: 1, items }] }];
}

/** The empty receipt of the landing page, printed to the PDF that a visitor would upload. */
async function formPdf(browser, url, file) {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  // Without its scripts the page stays as served: React would put the replaced content back.
  await page.route(/\.js(\?|$)/, (route) => route.abort());
  await page.goto(url);
  await page.evaluate(async () => {
    const form = document.querySelector('.lp-steps svg.rc').cloneNode(true);
    const root = document.querySelector('.landing');
    root.replaceChildren(form);
    root.style.cssText = 'background:#fff;min-height:0;width:210mm';
    form.style.cssText = 'width:210mm;height:148mm';
    await document.fonts.ready;
  });
  await page.addStyleTag({ content: '@page{size:210mm 148mm;margin:0}body{background:#fff}' });
  await page.pdf({ path: file, width: '210mm', height: '148mm', printBackground: true });
  await page.close();
}

/** Playwright writes no WebP, so the browser encodes it. */
async function saveWebp(browser, png, sizes, name) {
  const page = await browser.newPage();
  for (const width of sizes) {
    const base64 = await page.evaluate(
      async ([source, width]) => {
        const image = await createImageBitmap(await (await fetch(source)).blob());
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = Math.round((image.height * width) / image.width);
        const context = canvas.getContext('2d');
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/webp', 0.82).split(',')[1];
      },
      [`data:image/png;base64,${png.toString('base64')}`, width],
    );
    fs.writeFileSync(path.join(out, `${name}-${width}.webp`), Buffer.from(base64, 'base64'));
  }
  await page.close();
}

async function captureEditor(browser, base, locale, pdf) {
  const { labels, ...copy } = LOCALES[locale];
  const context = await browser.newContext({
    viewport: { width: 1440, height: 980 },
    locale: locale === 'id' ? 'id-ID' : 'en-GB',
    deviceScaleFactor: 2,
    colorScheme: 'light',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  const page = await context.newPage();
  await skipOnboarding(page);
  await page.addInitScript(
    (value) => {
      localStorage.setItem('theme_preference', 'light');
      if (!localStorage.getItem('overlay_print_pro_settings'))
        localStorage.setItem(
          'overlay_print_pro_settings',
          JSON.stringify({
            schemaVersion: 1,
            jsonInput: value,
            overlayDoc: 'none',
            overlayOpacity: '100',
          }),
        );
    },
    JSON.stringify(layout(copy)),
  );
  await page.goto(`${base}/editor/?lang=${locale}`);
  await page.locator('.canvas-item').first().waitFor();
  // Landscape first: the layout does not fit an A5 sheet standing up.
  await page.getByRole('button', { name: labels.landscape }).click();
  await page.getByLabel(labels.paper, { exact: true }).selectOption('a5');
  await page.locator('input[type=file][accept="application/pdf,.pdf"]').setInputFiles(pdf);
  await page.getByText(labels.review).waitFor();
  await page.locator('dialog[open] button').first().click();
  await page.locator('.zoom-select').selectOption('fit-width');
  await page.locator('.canvas-item').nth(1).click();
  // Blocking the service worker makes the editor say that it is not ready for offline use.
  const toast = page.locator('.toast button').first();
  await toast.click({ timeout: 2000 }).catch(() => {});
  await page.mouse.move(150, 20);
  await page.waitForTimeout(900);
  await saveWebp(browser, await page.screenshot(), [1440, 2880], `editor-${locale}`);
  await context.close();
}

/** 1200 × 630: the hero without its header and controls. */
async function captureSocial(browser, base, locale) {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  await page.goto(base + LOCALES[locale].landing);
  await page.addStyleTag({
    content: `
      .lp-nav-links, .lp-nav-right, .lp-hero-copy .lp-button, .lp-facts, .lp-try-head,
      .lp-tools, .lp-try-controls { display: none !important; }
      .lp-try-stage { grid-template-columns: minmax(0, 1fr) !important; }
      .lp-hero { padding-block: 32px 200px !important; }`,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: path.join(out, 'og', `og-${locale}.jpg`),
    type: 'jpeg',
    quality: 86,
  });
  await page.close();
}

(async () => {
  const server = await require('../build/serve-next.cjs').start(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'kartesian-landing-'));
  const browser = await chromium.launch();
  try {
    fs.mkdirSync(path.join(out, 'og'), { recursive: true });
    await Promise.all(
      Object.keys(LOCALES).map(async (locale) => {
        const pdf = path.join(temporary, `${locale}.pdf`);
        await formPdf(browser, base + LOCALES[locale].landing, pdf);
        await captureEditor(browser, base, locale, pdf);
        await captureSocial(browser, base, locale);
      }),
    );
    console.log(`Landing pictures written to ${out}`);
  } finally {
    await browser.close();
    fs.rmSync(temporary, { recursive: true, force: true });
    server.close();
    server.closeAllConnections();
  }
})();

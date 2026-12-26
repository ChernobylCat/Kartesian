const { test, expect } = require('@playwright/test');
const { skipOnboarding } = require('../support/onboarding.cjs');

test.beforeEach(async ({ page }) => {
  await skipOnboarding(page);
});

test('Indonesian landing page leads to the Indonesian editor', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Data jatuh tepat di kolomnya.' }),
  ).toBeVisible();
  const ctas = page.getByRole('link', { name: 'Buka editor' });
  await expect(ctas).toHaveCount(3);
  for (const href of await ctas.evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')),
  ))
    expect(href).toBe('/editor/?lang=id');
  await ctas.first().click();
  await expect(page).toHaveURL(/\/editor\/\?lang=id$/);
  await expect(page.getByText('Tersimpan di perangkat')).toBeVisible();
});

test('English landing page and editor, with the choice remembered', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Every value lands in its box.' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Open editor' }).first().click();
  await expect(page.getByText('Saved on this device')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Document canvas' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('button', { name: 'EN', exact: true, pressed: true })).toBeVisible();

  // Opening the editor without ?lang keeps the saved language.
  await page.goto('/editor/');
  await expect(page.getByText('Saved on this device')).toBeVisible();

  await page.getByRole('button', { name: 'ID', exact: true }).click();
  await expect(page.getByText('Tersimpan di perangkat')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Canvas dokumen' })).toBeVisible();
  await page.reload();
  await expect(page.getByText('Tersimpan di perangkat')).toBeVisible();
});

test('English error messages and number formatting in the editor', async ({ page }) => {
  await page.goto('/editor/?lang=en');
  await expect(page.getByText('Saved on this device')).toBeVisible();
  const paper = page.getByLabel('Paper size', { exact: true });
  await paper.selectOption('custom');
  await page.getByLabel('Paper width · mm').fill('20');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('Each side of the paper must be 50–500 mm.')).toBeVisible();
  await paper.selectOption('legal');
  await expect(
    page.getByText('Legal · 215.9 × 355.6 mm · Click a ruler to add a guide'),
  ).toBeVisible();
});

test('the example receipt can be filled in, knocked off register and reset', async ({ page }) => {
  await page.goto('/');
  const example = page.getByRole('group', { name: 'Coba isi kwitansi contoh' });
  const receipt = example.getByRole('img', { name: /Kwitansi contoh/ });
  const codes = receipt.locator('path[transform]');
  await example.getByLabel('Nama').fill('Siti Rahmawati');
  await example.getByLabel('Nominal').fill('Rp 12.400.000');
  await expect(example.getByLabel('Nominal')).toHaveValue('12400000');
  await expect(receipt).toHaveAccessibleName(/Siti Rahmawati, Rp 12\.400\.000/);
  await expect(receipt).toContainText('Dua Belas Juta Empat Ratus Ribu Rupiah');

  await expect(example.getByRole('status')).toHaveText('Pas di kolom');
  await example.getByRole('button', { name: 'Tambah Offset X' }).click();
  await example.getByRole('button', { name: 'Kurangi Offset Y' }).click();
  await expect(example.getByRole('status')).toHaveText('Meleset +0,5 / −0,5 mm');

  await expect(codes).toHaveCount(1);
  await example.getByRole('button', { name: 'Barcode' }).click();
  await expect(codes).toHaveCount(2);

  await example.getByRole('button', { name: 'Ulang' }).click();
  await expect(example.getByRole('status')).toHaveText('Pas di kolom');
  await expect(example.getByLabel('Nama')).toHaveValue('Budi Santoso');
  await expect(codes).toHaveCount(1);
});

test('what is typed before the scripts load ends up on the receipt', async ({ page }) => {
  let release;
  const held = new Promise((resolve) => (release = resolve));
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  const example = page.getByRole('group', { name: 'Coba isi kwitansi contoh' });
  await example.getByLabel('Nama').fill('Siti Rahmawati');
  await example.getByLabel('Nominal').fill('Rp 12.400.000');
  release();
  await expect(example.getByRole('img')).toHaveAccessibleName(/Siti Rahmawati, Rp 12\.400\.000/);
  await expect(example.getByLabel('Nominal')).toHaveValue('12400000');
});

test('the phone menu leads to a section and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Fitur' });
  await expect(link).toBeHidden();
  await page.locator('summary').click();
  await link.click();
  await expect(page).toHaveURL(/#features$/);
  await expect(link).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Yang bisa dicetak' })).toBeInViewport();
});

test('landing pages have no horizontal overflow on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  for (const path of ['/', '/en/']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  }
});

test('manifest launches installed apps straight into the editor', async ({ request }) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest.start_url).toBe('/editor/');
});

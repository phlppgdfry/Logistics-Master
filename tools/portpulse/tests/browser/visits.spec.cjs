const { test, expect } = require('@playwright/test');
const sample = 'truck_id,contractor,arrived_at,service_started_at,departed_at\none,North,2026-12-01T06:00:00Z,2026-12-01T06:30:00Z,2026-12-01T07:00:00Z\ntwo,South,2026-12-02T14:00:00Z,2026-12-02T14:10:00Z,2026-12-02T14:40:00Z\n';
async function upload(page, text, name = 'visits.csv') {
  await page.getByLabel('Bezoekbestand (CSV', { exact: false }).setInputFiles({ name, mimeType: 'text/csv', buffer: Buffer.from(text) });
}
async function download(page, name) {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name, exact: true }).click();
  const file = await pending;
  const stream = await file.createReadStream(), chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return { name: file.suggestedFilename(), text: Buffer.concat(chunks).toString() };
}
test.beforeEach(async ({ page }) => {
  page._errors = []; page._consoleErrors = [];
  page.on('pageerror', e => page._errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') page._consoleErrors.push(msg.text()); });
  await page.goto('/');
  await page.getByRole('button', { name: 'Eigen data', exact: true }).click();
});
test.afterEach(async ({ page }) => { expect(page._errors).toEqual([]); expect(page._consoleErrors).toEqual([]); });

test('import -> date/shift selection -> CSV and print-ready HTML report', async ({ page }) => {
  await expect(page).toHaveTitle(/PortPulse/);
  await expect(page.getByRole('heading', { name: 'Van bezoekbestand naar wachttijdrapport' })).toBeVisible();
  await upload(page, sample);
  await expect(page.getByText('2 van 2 bezoeken geselecteerd', { exact: true })).toBeVisible();
  await expect(page.locator('.visit-kpis')).toContainText('20 min');
  await page.getByLabel('Tot en met (UTC)').fill('2026-12-01');
  await expect(page.getByText('1 van 2 bezoeken geselecteerd', { exact: true })).toBeVisible();
  const csv = await download(page, 'Download geselecteerde bezoeken (CSV)');
  expect(csv.name).toBe('portpulse-bezoeken.csv'); expect(csv.text).toContain('North'); expect(csv.text).not.toContain('South');
  const html = await download(page, 'Download shift- en perioderapport (HTML)');
  expect(html.name).toBe('portpulse-bezoeken.html'); expect(html.text).toContain('2026-12-01 · Dag'); expect(html.text).toContain('Eigen CSV'); expect(html.text).not.toContain('SYNTHETISCH VOORBEELD');
  await page.getByRole('button', { name: 'Dashboard', exact: true }).click();
  await page.getByRole('button', { name: 'Eigen data', exact: true }).click();
  await expect(page.getByText('1 van 2 bezoeken geselecteerd', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Wis filters', exact: true }).click();
  await page.getByLabel('Aankomstshift (UTC)').selectOption('Avond (14–22 UTC)');
  await expect(page.getByText('1 van 2 bezoeken geselecteerd', { exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'South', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('invalid input preserves prior data, empty and reversed filters recover, reset clears', async ({ page }) => {
  await page.getByRole('button', { name: 'Probeer voorbeelddata' }).click();
  await upload(page, sample.replace('06:30:00', '05:30:00'));
  await expect(page.getByRole('alert')).toContainText('Gegevensrij 1');
  await expect(page.getByText('3 van 3 bezoeken geselecteerd', { exact: true })).toBeVisible();
  await page.getByLabel('Vanaf aankomstdatum (UTC)').fill('2027-01-01');
  await expect(page.getByText('Geen bezoeken voor deze selectie.', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download geselecteerde bezoeken (CSV)' })).toBeDisabled();
  await page.getByLabel('Tot en met (UTC)').fill('2026-12-01');
  await expect(page.getByText('De begindatum ligt na de einddatum.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Wis filters', exact: true }).click();
  await expect(page.getByText('3 van 3 bezoeken geselecteerd', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Wis gegevens', exact: true }).click();
  await expect(page.getByText('Nog geen gegevens.', { exact: false })).toBeVisible();
});

test('keyboard controls, error overlay absence and sample provenance', async ({ page }) => {
  await page.getByRole('button', { name: 'Dashboard', exact: true }).click();
  await page.getByRole('button', { name: 'Selecteer terminal' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Selecteer terminal' })).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Selecteer terminal' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Selecteer terminal' })).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Eigen data', exact: true }).click();
  await page.getByRole('button', { name: 'Probeer voorbeelddata' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('SYNTHETISCH VOORBEELD', { exact: false }).first()).toBeVisible();
  const html = await download(page, 'Download shift- en perioderapport (HTML)');
  expect(html.text).toContain('SYNTHETISCH VOORBEELD');
  await expect(page.locator('vite-error-overlay')).toHaveCount(0);
});

test('invalid encoding and oversized files fail without a successful import', async ({ page }) => {
  await page.getByLabel('Bezoekbestand (CSV', { exact: false }).setInputFiles({ name: 'invalid.csv', mimeType: 'text/csv', buffer: Buffer.from([0xff, 0xfe, 0x80]) });
  await expect(page.getByRole('alert')).toContainText('UTF-8');
  await page.getByLabel('Bezoekbestand (CSV', { exact: false }).setInputFiles({ name: 'large.csv', mimeType: 'text/csv', buffer: Buffer.alloc(2 * 1024 * 1024 + 1, 65) });
  await expect(page.getByRole('alert')).toContainText('groter dan 2 MiB');
  await expect(page.getByText('Nog geen gegevens.', { exact: false })).toBeVisible();
});

test('every selected visit is exported across table pages; no imported values are sent over the network', async ({ page }) => {
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  const rows = Array.from({ length: 51 }, (_, i) => `visit-${i},North,2026-12-01T06:00:00Z,2026-12-01T06:30:00Z,2026-12-01T07:00:00Z`);
  await upload(page, sample.split('\n')[0] + '\n' + rows.join('\n'));
  await expect(page.getByText('Pagina 1 van 2', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Volgende pagina' }).click();
  await expect(page.getByRole('rowheader', { name: 'visit-50', exact: true })).toBeVisible();
  const csv = await download(page, 'Download geselecteerde bezoeken (CSV)');
  expect(csv.text.split('\r\n')).toHaveLength(52);
  expect(requests).toEqual([]);
  await page.reload();
  await page.getByRole('button', { name: 'Eigen data', exact: true }).click();
  await expect(page.getByText('Nog geen gegevens.', { exact: false })).toBeVisible();
});

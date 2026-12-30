import test from 'node:test';
import assert from 'node:assert/strict';
import { COLUMNS, MAX_BYTES, MAX_VISITS, SAMPLE_CSV, parseVisits, reportHtml, selectVisits, shiftOf, SHIFTS, summarize, visitsCsv, csvCell } from '../../src/lib/visits.ts';

const header = COLUMNS.join(',');
const row = 'one,North,2026-12-01T06:00:00Z,2026-12-01T06:30:00Z,2026-12-01T07:00:00Z';
test('known fixture totals, nearest-rank p95 and service duration', () => {
  assert.deepEqual(summarize(parseVisits(SAMPLE_CSV)), { count: 3, totalWait: 60, avgWait: 20, p95Wait: 30, avgService: 100 / 3 });
});
test('semicolon, BOM, CRLF and escaped quotes are supported', () => {
  const visits = parseVisits('\uFEFF\r\n\r\n' + header.replaceAll(',', ';') + '\r\n' + row.replace('North', '"North; ""Company"""').replace('one,', 'one;').replaceAll(',2026', ';2026'));
  assert.equal(visits[0].contractor, 'North; "Company"');
});
test('quoted newlines are parsed but rejected in identifiers', () => {
  assert.throws(() => parseVisits(header + '\n' + row.replace('North', '"North\nCompany"')), /besturingstekens/);
});
test('required and duplicate columns are rejected', () => {
  assert.throws(() => parseVisits('foo\nbar'), /Ontbrekende kolom/);
  assert.throws(() => parseVisits(header + ',truck_id\n' + row + ',two'), /Dubbele kolomnamen/);
});
test('malformed CSV and mismatched row lengths are rejected', () => {
  for (const bad of [row + ',extra', row.replace('North', '"North'), row.replace('North', '"North"x'), row.replace('North', 'No"rth')]) {
    assert.throws(() => parseVisits(header + '\n' + bad));
  }
});
test('empty files and header-only files are not successful imports', () => {
  for (const value of ['', header, header + '\n\n']) assert.throws(() => parseVisits(value), /Geen bezoeken/);
});
test('duplicates, empty contractor and control characters are rejected atomically', () => {
  assert.throws(() => parseVisits(header + '\n' + row + '\n' + row), /Gegevensrij 2.*Dubbel bezoek-ID/);
  assert.throws(() => parseVisits(header + '\n' + row.replace('North', '')), /contractor zijn verplicht/);
  assert.throws(() => parseVisits(header + '\n' + row.replace('North', 'N\u0000orth')), /besturingstekens/);
});
test('requires a valid calendar date, bounded year and explicit timezone', () => {
  for (const arrival of ['2026-02-30T06:00:00Z', '2026-12-01T24:00:00Z', '2026-12-01T06:00:00', '2026-12-01T06:00:00+14:30', '1900-12-01T06:00:00Z']) {
    assert.throws(() => parseVisits(header + '\n' + row.replace('2026-12-01T06:00:00Z', arrival)));
  }
});
test('event order and maximum visit duration are enforced; zero duration is valid', () => {
  assert.throws(() => parseVisits(header + '\n' + row.replace('06:30:00', '05:30:00')), /Aankomst/);
  assert.throws(() => parseVisits(header + '\n' + row.replace('2026-12-01T07:00:00Z', '2026-12-09T07:00:00Z')), /zeven dagen/);
  assert.equal(summarize(parseVisits(header + '\n' + row.replaceAll('06:30:00', '06:00:00').replaceAll('07:00:00', '06:00:00'))).avgWait, 0);
});
test('file, row and cell resource limits are enforced', () => {
  assert.throws(() => parseVisits('x'.repeat(MAX_BYTES + 1)), /2 MiB/);
  assert.throws(() => parseVisits(header + '\n' + row.replace('North', 'N'.repeat(501))), /cel is te lang/);
  const many = Array.from({ length: MAX_VISITS + 1 }, (_, i) => row.replace('one,', i + ',')).join('\n');
  assert.throws(() => parseVisits(header + '\n' + many), /Maximaal 10000/);
});
test('timezone normalization and exact shift boundaries use UTC', () => {
  const visit = parseVisits(header + '\n' + row.replace('06:00:00Z', '08:00:00+02:00'))[0];
  assert.equal(shiftOf(visit), SHIFTS[1]);
  for (const [hour, expected] of [[5, 0], [6, 1], [13, 1], [14, 2], [21, 2], [22, 0]]) {
    assert.equal(shiftOf({ ...visit, arrived: Date.UTC(2026, 11, 1, hour) }), SHIFTS[expected]);
  }
});
test('inclusive date/shift selection and empty selection summaries', () => {
  const visits = parseVisits(SAMPLE_CSV);
  assert.equal(selectVisits(visits, { from: '2026-12-01', to: '2026-12-01', shift: '' }).length, 2);
  assert.equal(selectVisits(visits, { from: '', to: '', shift: SHIFTS[0] }).length, 1);
  assert.equal(selectVisits(visits, { from: '2027-01-01', to: '', shift: '' }).length, 0);
  assert.equal(summarize([]).avgWait, 0);
});
test('spreadsheet formulas are neutralized and exported rows can be reimported', () => {
  for (const formula of ['=1+1', '+cmd', '-cmd', '@SUM(1)', '   =1']) assert.ok(csvCell(formula).startsWith('"\''));
  assert.equal(csvCell('North, "Company"'), '"North, ""Company"""');
  const visits = parseVisits(SAMPLE_CSV);
  assert.deepEqual(parseVisits(visitsCsv(visits)), visits);
});
test('HTML report escapes untrusted names, identifies sample data and has no script', () => {
  const html = reportHtml(parseVisits(SAMPLE_CSV), '<script>alert(1)</script>', { from: '', to: '', shift: '' }, true);
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('SYNTHETISCH VOORBEELD'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes("default-src 'none'"));
  assert.ok(html.includes('2026-12-01 · Dag'));
});

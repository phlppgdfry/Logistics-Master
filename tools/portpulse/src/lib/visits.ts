export const MAX_BYTES = 2 * 1024 * 1024;
export const MAX_VISITS = 10000;
export const COLUMNS = ['truck_id', 'contractor', 'arrived_at', 'service_started_at', 'departed_at'] as const;
export const SHIFTS = ['Nacht (22–06 UTC)', 'Dag (06–14 UTC)', 'Avond (14–22 UTC)'] as const;

export interface Visit {
  id: string;
  contractor: string;
  arrived: number;
  started: number;
  departed: number;
}
export interface Selection { from: string; to: string; shift: string }

export const SAMPLE_CSV = `${COLUMNS.join(',')}\nvisit-001,Voorbeeld Noord,2026-12-01T06:00:00Z,2026-12-01T06:30:00Z,2026-12-01T07:00:00Z\nvisit-002,Voorbeeld Zuid,2026-12-01T14:00:00Z,2026-12-01T14:10:00Z,2026-12-01T14:40:00Z\nvisit-003,Voorbeeld Noord,2026-12-02T23:00:00Z,2026-12-02T23:20:00Z,2026-12-03T00:00:00Z\n`;

// Bounded RFC-style CSV reader: comma or semicolon, quoted cells and CRLF/LF.
function readCsv(text: string): string[][] {
  const firstLine = text.trimStart().split(/\r\n|\r|\n/, 1)[0];
  const delimiter = firstLine.includes(';') ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false, closed = false;
  function pushCell() {
    row.push(cell); cell = ''; closed = false;
    if (row.length > 30) throw new Error('Maximaal 30 kolommen per bestand.');
  }
  function pushRow() {
    pushCell();
    if (row.some(value => value.trim() !== '')) rows.push(row);
    row = [];
    if (rows.length > MAX_VISITS + 1) throw new Error(`Maximaal ${MAX_VISITS} bezoeken per bestand.`);
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; }
        else { quoted = false; closed = true; }
      } else cell += c;
    } else if (c === delimiter) pushCell();
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      pushRow();
    } else if (c === '"' && cell === '' && !closed) quoted = true;
    else {
      if (closed || c === '"') throw new Error('Ongeldige CSV-aanhalingstekens. Gebruik dubbele quotes rond een volledige cel.');
      cell += c;
    }
    if (cell.length > 500) throw new Error('Een CSV-cel is te lang (maximaal 500 tekens).');
  }
  if (quoted) throw new Error('Een CSV-cel heeft geen afsluitend aanhalingsteken.');
  pushRow();
  return rows;
}

function timestamp(value: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!m) throw new Error('Gebruik ISO-datums met tijdzone, bijvoorbeeld 2026-12-01T06:00:00Z.');
  const [, y, mo, d, h, mi, s, , zone] = m;
  const days = new Date(Date.UTC(Number(y), Number(mo), 0)).getUTCDate();
  if (Number(y) < 2000 || Number(y) > 2100 || Number(mo) < 1 || Number(mo) > 12 || Number(d) < 1 || Number(d) > days || Number(h) > 23 || Number(mi) > 59 || Number(s) > 59 ||
      (zone !== 'Z' && (Number(zone.slice(1, 3)) > 14 || Number(zone.slice(4)) > 59 || (Number(zone.slice(1, 3)) === 14 && Number(zone.slice(4)) !== 0)))) {
    throw new Error('Ongeldige kalenderdatum, tijd of tijdzone (jaar 2000–2100).');
  }
  const result = Date.parse(value);
  if (!Number.isFinite(result)) throw new Error('Ongeldige datum.');
  return result;
}

export function parseVisits(input: string): Visit[] {
  if (new TextEncoder().encode(input).length > MAX_BYTES) throw new Error('Het bestand is groter dan 2 MiB.');
  const rows = readCsv(input.replace(/^\uFEFF/, ''));
  if (rows.length < 2) throw new Error('Geen bezoeken gevonden. Gebruik de kolomkoppen en minstens één gegevensrij.');
  const headers = rows[0].map(value => value.trim());
  if (new Set(headers).size !== headers.length) throw new Error('Dubbele kolomnamen zijn niet toegestaan.');
  for (const column of COLUMNS) if (!headers.includes(column)) throw new Error(`Ontbrekende kolom: ${column}. Download het voorbeeldbestand.`);
  const positions = COLUMNS.map(column => headers.indexOf(column));
  const ids = new Set<string>();
  return rows.slice(1).map((row, i) => {
    try {
      if (row.length !== headers.length) throw new Error('Het aantal cellen komt niet overeen met de kolomkoppen.');
      const [id, contractor, arrival, start, departure] = positions.map(index => row[index].trim());
      const hasControl = [...id, ...contractor].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127);
      if (!id || !contractor || id.length > 100 || contractor.length > 100 || hasControl) throw new Error('Bezoek-ID en contractor zijn verplicht, maximaal 100 tekens en zonder besturingstekens.');
      if (ids.has(id)) throw new Error(`Dubbel bezoek-ID: ${id}. Gebruik een uniek ID per bezoek.`);
      const arrived = timestamp(arrival), started = timestamp(start), departed = timestamp(departure);
      if (arrived > started || started > departed) throw new Error('Aankomst moet vóór of gelijk aan servicestart liggen; vertrek daarna.');
      if (departed - arrived > 7 * 86400000) throw new Error('Een bezoek mag maximaal zeven dagen duren.');
      ids.add(id);
      return { id, contractor, arrived, started, departed };
    } catch (error) {
      throw new Error(`Gegevensrij ${i + 1}: ${error instanceof Error ? error.message : 'Ongeldige waarde.'} Er is niets geïmporteerd.`);
    }
  });
}

export function shiftOf(visit: Visit): string {
  const hour = new Date(visit.arrived).getUTCHours();
  return SHIFTS[hour >= 6 && hour < 14 ? 1 : hour >= 14 && hour < 22 ? 2 : 0];
}
export const dayOf = (visit: Visit) => new Date(visit.arrived).toISOString().slice(0, 10);
export const waitMinutes = (visit: Visit) => (visit.started - visit.arrived) / 60000;

export function selectVisits(visits: Visit[], selection: Selection): Visit[] {
  return visits.filter(visit => (!selection.from || dayOf(visit) >= selection.from) && (!selection.to || dayOf(visit) <= selection.to) && (!selection.shift || shiftOf(visit) === selection.shift));
}

export function summarize(visits: Visit[]) {
  const waiting = visits.map(waitMinutes).sort((a, b) => a - b);
  const totalWait = waiting.reduce((a, b) => a + b, 0);
  const totalService = visits.reduce((a, v) => a + (v.departed - v.started) / 60000, 0);
  return { count: visits.length, totalWait, avgWait: visits.length ? totalWait / visits.length : 0,
    p95Wait: waiting.length ? waiting[Math.ceil(waiting.length * 0.95) - 1] : 0,
    avgService: visits.length ? totalService / visits.length : 0 };
}

// Quoting alone does not stop spreadsheet formulas in user-supplied cells.
export function csvCell(value: string | number): string {
  const text = String(value);
  const safe = typeof value === 'string' && /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function visitsCsv(visits: Visit[]): string {
  return '\uFEFF' + [
    [...COLUMNS, 'wait_minutes', 'service_minutes', 'total_minutes'],
    ...visits.map(v => [v.id, v.contractor, new Date(v.arrived).toISOString(), new Date(v.started).toISOString(), new Date(v.departed).toISOString(),
      waitMinutes(v).toFixed(3), ((v.departed - v.started) / 60000).toFixed(3), ((v.departed - v.arrived) / 60000).toFixed(3)]),
  ].map(row => row.map(csvCell).join(',')).join('\r\n');
}

const escapeHtml = (value: string | number) => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const formatMinutes = (value: number) => value.toLocaleString('nl-BE', { maximumFractionDigits: 2 });

export function reportHtml(visits: Visit[], source: string, selection: Selection, synthetic: boolean): string {
  const summary = summarize(visits);
  const groups = new Map<string, Visit[]>();
  for (const visit of visits) {
    const key = `${dayOf(visit)} · ${shiftOf(visit)}`;
    const group = groups.get(key) ?? [];
    group.push(visit); groups.set(key, group);
  }
  const rows = [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([key, group]) => {
    const s = summarize(group);
    return `<tr><th scope="row">${escapeHtml(key)}</th><td>${s.count}</td><td>${formatMinutes(s.avgWait)}</td><td>${formatMinutes(s.totalWait)}</td></tr>`;
  }).join('');
  return `<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>PortPulse bezoekrapport</title><style>body{font:16px/1.6 system-ui;max-width:1000px;margin:40px auto;padding:0 20px;color:#172033}table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:8px;border-bottom:1px solid #bbb}h1{line-height:1.2}@media print{body{margin:0}tr{break-inside:avoid}}</style><h1>PortPulse bezoekrapport</h1><p>${synthetic ? 'SYNTHETISCH VOORBEELD — geen operationele meting' : 'Eigen CSV — inhoud door gebruiker aangeleverd, niet onafhankelijk geverifieerd'}</p><p>Bestand: ${escapeHtml(source)}<br>Gegenereerd: ${escapeHtml(new Date().toISOString())}<br>Aankomstdatums (inclusief, UTC): ${escapeHtml(selection.from || 'alle')} t/m ${escapeHtml(selection.to || 'alle')}<br>Shift: ${escapeHtml(selection.shift || 'alle')}</p><h2>Samenvatting</h2><ul><li>Bezoeken: ${summary.count}</li><li>Gemiddelde wachttijd: ${formatMinutes(summary.avgWait)} min</li><li>P95-wachttijd: ${formatMinutes(summary.p95Wait)} min</li><li>Totale wachttijd: ${formatMinutes(summary.totalWait)} min</li><li>Gemiddelde servicetijd: ${formatMinutes(summary.avgService)} min</li></ul><h2>Per aankomstdag en shift (UTC)</h2><table><thead><tr><th>Dag en shift</th><th>Bezoeken</th><th>Gem. wachten (min)</th><th>Totaal wachten (min)</th></tr></thead><tbody>${rows}</tbody></table><h2>Rekenwijze en grenzen</h2><p>Wachttijd = servicestart − aankomst. Servicetijd = vertrek − servicestart. Gemiddelden wegen elk bezoek gelijk. P95 gebruikt de nearest-rank-methode: gesorteerde positie ceil(0,95 × aantal). Shifts en datums volgen de aankomst in UTC; een nachtshift wordt per kalenderdag gesplitst. Geen schatting van kosten, oorzaken of besparingen. Alle geselecteerde bezoeken tellen mee; de CSV-export bevat de afzonderlijke rijen. Een technisch geldig bestand bewijst geen correcte brongegevens.</p><p>Open dit bestand in je browser en kies Afdrukken → Opslaan als PDF. Het rapport bevat geen scripts of externe bronnen.</p></html>`;
}

export function downloadFile(name: string, contents: string, type: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement('a');
  link.href = url; link.download = name;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

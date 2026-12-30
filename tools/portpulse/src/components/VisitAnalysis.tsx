import { useMemo, useRef, useState } from 'react';
import { COLUMNS, MAX_BYTES, SAMPLE_CSV, SHIFTS, dayOf, downloadFile, formatMinutes, parseVisits, reportHtml, selectVisits, shiftOf, summarize, visitsCsv, waitMinutes, type Visit } from '../lib/visits';

interface Dataset { visits: Visit[]; name: string; synthetic: boolean }
const EMPTY_FILTER = { from: '', to: '', shift: '' };

export function VisitAnalysis() {
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [selection, setSelection] = useState(EMPTY_FILTER);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  const invalidRange = !!(selection.from && selection.to && selection.from > selection.to);
  const selected = useMemo(() => invalidRange ? [] : selectVisits(dataset?.visits ?? [], selection), [dataset, selection, invalidRange]);
  const summary = useMemo(() => summarize(selected), [selected]);
  const pageCount = Math.max(1, Math.ceil(selected.length / 50));
  const shownPage = Math.min(page, pageCount - 1);

  function reset() {
    request.current++;
    setDataset(null); setSelection(EMPTY_FILTER); setPage(0); setError(''); setBusy(false);
    setMessage('Gegevens gewist uit dit scherm. Eerder gedownloade bestanden blijven op je apparaat.');
    if (fileInput.current) fileInput.current.value = '';
  }

  async function importFile(file?: File) {
    if (!file) return;
    const version = ++request.current;
    setBusy(true); setError(''); setMessage('');
    try {
      if (file.size > MAX_BYTES) throw new Error('Het bestand is groter dan 2 MiB.');
      let contents: string;
      try { contents = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()); }
      catch { throw new Error('Gebruik een geldig UTF-8-bestand. Sla je spreadsheet opnieuw op als CSV UTF-8.'); }
      const visits = parseVisits(contents);
      if (version !== request.current) return;
      setDataset({ visits, name: file.name, synthetic: false }); setSelection(EMPTY_FILTER); setPage(0);
      setMessage(`${visits.length} bezoeken geïmporteerd. De brongegevens zijn niet onafhankelijk geverifieerd.`);
    } catch (err) {
      if (version === request.current) setError(`${err instanceof Error ? err.message : 'Bestand kon niet gelezen worden.'} De vorige geldige dataset blijft behouden.`);
    } finally {
      if (version === request.current) {
        setBusy(false);
        if (fileInput.current) fileInput.current.value = '';
      }
    }
  }

  function exportReport(format: 'csv' | 'html') {
    if (!dataset || !selected.length || invalidRange) return;
    downloadFile(`portpulse-bezoeken.${format}`, format === 'csv' ? visitsCsv(selected) : reportHtml(selected, dataset.name, selection, dataset.synthetic), format === 'csv' ? 'text/csv;charset=utf-8' : 'text/html;charset=utf-8');
    setMessage(`${selected.length} geselecteerde bezoeken geëxporteerd als ${format.toUpperCase()}.`);
  }

  return (
    <section className="visit-analysis" aria-labelledby="visit-heading">
      <div>
        <p className="text-cyan-300 text-xs uppercase tracking-widest mb-2">Eigen data · lokaal in je browser</p>
        <h2 id="visit-heading" className="text-white text-2xl font-bold">Van bezoekbestand naar wachttijdrapport</h2>
        <p className="mt-2">Importeer afgeronde bezoeken. Dit scherm gebruikt jouw CSV, zonder terminalfactoren of demo-KPI’s. De andere tabbladen blijven synthetische voorbeelden.</p>
        <p className="mt-2 text-sm">Geen upload, account of opslag door deze app. Herladen wist de sessie. Gebruik bij voorkeur gepseudonimiseerde bezoek-ID’s; downloads kunnen vertrouwelijke gegevens bevatten.</p>
      </div>
      <div className="visit-actions">
        <label className="visit-file-label" htmlFor="visits-csv">Bezoekbestand (CSV, maximaal 2 MiB en 10.000 bezoeken)
          <input ref={fileInput} id="visits-csv" type="file" accept=".csv,text/csv" disabled={busy} aria-describedby="csv-help" onChange={event => { void importFile(event.target.files?.[0]); }} />
        </label>
        <button onClick={() => downloadFile('portpulse-voorbeeld.csv', SAMPLE_CSV, 'text/csv;charset=utf-8')}>Download CSV-voorbeeld</button>
        <button disabled={busy} onClick={() => {
          request.current++; setDataset({ visits: parseVisits(SAMPLE_CSV), name: 'Synthetisch voorbeeld', synthetic: true }); setSelection(EMPTY_FILTER); setPage(0); setError(''); setMessage('Drie synthetische voorbeeldbezoeken geladen.');
        }}>Probeer voorbeelddata</button>
        <button onClick={reset}>Wis gegevens</button>
      </div>
      <details id="csv-help">
        <summary>CSV-formaat en berekeningen</summary>
        <p className="mt-2">Verplichte kolommen: <code>{COLUMNS.join(', ')}</code>. Komma of puntkomma; UTF-8; extra kolommen worden genegeerd. truck_id is een uniek bezoek-ID. Gebruik ISO-tijden met Z of een expliciete tijdzone. Jaar 2000–2100; aankomst ≤ servicestart ≤ vertrek; maximaal zeven dagen per bezoek. Bij één fout wordt het hele bestand geweigerd.</p>
        <p className="mt-2">Wachten = servicestart − aankomst; service = vertrek − servicestart. P95 is de gesorteerde positie ceil(0,95 × aantal). Datums en shifts gebruiken de aankomst in UTC, ook bij middernacht. Geen kosten- of besparingsschatting. CSV-export neutraliseert tekst die als spreadsheetformule kan worden gelezen.</p>
      </details>
      {busy && <p role="status">Bestand controleren…</p>}
      {error && <p role="alert" className="visit-error">{error}</p>}
      <p role="status" className="text-cyan-200 text-sm">{message}</p>
      {!dataset ? <p className="visit-empty">Nog geen gegevens. Kies een CSV-bestand of probeer de drie duidelijk gemarkeerde voorbeeldbezoeken.</p> : <>
        <p className="break-words"><strong className="text-white">Bron: {dataset.name}</strong> · {dataset.synthetic ? 'SYNTHETISCH VOORBEELD' : 'Eigen CSV · niet onafhankelijk geverifieerd'} · {dataset.visits.length} bezoeken totaal</p>
        <div className="visit-filters">
          <label>Vanaf aankomstdatum (UTC)<input type="date" value={selection.from} onChange={e => { setSelection({ ...selection, from: e.target.value }); setPage(0); }} /></label>
          <label>Tot en met (UTC)<input type="date" value={selection.to} onChange={e => { setSelection({ ...selection, to: e.target.value }); setPage(0); }} /></label>
          <label>Aankomstshift (UTC)<select value={selection.shift} onChange={e => { setSelection({ ...selection, shift: e.target.value }); setPage(0); }}><option value="">Alle shifts</option>{SHIFTS.map(shift => <option key={shift}>{shift}</option>)}</select></label>
          <button onClick={() => { setSelection(EMPTY_FILTER); setPage(0); }}>Wis filters</button>
        </div>
        {invalidRange && <p role="alert" className="visit-error">De begindatum ligt na de einddatum. Pas de datums aan of wis de filters.</p>}
        <p role="status">{selected.length} van {dataset.visits.length} bezoeken geselecteerd</p>
        {selected.length ? <>
          <dl className="visit-kpis">
            <div><dt>Gem. wachttijd</dt><dd>{formatMinutes(summary.avgWait)} min</dd></div>
            <div><dt>P95-wachttijd</dt><dd>{formatMinutes(summary.p95Wait)} min</dd></div>
            <div><dt>Totaal wachten</dt><dd>{formatMinutes(summary.totalWait)} min</dd></div>
            <div><dt>Gem. servicetijd</dt><dd>{formatMinutes(summary.avgService)} min</dd></div>
          </dl>
          <div className="visit-table-wrap" tabIndex={0} role="region" aria-label="Bezoektabel, horizontaal scrollbaar"><table>
            <caption>Bezoeken · {shownPage * 50 + 1}–{Math.min((shownPage + 1) * 50, selected.length)} van {selected.length}</caption>
            <thead><tr><th scope="col">Bezoek-ID</th><th scope="col">Contractor</th><th scope="col">Aankomst (UTC)</th><th scope="col">Shift (UTC)</th><th scope="col">Wachten (min)</th></tr></thead>
            <tbody>{selected.slice(shownPage * 50, (shownPage + 1) * 50).map(visit => <tr key={visit.id}><th scope="row">{visit.id}</th><td>{visit.contractor}</td><td>{dayOf(visit)} {new Date(visit.arrived).toISOString().slice(11, 19)}</td><td>{shiftOf(visit)}</td><td>{formatMinutes(waitMinutes(visit))}</td></tr>)}</tbody>
          </table></div>
          {pageCount > 1 && <div className="visit-actions"><button disabled={shownPage === 0} onClick={() => setPage(shownPage - 1)}>Vorige pagina</button><span>Pagina {shownPage + 1} van {pageCount}</span><button disabled={shownPage === pageCount - 1} onClick={() => setPage(shownPage + 1)}>Volgende pagina</button></div>}
        </> : !invalidRange && <p className="visit-empty">Geen bezoeken voor deze selectie. Wis de filters om alle bezoeken terug te zien.</p>}
        <div className="visit-actions">
          <button disabled={!selected.length || busy} onClick={() => exportReport('csv')}>Download geselecteerde bezoeken (CSV)</button>
          <button disabled={!selected.length || busy} onClick={() => exportReport('html')}>Download shift- en perioderapport (HTML)</button>
        </div>
        <p className="text-sm">Het HTML-rapport groepeert alle geselecteerde bezoeken per dag en shift. Open het bestand en kies Afdrukken → Opslaan als PDF. De CSV bevat alle geselecteerde rijen, ook buiten de zichtbare tabelpagina.</p>
      </>}
    </section>
  );
}

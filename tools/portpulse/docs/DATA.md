# Local visit-data contract

Use **Eigen data** for imported visits. Other tabs and their header CSV download
remain synthetic terminal scenarios. Data is retained in React memory across tab
changes, not in localStorage, cookies or a server. Reload or **Wis gegevens**
clears the current dataset. Downloaded files are not deleted by the app.

## Input

UTF-8 CSV, comma or semicolon delimiter. The first nonempty record supplies the
header. Columns may be reordered; these case-sensitive names are required:

```csv
truck_id,contractor,arrived_at,service_started_at,departed_at
visit-001,Example,2026-12-01T06:00:00Z,2026-12-01T06:30:00Z,2026-12-01T07:00:00Z
```

- `truck_id` is a unique **visit** ID, not necessarily a registration plate. Use
  pseudonyms where possible. One truck returning twice needs distinct visit IDs.
- ID and contractor are trimmed, required, limited to 100 characters and cannot
  contain control characters. Leading/trailing whitespace is discarded.
- Timestamps require full seconds and an explicit `Z` or numeric offset, with
  optional 1–3 fractional digits. Calendar dates and offsets are validated;
  years must be 2000–2100. The order is arrival ≤ service start ≤ departure.
- Visits must be completed and cannot span more than seven days. No future-date
  restriction or claim of independently verified source data is made.
- Maximum 2 MiB, 10,000 visits, 30 columns and 500 characters per cell.
- Quoted cells, escaped double quotes, LF/CRLF and a UTF-8 BOM are accepted.
  Empty records are skipped. Duplicate header names are rejected. Extra columns
  are ignored, including the calculated columns in this app's CSV export.
- A single invalid row rejects the entire file. The previous valid dataset stays
  visible; no partial success is reported. The error identifies the logical
  data-row number, not necessarily a physical line in multiline CSV.

The app does not discover arbitrary NAVIS/SAP export schemas. Map your export to
this contract before importing it. No vendor connection or credential is needed.

## Calculations

- Waiting minutes = (service start − arrival) / 60,000 milliseconds.
- Service minutes = (departure − service start) / 60,000.
- Total visit minutes = (departure − arrival) / 60,000.
- Averages weight each visit equally. Total waiting time sums visit waiting time.
- P95 is the nearest-rank value: sort waits, take position ceil(0.95 × count).
- All filtering and grouping use **arrival in UTC**, regardless of the input
  offset or viewer's locale. Date bounds are inclusive. Day shift is [06,14),
  evening [14,22), night [22,24) ∪ [00,06). A night shift is split by calendar
  arrival day; it is not grouped into a terminal's local operational shift date.
- Rounding is for display/export only, never before aggregate calculation.
- No cost, saving, cause, efficiency score or real-time state is inferred.

## Output

The paginated screen shows at most 50 visits per page. Both exports use **all
selected visits**, not just the visible table page.

CSV retains source timestamps normalized to UTC, plus waiting, service and total
minutes (three decimal places). All cells are quoted. Strings that could be
interpreted as spreadsheet formulas after leading whitespace are prefixed with
an apostrophe. This intentionally changes those text values; exports do not
promise byte-identical source round trips.

The standalone HTML report includes the source filename, selected dates and
shift, generation time, sample/own-data label, summary, per-day/shift groups and
calculation notes. It escapes user strings, contains no scripts or external
resources and sets a restrictive CSP. Open it and choose **Print → Save as PDF**.
PDF layout is browser-dependent; no PDF file is generated automatically.

Use only data you may process. Files, names and visit details can be sensitive.
There is no telemetry or network submission by this feature; browser extensions,
downloads, device policy and GitHub Pages access logs are outside that claim.

# CSV workflow verification — 29–30 December 2026

## Scope

Flow: **Eigen data → select CSV → validate → filter UTC arrival dates/shift →
inspect waiting times → download selected visits and printable report**.

The Browser plugin was not available. Validation used the repository's
Playwright 1.65.1 Chromium workflow, plus a separate visual pass. Desktop viewport
1440×1000 and mobile emulation 390×844; Node 24.22.2 on macOS ARM64.

## Actual local results

| Check | Result |
|---|---|
| `npm run lint` | Passed |
| `npm run test:unit` | 14 tests passed |
| `npm run test:e2e` | Production build and 14 browser tests passed (7 per viewport) |
| `npm audit` after compatible lockfile updates | 0 vulnerabilities reported |
| `git diff --check` | Passed |
| Page identity, meaningful content, framework overlay | Correct title/content; no Vite overlay |
| New data workflow console health | No captured runtime errors or console errors; separate visual run also had no warnings |
| Screenshot inspection | Desktop/mobile inspected; no page-level horizontal overflow; wide table scrolls within its labelled region |
| HTML report | Rendered in Chromium; printed to a 114,356-byte A4 PDF with a valid PDF header |

The same source snapshot was exercised in Logistics-Master with its existing Vite
8.4.0 build chain: lint, 14 unit tests and 14 browser tests passed; npm audit
reported 0 vulnerabilities. Its build retains a non-blocking >500 kB chunk-size
warning. The standalone app uses patched Vite 6.4.6 and split assets. No framework
major migration was introduced here.

## Covered behavior

- Known waiting/service totals, nearest-rank P95, timezone normalization and exact
  shift boundaries.
- Required/duplicate columns, malformed quotes, duplicate visit IDs, missing
  values, invalid dates/offsets, event ordering, size/cell/row bounds and encoding.
- A rejected file preserves the previous dataset; no partial success.
- Inclusive date filtering, shift filtering, empty and reversed-date recovery.
- CSV/HTML downloads contain all selected visits, including rows beyond page 1.
- Spreadsheet-formula neutralization, HTML escaping and explicit source labels.
- Dataset survives tab changes and clears on reset/reload.
- No network request observed during import, analysis and export in the browser
  test; no dataset persistence is implemented.
- Keyboard activation, visible focus, terminal-selector Escape recovery, named
  inputs, live status/error messages and a skip link.

## Boundaries

These are automated/AI-assisted engineering checks, not independent human
usability testing. No real participant session is claimed. No physical mobile
device, Safari, Firefox, assistive-technology certification or arbitrary vendor
export format was tested. Printing was tested in Chromium; another browser can
paginate differently. A zero audit result is a dated dependency finding, not a
security certification. Recharts 2.x still emits an upstream maintenance warning;
its major-version migration is outside this focused change.

Historical verification files remain dated evidence for their own revisions;
they do not describe the new workflow.

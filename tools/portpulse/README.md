> Deze map is een portfoliosnapshot. De actieve bron en browserdemo staan in [phlppgdfry/portpulse](https://github.com/phlppgdfry/portpulse). Deze snapshot is bijgewerkt op 29 december 2026 met de lokale CSV-analyse. Draai de lokale opdrachten vanuit tools/portpulse wanneer je vanuit Logistics-Master werkt.

<div align="center">

[![Portfolio demo](https://github.com/phlppgdfry/portpulse/actions/workflows/portfolio-pages.yml/badge.svg)](https://github.com/phlppgdfry/portpulse/actions/workflows/portfolio-pages.yml)

<img src="public/favicon.svg" width="72" alt="PortPulse logo" />

# PortPulse

### Dead Time Analytics voor haventerminals

**Analyseer wachttijden uit je CSV, lokaal in je browser. Verken daarnaast een synthetische terminaldemo.**

[![Live Demo](https://img.shields.io/badge/▶%20Open%20Live%20Demo-GitHub%20Pages-06b6d4?style=for-the-badge&logoColor=white)](https://phlppgdfry.github.io/portpulse/)
&nbsp;
[![GitHub](https://img.shields.io/badge/Broncode-GitHub-1f2937?style=for-the-badge&logo=github&logoColor=white)](https://github.com/phlppgdfry/portpulse)

</div>

---

## Interactive portfolio

**[Open the demo](https://phlppgdfry.github.io/portpulse/)** · [Two-minute walkthrough](docs/PORTFOLIO.md) · [Verification notes](docs/VERIFICATION.md)

No credentials required. **Eigen data** analyses a user-selected CSV entirely in
the browser. The other tabs use synthetic sample data. This independent project
has no connection to an operating terminal, ERP system or AI model. Companies
named in the terminal scenarios did not supply or endorse the example metrics.

## Eigen CSV → wachttijden → rapport

1. Open **Eigen data**. Download the example CSV, or choose **Probeer voorbeelddata** for three explicitly synthetic visits.
2. Select your UTF-8 CSV with the columns `truck_id,contractor,arrived_at,service_started_at,departed_at`.
3. Filter inclusive arrival dates and arrival shift, all in **UTC**. Inspect average, P95 and total waiting time, plus average service duration.
4. Download all selected visits as CSV, or a period/shift summary as a self-contained HTML report. Open HTML and print to PDF using your browser.
5. Choose **Wis gegevens** to clear this session. Reloading also clears it; changing tabs retains it.

No upload, account, telemetry or persistent dataset storage. Downloads remain on
your device. Prefer pseudonymous visit IDs. A successful import validates the
format and chronology, not the truth of the source data. The analysis does not
infer costs, savings, root causes or operational efficiency.

**Limits:** 2 MiB, 10,000 completed visits, 30 columns, unique visit IDs,
ISO timestamps with an explicit timezone, years 2000–2100 and a maximum seven-day
visit. Comma/semicolon delimiters, quoted values and UTF-8 BOM are accepted.
Unknown extra columns are ignored. One invalid row rejects the entire file and
preserves the previous valid dataset. [Data contract and calculations](docs/DATA.md).

![Actual desktop demo](docs/screenshots/desktop.png)

<details><summary>Mobile preview</summary>

<img src="docs/screenshots/mobile.png" width="300" alt="Mobile view of the working portfolio demo" />

</details>

---

## Wat lost dit op?

In een drukke zeehaven zoals Zeebrugge verwerken terminals dagelijks **honderden trucks**.  
Elke truck die wacht, kost geld. Elke crane die stilstaat, kost geld. Elke shift die slecht loopt, kost geld.

**De onderzoeksvraag:** hoeveel tijd ligt er tussen aankomst en servicestart, en hoe verschilt dat per periode?

Bezoekgegevens kunnen verspreid zitten over spreadsheets en terminalsoftware. Deze app biedt een kleine lokale analyse van expliciet aangeleverde tijdstempels; een generieke TOS- of SAP-importconnector is niet geïmplementeerd.

De terminaldemo laat daarnaast zien hoe een operationeel dashboard eruit kan zien, met duidelijke synthetische scenario’s.

---

## Functies van de synthetische demo

### Dashboard
- **Gesimuleerde kostenteller** — een voorbeeldbedrag loopt op met verstreken demotijd; geen gemeten kosten
- **5 KPI-kaarten** — gem. wachttijd, dead time uren, kosten, trucks verwerkt, efficiëntiescore
- **Voorbeeldmeldingen** — fictieve knelpunten met ernst, locatie en aantal trucks
- **Wachttijd chart** — area chart per uur met congestion pieken en KPI-drempelwaarde
- **Voorbeeldknelpunten** — drie scenario’s met progressiebalk en illustratieve tijdstempels

### Analyse
- **Week trend overzicht** — efficiëntiescore en wachttijd per dag van de week
- **Congestion heatmap** — 12 lanes × 24 uur, kleurcodering groen→rood per tijdslot
- **Shift performantie** — dag / avond / nacht vergelijking op score en wachttijd
- **Dead time oorzaken** — gestapelde verdeling: gate congestion, kraan stilstand, douane, shift overdracht

### Contractors
- **Ranking tabel** — gesorteerd op efficiëntiescore met trend (verbeterend / stabiel / verslechterend)
- **Zoekfunctie** — filter op contractor naam
- **Berekende vergelijking** — verschil in gemiddelde wachttijd × truckvolume × afgeleid uurtarief, inclusief formule en scenario-aannames; past zich aan de zoekselectie aan

### AI Insights (vooraf geschreven demo-aanbevelingen)
- **Scenariodoorrekening** — som van de voorbeeldbedragen × terminalfactor; jaarbedrag = weekscenario × 52
- **4 illustratieve aanbevelingen** — met expliciete aannames en illustratieve bedragen
  - Kostenbesparing: routing optimalisaties
  - Aandachtspunten: verzwakkende contractors
  - Patroon detectie: structurele pieken

### Terminal Switcher
- **4 terminals** — ZCT, ICO, CSP, DP World Zeebrugge
- Demo-KPI’s schalen met vaste illustratieve factoren. Eigen CSV-metingen worden nooit geschaald. De grafiekreeksen en voorbeeld-events zijn gedeeld tussen de terminals en niet afgeleid uit de eigen CSV.

---

## Tech Stack

| Laag | Technologie |
|---|---|
| Framework | React 18 + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Grafieken | Recharts |
| Iconen | Lucide React |
| State | React Context |
| Deploy | GitHub Pages |

---

## Lokaal draaien

```bash
git clone https://github.com/phlppgdfry/portpulse.git
cd portpulse
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Afgerond en bewust buiten scope

- Optioneel: Supabase backend — echte real-time events via WebSockets
- [x] Lokale CSV-import volgens het gedocumenteerde bezoekschema; geen generieke NAVIS/SAP-connector
- Optioneel: GPS integratie — truck tracking binnen het terminal terrein
- Optioneel: Multi-terminal dashboard — vergelijk 2 terminals naast elkaar
- Optioneel: Mobiele app — chauffeurs melden events via QR-scan
- Optioneel: Email alerts — automatische notificaties bij kritieke bottlenecks
- [x] CSV demonstratierapport met terminal-KPI’s en voorbeeld-events
- [x] Periode- en shiftrapport als zelfstandig HTML-bestand, afdrukbaar naar PDF via de browser; geen ingebouwde PDF-engine

Er zijn geen verdere featurebeloften. Realtime koppelingen, GPS, mobiele apps en notificaties vereisen afzonderlijke eisen, gegevens en onderhoud. Nieuwe uitbreiding volgt uit echte gebruikersfeedback.

---

## Waarom dit werkt

Havens denken in **throughput**, **minuten** en **utilization**.

Illustratieve rekenvoorbeelden, geen gemeten resultaten of gegarandeerde besparingen:

| Verbetering | Impact |
|---|---|
| 7 min sneller per truck bij 1.200 trucks/dag | **+140 uur/dag beschikbaar** |
| 1 bottleneck minder per shift | **−€8.400/week kosten** |
| Lane routing optimalisatie | **€18.600/week bespaard** |

De demo toont hoe zulke hypotheses zichtbaar en controleerbaar worden. Werkelijke besparingen vereisen gevalideerde operationele data.

---

## Contact

**Philippe Godfroy**  
Zeebrugge, België  
[github.com/phlppgdfry](https://github.com/phlppgdfry)

---

<div align="center">
  <sub>Onafhankelijk logistiek portfolio van Philippe Godfroy · geen operationele terminaldienst</sub>
</div>

## Earlier portfolio release

[Final source snapshot — 15 November 2026](https://github.com/phlppgdfry/portpulse/releases/tag/portfolio-2026-11-15) · [Verification evidence](docs/VERIFICATION.md)


## Portfolio refinement — 24 November 2026

Contractor recommendations now compare the visible contractors using observed sample wait times, truck volume and a derived hourly rate. Empty searches explain how to recover; all alert close buttons have accessible names. The comparison is a synthetic scenario, never a guaranteed weekly saving.

Browser checks run before every default-branch Pages deployment, in Chromium at 1440×1000 and 390×844. They exercise filters, empty states and actual downloads. Run `npm ci` followed by `npm run test:e2e`. CI retains the HTML report and failure traces. Mobile here means Chromium emulation, not a physical-device or Safari certification.

[Current refined source release — 24 November 2026](https://github.com/phlppgdfry/portpulse/releases/latest). Browser checks also run on pull requests.

## Local-data update — 29 December 2026

CSV import, UTC period/shift filters, waiting-time summaries, CSV export and printable HTML reporting are implemented. The user-data screen is separate from all synthetic terminal scenarios. Keyboard navigation includes visible focus, a skip link and Escape recovery from the terminal selector. Tests cover invalid input, retained data after a rejected import, empty filters, pagination, actual downloads and the absence of network requests during local analysis. Independent human usability testing remains unperformed; automated browser checks do not replace it.

Run `npm run lint` and `npm run test:e2e` (Node 22.18+ or 24, Chromium installed). The latter runs unit tests, a production build and desktop/mobile Chromium checks. See [current verification](docs/VERIFICATION-2026-12-29.md).

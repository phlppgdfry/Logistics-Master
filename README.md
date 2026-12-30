# Logistics Master

**A portfolio of operational data products, simulations and case studies for ports and supply chains.**

This repository turns logistics problems—yard capacity, ETA uncertainty, terminal delays, empty mileage and operational visibility—into working prototypes, data models and decision-support tools. It is a portfolio and learning repository: each item clearly represents either a runnable prototype, a case study or research.

> Looking for a quick tour? Try a browser demo below, then explore the source. For the scope of company-specific material, read the [public-source and independence notice](./DISCLAIMER.md).

## Try a project in your browser

| Project | Try it | What to explore |
|---|---|---|
| Terminal Operations Simulator | [Open the guided tour](https://phlppgdfry.github.io/terminal-operating-system-sim/?tour) | Compare yard strategies, interrupt a crane and change gate capacity in a browser simulation. |
| PortPulse | [Open the interactive demo](https://phlppgdfry.github.io/portpulse/) | Analyse a visit CSV locally, filter UTC dates/shifts and download reports; synthetic terminal scenarios stay separate. |

These links open the standalone projects. Their current versions may differ from the snapshots collected here. They are demonstrations and portfolio work.

**Help improve a workflow:** [report a problem or confusing step](https://github.com/phlppgdfry/Logistics-Master/issues/new/choose). New here? Read the [contribution guide](CONTRIBUTING.md) for a small first contribution and the right place to send it.

## Start here

| Project | What it demonstrates | Stack / evidence |
|---|---|---|
| [`tools/eco-match-engine`](./tools/eco-match-engine) | Matching open trips to reduce empty mileage | Python, FastAPI, tests, impact model |
| [`apps/shipment-tracking-platform`](./apps/shipment-tracking-platform) | Shipment-visibility platform | .NET, Clean Architecture, CQRS, Azure |
| [`tools/portpulse`](./tools/portpulse) | Terminal dead-time analytics | TypeScript dashboard, KPI design |
| [`apps/tos-sim`](./apps/tos-sim) | Terminal-operating-system simulation | Operations modelling, EDI flows, training |
| [`intelligence/logistics-intel`](./intelligence/logistics-intel) | Zeebrugge logistics market intelligence | Structured research, company/stack signals |

## Repository map

| Area | Contains |
|---|---|
| [`apps/`](./apps) | Larger end-to-end prototypes: capacity exchange, shipment tracking, TOS and supply-chain workflows |
| [`tools/`](./tools) | Focused operational utilities: ETA, dwell time, delay risk, optimisation and dashboards |
| [`intelligence/`](./intelligence) | Market and technology intelligence for port logistics |
| [`companies/`](./companies) | Clearly labelled public-source research and illustrative case material |
| [`knowledge/`](./knowledge) | Notes and reference material on enterprise logistics technology |
| [`docs/case-studies/`](./docs/case-studies) | Business-analysis and process-improvement case studies |

## What this portfolio shows

- **Logistics domain thinking** — terminal, warehouse, transport and supply-chain workflows translated into measurable operational problems.
- **Engineering** — APIs, dashboards, data pipelines, simulations, tests and deployable prototypes.
- **Data and analysis** — KPI models, structured datasets, validation workflows and decision-support views.
- **Product and business analysis** — user needs, process design, ROI framing and implementation trade-offs.

## Project maturity

This is a deliberately mixed portfolio. Individual folders may be one of the following:

| Label | Meaning |
|---|---|
| **Runnable prototype** | A working technical demonstration; not presented as a production deployment. |
| **Case study** | A structured analysis of a realistic business or operational problem. |
| **Research** | Public-source desk research and technology mapping. |
| **Concept** | An illustrative product or architecture direction, intended to prompt discussion. |

## Use and attribution

The code and documentation are published under the repository's [Professional Portfolio & Implementation License](./LICENSE.md). Company names and marks remain the property of their respective owners; their presence here does not imply endorsement, a partnership or access to non-public systems or information. Details are in the [disclaimer](./DISCLAIMER.md).

## Contact

[LinkedIn](https://www.linkedin.com/in/philippe-godfroy/) · [GitHub](https://github.com/phlppgdfry) · [philippegodfroy.com](https://philippegodfroy.com)

Built and maintained by Philippe Godfroy.

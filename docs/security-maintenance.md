# Dependency maintenance — 27 December 2026

This update refreshes dependencies in seven collected JavaScript applications. It does not change framework major versions or deploy the applications.

## Scoped overrides

Three dependencies were pinned to vulnerable versions by their parent build tools. A normal compatible audit fix could not replace them. The root package manifests now scope these overrides to those parents:

| Application                  | Parent                          | Dependency              | Override | Advisory                                                                 |
| ---------------------------- | ------------------------------- | ----------------------- | -------- | ------------------------------------------------------------------------ |
| Both EcoLoad frontend copies | `@angular-devkit/build-angular` | `http-proxy-middleware` | `4.2.2`  | [GHSA-hvp5-3mrg-q5hg](https://github.com/advisories/GHSA-hvp5-3mrg-q5hg) |
| Both EcoLoad frontend copies | `@angular-devkit/build-angular` | `terser`                | `5.51.3` | [GHSA-6jpm-p5cq-9q44](https://github.com/advisories/GHSA-6jpm-p5cq-9q44) |
| YardExx                      | `prisma`                        | `mysql2`                | `3.25.0` | [GHSA-f763-mv98-7rv9](https://github.com/advisories/GHSA-f763-mv98-7rv9) |

These are maintenance exceptions, not permanent replacement policies. When updating Angular's builder or Prisma, check whether their dependency declarations now select patched versions. Remove each override only after regenerating the lockfile, reviewing the resulting versions and rerunning the audit and build. Do not use `npm audit fix --force` as an automatic framework migration.

Other lockfile updates select compatible patches for cross-spawn, minimatch, brace-expansion and semver, and compatible updates for es-toolkit and the DOM parser dependencies where applicable.

## Recorded local validation

Node 24.22.2, with a clean `npm ci --ignore-scripts --no-fund --no-audit` in each directory:

| Directory                             | Audit after update         | Application check                                                                     |
| ------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------- |
| `tools/portpulse`                     | 0 reported vulnerabilities | TypeScript and Vite production build passed                                           |
| `tools/delay-dna`                     | 0 reported vulnerabilities | TypeScript and Vite production build passed                                           |
| `apps/yardexx`                        | 0 reported vulnerabilities | Prisma generation, Next.js production build and 6 database-configuration tests passed |
| `apps/yardex/server`                  | 0 reported vulnerabilities | Local `/api/health` returned HTTP 200 with synthetic configuration                    |
| `tools/yard-slot-sharer/server`       | 0 reported vulnerabilities | Local `/api/health` returned HTTP 200 with synthetic configuration                    |
| `apps/ecoload/frontend`               | 0 reported vulnerabilities | Angular production build passed                                                       |
| `companies/ecs/apps/ecoload/frontend` | 0 reported vulnerabilities | Angular production build passed                                                       |

The existing TLS test and three chart-lifecycle tests also passed. The two API smoke checks did not exercise database-backed workflows. YardExx compilation used a synthetic loopback database URL and did not provision, migrate or seed a database.

Existing build warnings remain: the Vite applications produce chunks above 500 kB, and YardExx reports Edge Runtime compatibility warnings from jose. A successful build and a clean advisory audit do not establish complete application security.

## Repeatable checks

The Dependency quality workflow installs and audits all seven locked graphs and builds the five frontend applications on relevant pull requests and pushes. Install lifecycle scripts remain disabled; Prisma generation is an explicit build step. The two server applications receive installation and advisory checks in that workflow; their local HTTP smoke results above are separately recorded.

Audit results are point-in-time registry observations and may change when new advisories are published. Keep this record dated rather than treating it as a live security badge.

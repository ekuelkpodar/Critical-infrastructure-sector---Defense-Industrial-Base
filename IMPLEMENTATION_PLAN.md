# Implementation plan and status

Source of truth for what is **done and tested**, **done but not fully tested**, **pending** and **blocked**. Last updated 2026-12-19.

Legend: ✅ implemented and covered by automated tests · 🟡 implemented, checked by hand or only partly tested · ⬜ not implemented · ⛔ blocked on something external.

## Origin

The Defense Industrial Base Intelligence Atlas (Sector 06 of 16) is built on the Chemical Intelligence Atlas (Sector 01) as its architectural, visual and functional blueprint: same monorepo, schema, publication workflow, disclosure layer, design system and module framework, with sector identity, data, content and several modules replaced. The requested specification file `Defense-Industrial-Base-Atlas-Claude-Code.md` was **not present** in the repository when this work was done; scope was taken from the request (industrial ecosystem, procurement, economic intelligence, R&D, regulatory intelligence, defensive cybersecurity, CMMC education, knowledge graph, simulation laboratory, learning academy, compatibility with the unified 16-sector platform). If that file is added later, reconcile this plan against it.

## Verification performed (2026-12-19)

| Check | Result |
|---|---|
| `pnpm test:api` (pytest, SQLite) | 82 passed |
| `pnpm test:web` (Vitest) | 12 passed |
| `pnpm test:e2e` (Playwright, Chromium) | 97 passed: 56 routes render without errors plus a not-found check; 10 user flows; axe WCAG 2.2 AA scan of 10 pages in light and dark themes with no serious or critical violations; 9 mobile-viewport layout checks and the mobile navigation drawer |
| `pnpm typecheck`, `uv run ruff check .` | clean |
| `next build` | succeeds |
| `atlas seed` on an empty database | 0 warnings, 0 dangling references; knowledge graph 448 nodes, 2,566 edges |
| Live data sources, 2026-12-19 | USAspending API, Census CBP bulk files, OpenAlex, eCFR versioner API, Federal Register API: reachable and ingested. BLS public API: refused (keyless daily threshold) on 2026-12-19; succeeded on 2026-12-20 (713 observations). Census Data API: requires a key |
| Regulatory verification (`atlas ingest verify-regulations`) | 14 regulations checked; every cited CFR part is in the current eCFR; Federal Register publication and effective dates match the content for the CMMC program rule (89 FR 83092: 2024-10-15 / 2024-12-16), the DFARS CMMC rule (90 FR 43560: 2025-09-10 / 2025-11-10) and the 2020 DFARS interim rule (85 FR 61505: 2020-09-29 / 2020-11-30) |
| Manual browser review | Home, overview, procurement, CMMC, capability, regulation, atlas, graph, ecosystem, cross-sector, supply chain (desktop, light and dark) |

Not verified: PostgreSQL run of the test suite for this sector (the code path is unchanged from the blueprint, where it passed); GitHub Actions on this repository; Docker; Firefox and Safari; real assistive technology; the generative assistant path (no API key); load testing.

## Phase 1 — Foundation and sector configuration

| Item | Status |
|---|---|
| Monorepo, settings, CLI, schema (49 tables + 4 views), publication workflow, disclosure layer — inherited from the blueprint | ✅ |
| `SectorConfig` for Sector 06 (`ATLAS_SECTOR=defense-industrial-base`, the default); Chemical config retained for the unified platform | ✅ |
| Sector-specific hard-coding generalised through `SectorConfig` (establishment dataset, headline entities, default atlas entity, classification roots, definition sources) | ✅ |
| Source registry: 80 sources, 7 datasets, 7 metrics | ✅ |
| Branding (Applied Insight, "Sector 06 of 16"), 7 groups / 38 modules, new icon set | ✅ |
| Platform integration contract (`/api/v1/platform/*`) for the unified Critical Infrastructure platform | ✅ (contract 1.0.0; consumers not yet built) |

## Phase 2 — Core intelligence

| Item | Status |
|---|---|
| National overview: 16 KPIs (8 procurement, 8 industry) with full provenance; 5 indicators listed as not available with reasons | ✅ |
| Government procurement page: DoD obligations FY2017–FY2025 by year, component, NAICS and state; Adaptive Acquisition Framework pathways (education) | ✅ |
| Defense manufacturing taxonomy: 30 NAICS 2022 codes with defense-versus-commercial descriptions; CBP statistics and DoD obligations side by side, never combined | ✅ (titles written from the NAICS manual; a re-check against the Census file is recommended) |
| Capability encyclopedia: 27 capability areas linked to NAICS codes and segments | ✅ |
| Seven segment pages (aerospace, shipbuilding, munitions and energetics, missiles and space, ground systems, electronics and C4ISR, microelectronics) plus sustainment | ✅ |
| Industrial ecosystem: 12 roles across supplier tiers and the organic industrial base, with NAICS crosswalk | ✅ |
| Facility types (13, generic), institutions (38: government, ecosystem bodies, research centres, 10 public companies at corporate level), critical materials (16) | ✅ |
| Economic intelligence and statistics explorers, CSV export with provenance | ✅ |
| Geographic atlas: DoD obligations by state of performance; CBP establishments, employment, payroll and change by state | ✅ |
| BLS producer prices (5 industries) and monthly aerospace employment, retrieved 2026-12-20 | ✅ 713 observations; shown on the overview and in the economy explorer as a separate dataset |
| PPI for guided missiles and space vehicles (336414) and small arms ammunition (332992) | ⛔ the BLS API reports these series do not exist; shown as not available |
| **Census defense trade** | ⛔ needs `ATLAS_CENSUS_API_KEY` |
| DoD budget authority / RDT&E, subcontract flows, supplier counts | ⬜ shown as not available |
| Atlas layers: R&D ecosystems, workforce, organic industrial base | ⬜ listed in the UI as planned |

## Phase 3 — Relationships

| Item | Status |
|---|---|
| Knowledge graph (448 nodes, 2,566 edges) with per-edge source, evidence, confidence and review date; four guided paths (CUI to certification, defending the supplier, mine to missile, munitions base) | ✅ |
| Supply chain: 30 tier categories, 58 links with evidence status, 8 resilience strategies, Sankey | ✅ |
| Cross-sector explorer: dependencies with all 15 other sectors in both directions | ✅ |
| Quantified flows | ⬜ widths are uniform and labelled as such |

## Phase 4 — Security, safety and regulation

| Item | Status |
|---|---|
| CMMC education center: levels, phase-in schedule with the current phase, requirements by family, 27 topics (program, assessment, information types, 14 NIST SP 800-171 families) | ✅ |
| Cyber threat categories (12), defensive control library (36 controls mapped to CSF 2.0 functions and SP 800-171 families), industrial technology (29) | ✅ |
| Physical and personnel security (8), emergency preparedness (6), industrial base resilience (8) | ✅ |
| Manufacturing and explosives safety (14 conceptual topics; no quantities, formulations or procedures) | ✅ |
| Incident library (8 case studies, 26 lessons) | ✅ |
| Regulatory library (26 documents, 47 version entries, legal status + verification date); automated eCFR / Federal Register check shown on 14 entries | ✅ |
| CMMC readiness self-assessment (16 domains, 59 plain-language prompts, radar, roadmap linking to CMMC family pages; explicitly not an assessment or SPRS score) | ✅ |

Content is original educational summary text citing public sources. It has **not** been reviewed by subject-matter experts or counsel. Points the content authors marked "verify" (for example DPA reauthorisation status, renumbered title 10 citations, some proposed-rule dates) are listed in the content itself.

## Phase 5 — Research, simulation and learning

| Item | Status |
|---|---|
| Simulation laboratory: four fictional DIB scenarios (sole-source disruption, surge inventory dynamics, supplier-tier network redundancy, depot repair queue) with seeds, uncertainty bands, sensitivity over defensive levers | ✅ |
| Research index: 116 OpenAlex records across 8 DIB themes | ✅; 🟡 relevance is query-based |
| Emerging technologies: the 14 DoD critical technology areas | ✅ |
| Learning academy: 16 courses, 48 lessons, 72 quiz questions | ✅ |
| DIB Intelligence Assistant: retrieval with citations; screening for weapons procedures, export-control evasion, supplier targeting and prompt injection | ✅ retrieval path; 🟡 generative path never exercised |

## Phase 6 — Sharing, administration and hardening

Inherited unchanged from the blueprint: accounts, sessions, CSRF, roles, rate limiting, audit log, account deletion, review queue, share links, collections restricted to public routes (now including `/capabilities`, `/procurement`, `/cmmc`, `/platform`). ✅

## Compatibility with the unified platform

| Consumer | Contract |
|---|---|
| 16-sector Critical Infrastructure Intelligence platform | `GET /platform/manifest`: contract version, sector identity, the 16-sector registry, content inventory, datasets, graph counts, export endpoints |
| Network Dynamics Engine | `GET /platform/exports/network`: typed nodes and directed, evidence-labelled links; weights are explicitly null |
| Regulatory Intelligence Knowledge Graph | `GET /platform/exports/regulatory-graph`: documents with legal status, verification date, official-source check and links to controls and topics |
| Autonomous Cyber Defense platform | `GET /platform/exports/control-mapping`: threats → controls → CSF 2.0 functions and SP 800-171 families (defensive content only) |

Knowledge-graph keys (`<prefix>:<slug>`), sector keys (`sector:<slug>`) and observation entity keys are stable across sectors.

## Acceptance criteria (from the request)

| Area | Status |
|---|---|
| Sector 06 with Applied Insight branding and design system | ✅ |
| Industrial ecosystem visualisation | ✅ |
| Government procurement | ✅ real USAspending data |
| Economic intelligence | ✅ real CBP and BLS data |
| Research and development | ✅ research index and emerging technologies; ⬜ RDT&E budget data |
| Regulatory intelligence | ✅ with automated verification |
| Defensive cybersecurity and CMMC education | ✅ |
| Knowledge graph | ✅ |
| Simulation laboratory | ✅ |
| Learning academy | ✅ |
| Compatibility with the unified platform and its engines | ✅ contract endpoints and tests |
| Tests run; data sources verified; functionality documented | ✅ (see verification table) |

## Known limitations

- No NAICS code is defense-only; industry statistics include commercial work. The Atlas says so wherever they appear and never derives "defense employment".
- DoD obligations are nominal, net of deobligations (some component values are negative) and exclude grants, other transactions and subcontracts.
- CBP covers 2017, 2022 and 2023; government-owned plants and shipyards are outside its scope.
- The search index is rebuilt in memory at start-up and after a review decision in that process only.
- README screenshots and the GitHub Pages project page (`docs/index.html`) were regenerated on 2026-12-19. Whether GitHub Pages is enabled for this repository was not checked.
- Legacy chemical content types (`chemicals`, `chemical_families`) remain in the schema and registry for the unified platform and are empty in this sector.

## Next steps, in priority order

1. Add a Census API key for trade. Refresh BLS monthly (`uv run atlas ingest bls`, then review and publish) so preliminary values are replaced by a new version.
2. Subject-matter and legal review of CMMC, regulatory, export-control and safety content; resolve the items marked "verify".
3. Add DoD budget (RDT&E and procurement) data from budget justification documents as a manually transcribed, cited snapshot.
4. Run the suite on PostgreSQL and in CI on this repository; run Docker Compose.
5. Exercise the generative assistant with an API key, including adversarial prompts about weapons, export evasion and supplier targeting.
6. Build the first consumer of the platform contract (Network Dynamics Engine) and freeze contract 1.x.

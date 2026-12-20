# Changelog

## 0.2.1 — 2026-12-20 (unreleased)

### Added
- BLS data loaded (retrieved 2026-12-20): monthly producer price indexes for NAICS 336411, 336412, 336413, 336611 and 334511, and seasonally adjusted CES employment for aerospace products and parts (3364), 713 observations. Shown as a separate "Producer prices and monthly employment" group on the overview and as its own dataset in the economy explorer.

### Changed
- The BLS adapter no longer requests the PPI series for 336414 and 332992, which the BLS API reports do not exist. The overview lists them as not available.
- BLS footnotes are stored as a short quality flag (`preliminary`), with the full footnote text in the observation note; previously the text was cut at 60 characters.
- The state and national profile in the atlas groups series by dataset as well as metric and entity, so CES and County Business Patterns employment are never merged.

## 0.2.0 — 2026-12-19 (unreleased) — Defense Industrial Base Intelligence Atlas

Sector 06, built on the Chemical Intelligence Atlas blueprint (below).

### Added
- `SectorConfig` for the Defense Industrial Base (default `ATLAS_SECTOR`); sector-specific values generalised out of the routers.
- Ingestion: USAspending.gov DoD contract obligations (FY2017–FY2025: national, component, top NAICS, state of performance); County Business Patterns for defense-relevant manufacturing; OpenAlex DIB queries; `regcheck` verification of regulatory citations against the eCFR and Federal Register. BLS and Census trade adapters retargeted (not loaded).
- Content: 30 NAICS codes, 8 segments, 27 capability areas, 16 critical materials, 12 ecosystem roles, 13 facility types, 38 institutions, 29 technologies, 12 threat categories, 36 controls, 27 CMMC topics, 22 security/preparedness/resilience topics, 14 safety topics, 26 regulations, 8 incidents, 16 courses, a 16-domain CMMC readiness template, four fictional simulation scenarios, 30-category supply chain and 15 cross-sector relationships. Knowledge graph: 448 nodes, 2,566 edges.
- Pages: government procurement, CMMC education center and topic pages, capability encyclopedia, platform contract; overview, home, atlas, ecosystem, industries, cross-sector, supply chain and regulation pages rewritten for the sector; regulation pages show the automated source check.
- Platform integration contract (`/api/v1/platform/*`) for the unified 16-sector platform, Network Dynamics Engine, Regulatory Intelligence Knowledge Graph and Autonomous Cyber Defense.
- Assistant screening for weapon and munition procedures, export-control evasion and supplier targeting.
- Tests: USAspending and eCFR/FR parsers, platform contract, CMMC verification, net-metric validation; e2e routes, flows and accessibility for the new modules (80 API, 12 unit, 97 end-to-end).

### Changed
- Validation accepts negative values for net metrics (`dod-contract-obligations`), where deobligations can exceed new obligations; all other metrics must still be non-negative.
- Playwright and the screenshot script accept `ATLAS_E2E_CHROMIUM` to use a pre-installed browser.

### Removed
- Chemical-only adapters (FAOSTAT, TRI, PubChem), snapshots, content and pages (chemicals, fertilizer, environment, trade). The chemical schema tables remain, empty, for the unified platform.


## 0.1.0 — 2026-12-15 (unreleased)

First working version.

### Added
- FastAPI backend with a 49-table schema, Alembic migration, SQLite and PostgreSQL support, and the `atlas` CLI (migrate, seed, ingest, review, set-role, serve).
- Publication workflow, data classifications, role-based access and a server-side disclosure layer.
- Ingestion adapters for Census County Business Patterns, BLS, FAOSTAT, EPA TRI, PubChem, OpenAlex and Census international trade (the last not yet run), with validation, versioned snapshots and a review queue.
- Seed content: 55 industries, 54 chemicals, 49 security controls, 29 technologies, 13 threat categories, 15 process-safety topics, 38 guidance topics, 12 incident case studies, 20 regulatory documents, 69 organisations, 24 courses; knowledge graph of 546 nodes and 2,625 edges.
- Next.js application with 36 modules: dashboard, taxonomy, encyclopedia with 3D structures, state atlas, knowledge graph, supply chain, cross-sector explorer, statistics explorers, security and safety libraries, simulation laboratory, research index, academy, reports and sharing, assistant, private self-assessment, data registry, administration.
- Accounts with sessions, CSRF protection, rate limiting, audit log and account deletion.
- Test suites: 68 API tests, 12 unit tests, 84 end-to-end, accessibility and mobile tests.
- Documentation set, CI workflow (passing on GitHub Actions) and a Docker Compose stack (not yet run).
- README screenshots (`scripts/capture-screenshots.mjs`) and a static project page for GitHub Pages (`docs/index.html`).

### Fixed during verification
- Region code columns were too narrow for census-region codes on PostgreSQL.
- Charts could take their first paint with light-theme colours in dark mode.
- The assistant's request screen missed some instruction-override phrasings.
- Small touch targets in related-link lists; horizontal overflow on the overview page at phone width.
- Uvicorn's access log recorded query strings; it is now disabled in favour of the path-only structured log.
- Deleting an account now also deletes that user's published collections.
- A fresh clone could not build the web app because `apps/web/public/` did not exist (found by the first CI run).
- Radar chart axis labels were clipped in narrow cards; long names now wrap.

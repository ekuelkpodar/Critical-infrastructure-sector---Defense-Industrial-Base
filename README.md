# Defense Industrial Base Intelligence Atlas

**Understanding, Visualizing and Protecting America's Defense Industrial Base** · Applied Insight · Sector 06 of the 16 U.S. critical infrastructure sectors

A working web application for learning about the U.S. Defense Industrial Base (DIB): what it builds, how its supplier tiers fit together, where Department of Defense contract dollars are committed (by state), which manufacturing industries carry the work, and how contractors protect controlled information and keep supply chains resilient — including a plain-language CMMC education center. It is built for students, engineers, small suppliers, defenders, researchers and policymakers.

It is deliberately **not** a facility directory, a contractor-vulnerability list or a reconnaissance tool: there are no facility locations, program details, inventories, network details or security assessments of real organisations anywhere in it. See [DISCLOSURE_POLICY.md](DISCLOSURE_POLICY.md).

It is built on the [Chemical Intelligence Atlas](https://github.com/ekuelkpodar/Critical-infrastructure-sector---Chemical) (Sector 01) as its architectural, visual and functional blueprint, and exposes a platform contract for the future unified 16-sector Critical Infrastructure Intelligence platform.

![National overview: DoD obligations and industry KPIs with period, scope, source and verification date](docs/screenshots/overview.png)

## Screenshots

All screenshots are of the running application with the data committed in this repository. Regenerate them with `node scripts/capture-screenshots.mjs` while the app is running.

| | |
|---|---|
| **Government procurement** — DoD contract obligations FY2017–FY2025 by year, component, industry and state.<br>![Government procurement](docs/screenshots/procurement.png) | **CMMC education center** — levels, phase-in schedule and the 14 requirement families, with verified rule dates.<br>![CMMC education center](docs/screenshots/cmmc.png) |
| **Capability encyclopedia** — capability areas linked to Census industry statistics and DoD obligations, side by side.<br>![Combat aircraft capability profile](docs/screenshots/capability.png) | **Geographic atlas** — state-level choropleth, ranking and accessible table. No facility locations.<br>![Geographic atlas](docs/screenshots/atlas.png) |
| **Knowledge graph** — guided paths such as "From CUI to CMMC certification"; every relationship carries its source.<br>![Knowledge graph](docs/screenshots/graph.png) | **Supply chain** — supplier-tier categories only, each link labelled with its evidence status.<br>![Supply chain Sankey diagram](docs/screenshots/supply-chain.png) |
| **Cyber defense center** — 36 defensive controls mapped to NIST CSF 2.0 and SP 800-171 families.<br>![Cyber defense control library](docs/screenshots/cyber-defense.png) | **Manufacturing and explosives safety** — conceptual, defensive and educational.<br>![Manufacturing and explosives safety](docs/screenshots/process-safety.png) |
| **Simulation laboratory** — fictional DIB scenarios with uncertainty bands and sensitivity analysis.<br>![Simulation laboratory](docs/screenshots/simulation.png) | **CMMC readiness self-assessment** — private, 16 domains, radar profile and roadmap. Not an assessment or SPRS score.<br>![CMMC readiness self-assessment](docs/screenshots/assessment.png) |
| **Regulatory library** — legal status, verification date and an automated eCFR / Federal Register check.<br>![Regulatory library](docs/screenshots/regulations.png) | **Learning academy** — 16 courses with quizzes and progress tracking.<br>![Learning academy](docs/screenshots/academy.png) |

Light and dark themes are both supported ([overview in the light theme](docs/screenshots/overview-light.png)).

## What is in it

| Area | Modules |
|---|---|
| Explore | National overview (16 KPIs with full provenance), industrial ecosystem, state-level geographic atlas, knowledge graph, cross-sector dependencies |
| Industry | Defense manufacturing taxonomy (30 NAICS codes), capability encyclopedia (27 areas), seven segments (aerospace, shipbuilding, munitions and energetics, missiles and space, ground systems, electronics and C4ISR, microelectronics), generic facility types, institutions |
| Intelligence | Government procurement (USAspending), economic intelligence (County Business Patterns), statistics explorer, supply chain (tier level), critical materials |
| Security and safety | Industrial technology, cyber threat categories, cyber defense center (36 controls), **CMMC education center** (levels, phases, 14 families), physical and personnel security, manufacturing and explosives safety, incidents, regulations (with automated source checks), emergency preparedness, industrial base resilience, private CMMC readiness self-assessment |
| Research and simulation | Four fictional DIB simulations with sensitivity analysis, research index (OpenAlex), emerging technologies (DoD critical technology areas) |
| Learn | 16 courses with quizzes and progress tracking, reports and shareable collections, the DIB Intelligence Assistant (cited) |
| Data and administration | Source registry, datasets, pipeline, review queue, roles, audit log, platform integration contract |

Real data loaded today (retrieved 2026-12-19): **USAspending.gov** DoD contract obligations FY2017–FY2025 (national, by component, top NAICS, by state), **Census County Business Patterns** for defense-relevant manufacturing (2017, 2022, 2023), **OpenAlex** publications, and an automated **eCFR / Federal Register** verification of 14 regulatory citations. **BLS** monthly producer price indexes for five aerospace, shipbuilding and guidance-instrument industries and aerospace employment (2017 to late 2026) were retrieved on 2026-12-20. Census trade is registered but not loaded (it needs a Census key). What is missing is listed in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) and shown in the app as "not available" rather than estimated.

## Quick start

Requirements: [uv](https://docs.astral.sh/uv/) (it installs Python for you), Node 22 and pnpm.

```bash
pnpm setup        # uv sync, pnpm install, create the database, load seeds and data snapshots
pnpm dev:api      # terminal 1 - API on http://127.0.0.1:8000  (docs at /api/docs)
pnpm dev:web      # terminal 2 - web app on http://localhost:3000
```

No configuration is needed: the default database is a SQLite file at `data/atlas.db` and all data comes from snapshots committed under `data/seeds/`. `ATLAS_SECTOR` defaults to `defense-industrial-base`. To use PostgreSQL, an AI model for the assistant, or a Census API key, copy `.env.example` to `.env`.

```bash
uv run atlas ingest usaspending          # refresh DoD obligations (new version, waits in the review queue)
uv run atlas ingest verify-regulations   # re-check regulatory citations against eCFR and the Federal Register
ATLAS_DATABASE_URL=postgresql://localhost/atlas uv run atlas migrate && uv run atlas seed
```

To get an administrator account, set `ATLAS_BOOTSTRAP_ADMIN_EMAIL` before registering with that address, or run `uv run atlas set-role <email> administrator`.

## Tests

```bash
pnpm test:api     # 80 pytest tests: rules, parsers (USAspending, CBP, eCFR/FR), API, platform contract, auth, privacy isolation
pnpm test:web     # 12 Vitest unit tests
pnpm test:e2e     # 97 Playwright tests: every route, key flows, axe accessibility (light and dark), mobile
pnpm typecheck && uv run ruff check .
```

In a container with a pre-installed Chromium, point Playwright at it: `ATLAS_E2E_CHROMIUM=/path/to/chromium CI=1 pnpm test:e2e`.

## Platform integration

The Atlas publishes a versioned contract for the unified platform under `/api/v1/platform`: `manifest` (sector identity, 16-sector registry, inventory, datasets), `exports/network` (Network Dynamics Engine), `exports/regulatory-graph` (Regulatory Intelligence Knowledge Graph) and `exports/control-mapping` (Autonomous Cyber Defense). All exports are public, published, concept-level records only. See the in-app page at `/platform`.

## Repository layout

```
apps/api            FastAPI application, CLI (`atlas`), seed loader; routers public / interactive / private / platform
apps/web            Next.js application (App Router)
packages/sector-core   settings, database models, publication workflow, disclosure rules, sector registry and configs
packages/ui, types, visualizations   shared React primitives, TypeScript contracts, chart/map/graph components
services/ingestion  source adapters (usaspending, cbp, bls, openalex, census trade, regcheck) and validation
services/analytics  observation queries, assessment scoring     services/knowledge-graph  graph builder
services/simulation simulation models                          services/research   search index and assistant
data/seeds          registry, content (YAML) and dated data snapshots      data/synthetic  fictional examples
database/migrations Alembic migrations                   tests/api, tests/e2e    automated tests
docs                content catalog, design system, screenshots, GitHub Pages project page
```

## Documentation

[ARCHITECTURE.md](ARCHITECTURE.md) · [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) (status of everything, including what is unfinished) · [METHODOLOGY.md](METHODOLOGY.md) · [DATA_SOURCES.md](DATA_SOURCES.md) · [DATA_DICTIONARY.md](DATA_DICTIONARY.md) · [DISCLOSURE_POLICY.md](DISCLOSURE_POLICY.md) · [SECURITY.md](SECURITY.md) · [PRIVACY.md](PRIVACY.md) · [CONTRIBUTING.md](CONTRIBUTING.md) · [CHANGELOG.md](CHANGELOG.md) · [docs/CONTENT_CATALOG.md](docs/CONTENT_CATALOG.md) · [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)

## Important notices

Educational and research use. Not legal, export-control, safety, security or compliance advice. Statistics are dated observations from the cited sources with the limitations stated beside them; verify against the source before relying on a figure. The CMMC readiness self-assessment is a platform-specific educational tool: it is not a CMMC assessment, does not produce an SPRS score and is not a certification. Do not enter CUI, FCI or system details anywhere in the Atlas.

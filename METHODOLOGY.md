# Methodology

## Principles

1. **Observed, dated, sourced.** Every statistic is an observation published by a named source for a stated period. The Atlas stores it with that period and never relabels it as "current".
2. **No invention.** The platform does not estimate, interpolate, forecast or back-fill missing values. An indicator without verified data is shown as *not available*, with the reason.
3. **Missing is not zero.** A withheld or absent value is stored as NULL with a suppression status and is rendered as a dash, excluded from totals and rankings, and drawn in a separate "no data" colour on maps.
4. **Like with like.** Figures from different programs are never combined into one series, even when they share a name.

## Indicators and their caveats

- **DoD contract obligations (USAspending.gov).** Dollars obligated by Department of Defense contracting offices on contract award types A–D (definitive contracts, purchase orders, delivery and task orders, BPA calls), net of deobligations, by federal fiscal year (1 October – 30 September). Fiscal years 2017–2025 are loaded; a fiscal year is treated as complete only after the 90-day DoD reporting delay has passed. Obligations are commitments, not outlays and not contractor revenue; values are nominal. Breakdowns: national total, awarding sub-agency (Navy, Army, Air Force, DLA and others), the top 25 NAICS codes in each year (NAICS is assigned per award by the contracting officer), and state of principal place of performance. Obligations performed outside the 50 states and DC are reported in a note, not assigned to a state. Grants, other transaction agreements and subcontracts are not included.
- **Establishments, employment, payroll (County Business Patterns).** Establishments with paid employees; mid-March employment; annual payroll, for aerospace (3364 and its 6-digit industries), shipbuilding (336611), guided missiles and space vehicles (336414), ammunition and ordnance (332992–332994), military armored vehicles (336992), small arms and other ordnance and navigation and guidance instruments (334511). Reference years 2017, 2022 and 2023. CBP applies noise infusion and withholds some cells; source flags are preserved. Government-owned plants (including naval shipyards and government-owned ammunition plants) are outside CBP scope.
- **No NAICS code is defense-only.** Aerospace and electronics establishments serve commercial and government customers, and many defense suppliers are classified by what they make (machining, castings, software, services). Census industry statistics and DoD obligations are therefore shown side by side, each labelled with its own program, and are never combined, divided into one another or used to estimate "defense employment".
- **Change indicators** are computed only between two observations of the same metric from the same program, and are stored with an interval period.
- **Producer prices and monthly employment (BLS).** Producer price indexes, not seasonally adjusted, for aircraft manufacturing (336411), aircraft engines and parts (336412), other aircraft parts (336413), ship building and repairing (336611) and search, detection, navigation and guidance instruments (334511), January 2017 to November 2026; and seasonally adjusted Current Employment Statistics employment for aerospace products and parts (3364), January 2017 to October 2026, retrieved 2026-12-20. Index bases differ by series, so compare changes rather than levels. Recent months are preliminary and flagged as such; BLS revises them. CES payroll-survey employment and CBP mid-March employment are different programs: they are stored as separate datasets and never merged, even for the same industry. The BLS API reported that PPI series for guided missiles and space vehicles (336414) and small arms ammunition (332992) do not exist, so those are not available.
- **Not loaded (shown as not available):** Census defense trade, DoD budget authority and RDT&E appropriations, counts of companies in the defense supply chain, and subcontract flows.

## Regulatory verification

Regulatory entries with a `verify` block are checked automatically (`atlas ingest verify-regulations`): the eCFR versioner API confirms that each cited CFR part is in the current code and records its latest amendment date, and the Federal Register API returns the publication and effective dates of each cited rule document. The check is stored as its own dated dataset version (`regulatory-verification`) and shown on each regulation page. It confirms existence and dates only; it is not a legal reading and does not establish applicability to any contract. Every other legal-status statement records the date it was last verified by an editor.

## Disclosure control

State is the finest geography. Platform-computed cells built from fewer than three reporting units are suppressed (no current dataset requires platform aggregation: USAspending and CBP are published at state level by their sources); cells withheld by the source stay withheld. No complementary-suppression analysis is performed beyond this rule, which is a known limitation recorded in the plan.

## Content

Explanatory content (capability areas, segments, materials, technologies, controls, CMMC topics, regulations, incidents, courses) is original summary text written for the Atlas, each record citing registry sources. Incident case studies report findings from official investigations and separate documented facts from unknowns. Regulatory entries record a legal status and the date it was last verified.

## Knowledge graph

Nodes are published records and categories; edges are derived from the cross-references in the seed content. Each edge stores its source, an evidence statement, a confidence level, a verification status and a review date. Supply-chain and cross-sector edges link **categories of industry**, labelled *documented*, *widely accepted* or *illustrative*; widths in diagrams are uniform because no flow quantities are loaded.

## Simulations

All four models are synthetic teaching models on fictional systems with abstract units. Results depend on the stated assumptions, are reproducible from the seed, and are labelled synthetic in the UI and in exports. Monte Carlo outputs show the median with a 5th–95th percentile band. Sensitivity analysis varies defensive levers one at a time; the models do not search for damaging scenarios and cannot be pointed at real facilities.

## CMMC readiness self-assessment

Sixteen domains (scoping and governance, the fourteen NIST SP 800-171 families, and supply chain), 59 plain-language readiness prompts, rated 0–5 (0 = not assessed). A domain score is the mean of its **rated** practices; unrated practices are excluded rather than counted as zero. The overall score is the mean of rated domains. The roadmap lists practices at level 1 ("Now"), level 2 ("Next") and level 3 without confirmed evidence ("Later"). The baseline shown on the radar chart (level 3) is illustrative. This is an educational instrument designed for this platform; it is not a CMMC assessment, does not produce an SPRS score, is not a certification, and is not evidence of compliance with 32 CFR part 170, DFARS 252.204-7012 or any contract. Users are told not to enter CUI, FCI or system details.

## Assistant

Requests are screened for unsafe or out-of-scope intent, then answered from the top-ranked passages of published Atlas content. Without an API key the answer is the passages themselves; with one, a model writes a short answer restricted to those passages and must cite them. Citations are registry sources attached to the retrieved records, so they cannot be invented. Retrieved text is treated as data, not instructions.

## Research index

Publications are retrieved from OpenAlex by fixed topic queries and ranked by citation count. This is a bibliographic convenience, not a systematic review: some highly cited results are only loosely related to the defense industrial base, and inclusion is not endorsement.

# Data sources

_Generated from the source registry by `scripts/generate_data_docs.py`; edit `data/seeds/sources.yaml`, not this file._

Every statistic and every content record in the Atlas cites one or more of the sources below. A source being listed does **not** mean all of its data is loaded: the **Datasets** table shows exactly what is in the database, and the status column is the truth about coverage.

## Datasets

| Dataset | Source | Status | Version (retrieved) | Rows | Update frequency | Coverage | Limitations |
|---|---|---|---|---|---|---|---|
| **BLS price and employment series for defense-relevant manufacturing** (`bls-defense-series`) | Producer Price Index | Loaded | 2026-12-20 | 713 | Monthly | United States; monthly, January 2017 to November 2026 (prices) and October 2026 (employment) | Producer price indexes are not seasonally adjusted and have different base periods, so compare changes rather than levels across industries. The most recent months are preliminary and BLS revises them. CES employment comes from a payroll survey and is a different program from County Business Patterns: the two are shown separately and never merged. No NAICS industry here is defense-only. The BLS API reported that the PPI series for guided missiles and space vehicles (PCU336414336414) and small arms ammunition (PCU332992332992) do not exist, so they are not included. |
| **County Business Patterns - defense-relevant manufacturing by state** (`census-cbp-defense-manufacturing`) | County Business Patterns | Loaded | 2026-12-19 | 7,488 | Annual | United States and states; reference years 2017, 2022 and 2023 | None of these industries is defense-only - aerospace, shipbuilding and instruments also serve commercial customers - and many defense suppliers are classified in other industries (machining, electronics, software, services). CBP excludes most government establishments, so government-owned arsenals, depots and shipyards are not counted. Since 2017 CBP withholds cells with fewer than three establishments and infuses noise into employment and payroll; noise flags are preserved and missing cells are stored as suppressed, never as zero. |
| **DoD contract obligations (USAspending.gov)** (`usaspending-dod-contracts`) | USAspending.gov API | Loaded | 2026-12-19 | 906 | Daily at source; the Atlas snapshot is refreshed on demand | United States and states; fiscal years 2017-2025 | Obligations are commitments of funds in a year, net of deobligations; they are not outlays, revenue or production. Place of performance is where work is principally done as reported on the award, not where every subcontractor works. NAICS is chosen by the contracting officer per award. Includes services, construction and health care, not only defense products. The latest fiscal year is excluded until DoD's 90-day publication delay has passed. |
| **OpenAlex research metadata snapshot** (`openalex-dib-works`) | OpenAlex | Loaded | 2026-12-19 | 116 | On demand | Global scholarly literature since 2005 | Search relevance is automated; inclusion does not imply endorsement or quality review. Citation counts change over time. |
| **Regulatory citation verification (eCFR and Federal Register)** (`regulatory-verification`) | Electronic Code of Federal Regulations (eCFR) and versioner API | Loaded | 2026-12-19 | 14 | On demand | Regulations with a `verify` block in regulations.yaml | Confirms existence and dates only. It is not a legal reading and does not determine whether a requirement applies to a contract. |
| **U.S. international trade in aerospace, ship, vehicle and ordnance products (NAICS basis)** (`census-trade-defense`) | U.S. International Trade Data | **Not loaded** | — | — | Monthly | United States; not yet ingested | Requires a Census API key; no version has been ingested. Trade statistics are classified by product, not by military or civil end use, and exclude most government-to-government Foreign Military Sales deliveries reported elsewhere. Nominal dollars. |
| **U.S. state boundaries (generalised 1:10m)** (`us-states-geometry`) | us-atlas (U.S. Census Bureau cartographic boundary files, prepared as TopoJSON) | **Not loaded** | — | — | Static | 50 states and District of Columbia | Generalised boundaries for thematic mapping only. |

## How to refresh a dataset

```bash
uv run atlas ingest <usaspending|cbp|bls|openalex|trade|verify-regulations>   # download, validate, store as a new version (status: validated)
uv run atlas review list                                           # see the review queue
uv run atlas review approve <id>                                   # publish (administrator action; also available at /admin)
```

`trade` needs a free Census API key in `ATLAS_CENSUS_API_KEY`. Snapshots are written to `data/seeds/snapshots/<dataset>/<date>.json` so a clone can be seeded without network access. Raw downloads go to `data/raw/` (git-ignored). USAspending is queried only for aggregates (by fiscal year, DoD component, NAICS and state); no award, recipient or address is stored.

## Source registry

| Source | Publisher | Licence or terms | Access | Used for |
|---|---|---|---|---|
| Applied Insight editorial content | Applied Insight | Educational use | manual | Original explanatory text written for this platform from the cited public sources. Not reviewed by subject-matter experts or counsel. |
| Applied Insight synthetic data | Applied Insight | Educational use | manual | Fictional systems and seeded random data used for simulations and examples. Resembles no real organisation. |
| [Explosives industry resources](https://www.atf.gov/explosives) | Bureau of Alcohol | Public domain (U.S. Government work) | manual | — |
| [Advisory AA22-047A: Russian State-Sponsored Cyber Actors Target Cleared Defense Contractor Networks](https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-047a) | CISA | Public domain (U.S. Government work) | manual | — |
| [Advisory AA23-158A: CL0P Ransomware Gang Exploits CVE-2023-34362 MOVEit Vulnerability](https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-158a) | CISA and FBI | Public domain (U.S. Government work) | manual | — |
| [Kaseya VSA supply-chain ransomware attack guidance (2021)](https://www.cisa.gov/news-events/news/kaseya-ransomware-attack-guidance-affected-msps-and-their-customers) | CISA and FBI | Public domain (U.S. Government work) | manual | — |
| [Critical Infrastructure Sectors](https://www.cisa.gov/topics/critical-infrastructure-security-and-resilience/critical-infrastructure-sectors) | Cybersecurity and Infrastructure Security Agency | Public domain (U.S. Government work) | manual | — |
| [Cross-Sector Cybersecurity Performance Goals](https://www.cisa.gov/cross-sector-cybersecurity-performance-goals) | Cybersecurity and Infrastructure Security Agency | Public domain (U.S. Government work) | manual | — |
| [Defense Industrial Base Sector](https://www.cisa.gov/topics/critical-infrastructure-security-and-resilience/critical-infrastructure-sectors/defense-industrial-base-sector) | Cybersecurity and Infrastructure Security Agency | Public domain (U.S. Government work) | manual | — |
| [StopRansomware Guide](https://www.cisa.gov/stopransomware) | Cybersecurity and Infrastructure Security Agency | Public domain (U.S. Government work) | manual | — |
| [Supply chain compromise (SolarWinds Orion) resources and Emergency Directive 21-01](https://www.cisa.gov/news-events/directives/ed-21-01-mitigate-solarwinds-orion-code-compromise) | Cybersecurity and Infrastructure Security Agency | Public domain (U.S. Government work) | manual | — |
| [DLA Strategic Materials (National Defense Stockpile)](https://www.dla.mil/Strategic-Materials/) | Defense Logistics Agency | Public domain (U.S. Government work) | manual | — |
| [Cybersecurity Maturity Model Certification (CMMC) Program, final rule (89 FR 83092)](https://www.federalregister.gov/d/2024-22905) | Department of Defense via the Federal Register | Public domain (U.S. Government work) | api | — |
| [DFARS: Assessing Contractor Implementation of Cybersecurity Requirements, final rule (90 FR 43560)](https://www.federalregister.gov/d/2025-17359) | Department of Defense via the Federal Register | Public domain (U.S. Government work) | api | — |
| [DFARS: Assessing Contractor Implementation of Cybersecurity Requirements, interim rule (85 FR 61505)](https://www.federalregister.gov/d/2020-21123) | Department of Defense via the Federal Register | Public domain (U.S. Government work) | api | — |
| [Cybersecurity Maturity Model Certification (CMMC) program](https://dodcio.defense.gov/CMMC/) | DoD Chief Information Officer | Public domain (U.S. Government work) | manual | — |
| [Defense Production Act program](https://www.fema.gov/disaster/defense-production-act) | Federal Emergency Management Agency | Public domain (U.S. Government work) | manual | — |
| [National Preparedness](https://www.fema.gov/emergency-managers/national-preparedness) | Federal Emergency Management Agency | Public domain (U.S. Government work) | manual | — |
| [Acquisition.gov (FAR and DFARS)](https://www.acquisition.gov) | General Services Administration | Public domain (U.S. Government work) | manual | — |
| [FedRAMP](https://www.fedramp.gov) | General Services Administration | Public domain (U.S. Government work) | manual | — |
| [Federal Procurement Data System](https://www.fpds.gov) | General Services Administration | Public domain (U.S. Government work) | manual | — |
| [SAM.gov](https://sam.gov) | General Services Administration | Public domain (U.S. Government work) | manual | — |
| [ISO 22301](https://www.iso.org/standard/75106.html) | International Organization for Standardization | Proprietary standard (summarised only) | manual | — |
| [ISO/IEC 27001](https://www.iso.org/standard/27001) | International Organization for Standardization | Proprietary standard (summarised only) | manual | — |
| [ISA/IEC 62443 series](https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards) | International Society of Automation | Proprietary standard (summarised only) | manual | — |
| [Congressional Research Service reports](https://crsreports.congress.gov) | Library of Congress | Public domain (U.S. Government work) | manual | — |
| [us-atlas (U.S. Census Bureau cartographic boundary files, prepared as TopoJSON)](https://github.com/topojson/us-atlas) | Mike Bostock / U.S. Census Bureau | ISC (data public domain) | static | — |
| [Controlled Unclassified Information (CUI) Program and Registry](https://www.archives.gov/cui) | National Archives and Records Administration (ISOO) | Public domain (U.S. Government work) | manual | — |
| [Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework) | National Institute of Standards and Technology | Public domain (U.S. Government work) | manual | — |
| [Manufacturing Extension Partnership](https://www.nist.gov/mep) | National Institute of Standards and Technology | Public domain (U.S. Government work) | manual | — |
| [SP 800-161 Rev. 1, Cybersecurity Supply Chain Risk Management Practices](https://csrc.nist.gov/pubs/sp/800/161/r1/final) | National Institute of Standards and Technology | Public domain (U.S. Government work) | manual | — |
| [SP 800-171 Rev. 2, Protecting Controlled Unclassified Information in Nonfederal Systems and Organizations](https://csrc.nist.gov/pubs/sp/800/171/r2/upd1/final) | National Institute of Standards and Technology | Public domain (U.S. Government work) | manual | — |
| [SP 800-171 Rev. 3, Protecting Controlled Unclassified Information in Nonfederal Systems and Organizations](https://csrc.nist.gov/pubs/sp/800/171/r3/final) | National Institute of Standards and Technology | Public domain (U.S. Government work) | manual | — |
| [SP 800-171A, Assessing Security Requirements for Controlled Unclassified Information](https://csrc.nist.gov/pubs/sp/800/171/a/final) | National Institute of Standards and Technology | Public domain (U.S. Government work) | manual | — |
| [SP 800-172, Enhanced Security Requirements for Protecting Controlled Unclassified Information](https://csrc.nist.gov/pubs/sp/800/172/final) | National Institute of Standards and Technology | Public domain (U.S. Government work) | manual | — |
| [SP 800-218, Secure Software Development Framework (SSDF)](https://csrc.nist.gov/pubs/sp/800/218/final) | National Institute of Standards and Technology | Public domain (U.S. Government work) | manual | — |
| [SP 800-61, Incident Response Recommendations and Considerations for Cybersecurity Risk Management](https://csrc.nist.gov/pubs/sp/800/61/r3/final) | National Institute of Standards and Technology | Public domain (U.S. Government work) | manual | — |
| [SP 800-82 Rev. 3, Guide to Operational Technology (OT) Security](https://csrc.nist.gov/pubs/sp/800/82/r3/final) | National Institute of Standards and Technology | Public domain (U.S. Government work) | manual | — |
| [NSA Cybersecurity Collaboration Center](https://www.nsa.gov/About/Cybersecurity-Collaboration-Center/) | National Security Agency | Public domain (U.S. Government work) | manual | — |
| [Beryllium safety and health topic](https://www.osha.gov/beryllium) | Occupational Safety and Health Administration | Public domain (U.S. Government work) | manual | — |
| [Control of Hazardous Energy (Lockout/Tagout)](https://www.osha.gov/control-hazardous-energy) | Occupational Safety and Health Administration | Public domain (U.S. Government work) | manual | — |
| [Process Safety Management (29 CFR 1910.119)](https://www.osha.gov/process-safety-management) | Occupational Safety and Health Administration | Public domain (U.S. Government work) | manual | — |
| [Shipyard Employment safety and health topic](https://www.osha.gov/shipyard-employment) | Occupational Safety and Health Administration | Public domain (U.S. Government work) | manual | — |
| [National Insider Threat Task Force](https://www.dni.gov/index.php/ncsc-how-we-work/ncsc-nittf) | Office of the Director of National Intelligence (NCSC) | Public domain (U.S. Government work) | manual | — |
| [Federal Register API](https://www.federalregister.gov/developers/documentation/api/v1) | Office of the Federal Register | Public domain (U.S. Government work) | api | — |
| [Electronic Code of Federal Regulations (eCFR) and versioner API](https://www.ecfr.gov) | Office of the Federal Register and GPO | Public domain (U.S. Government work) | api | — |
| [United States Code](https://uscode.house.gov) | Office of the Law Revision Counsel | Public domain (U.S. Government work) | manual | — |
| [OpenAlex](https://openalex.org) | OurResearch | CC0 | api | — |
| Organizations' own public websites | Respective organizations | Facts summarised; no content reproduced | manual | Name, website, headquarters country and broad business lines or mission areas as publicly described by each organization. No financial figures are stored; those are to be ingested from SEC EDGAR or other official sources with provenance. |
| [AS5553, Counterfeit Electrical, Electronic, and Electromechanical (EEE) Parts; Avoidance, Detection, Mitigation, and Disposition](https://www.sae.org/standards/content/as5553/) | SAE International | Proprietary standard (summarised only) | manual | — |
| [AS9100D, Quality Management Systems: Requirements for Aviation, Space and Defense Organizations](https://www.sae.org/standards/content/as9100d/) | SAE International / IAQG | Proprietary standard (summarised only) | manual | — |
| [The Cyber AB (CMMC Accreditation Body)](https://cyberab.org) | The Cyber AB | See publisher terms | manual | — |
| [MITRE ATT&CK (defensive knowledge base)](https://attack.mitre.org) | The MITRE Corporation | See publisher terms | manual | — |
| [Presidential Policy Directive 21: Critical Infrastructure Security and Resilience](https://obamawhitehouse.archives.gov/the-press-office/2013/02/12/presidential-policy-directive-critical-infrastructure-security-and-resil) | The White House (archived) | Public domain (U.S. Government work) | manual | Designated DoD as the Sector-Specific Agency for the Defense Industrial Base. Later national policy uses the term Sector Risk Management Agency (SRMA); re-verify the current governing document before citing it as in force. |
| [Current Employment Statistics](https://www.bls.gov/ces/) | U.S. Bureau of Labor Statistics | Public domain (U.S. Government work) | api | — |
| [Producer Price Index](https://www.bls.gov/ppi/) | U.S. Bureau of Labor Statistics | Public domain (U.S. Government work) | api | — |
| [County Business Patterns](https://www.census.gov/programs-surveys/cbp.html) | U.S. Census Bureau | Public domain (U.S. Government work) | bulk_download | — |
| [North American Industry Classification System (2022)](https://www.census.gov/naics/) | U.S. Census Bureau | Public domain (U.S. Government work) | manual | — |
| [U.S. International Trade Data](https://www.census.gov/foreign-trade/index.html) | U.S. Census Bureau | Public domain (U.S. Government work) | api | — |
| [Bureau of Industry and Security (EAR)](https://www.bis.gov) | U.S. Department of Commerce | Public domain (U.S. Government work) | manual | — |
| [DIBNet portal (cyber incident reporting)](https://dibnet.dod.mil) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [Defense Acquisition University](https://www.dau.edu) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [Defense Advanced Research Projects Agency](https://www.darpa.mil) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [Defense Contract Management Agency](https://www.dcma.mil) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [Defense Counterintelligence and Security Agency](https://www.dcsa.mil) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [Defense Innovation Unit](https://www.diu.mil) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [Defense Logistics Agency](https://www.dla.mil) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [Department of Defense Explosives Safety Board](https://www.denix.osd.mil/ddes/) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [DoD Cyber Crime Center (DC3) and DIB Collaborative Information Sharing Environment](https://www.dc3.mil) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [DoD Directives Division (DoD issuances)](https://www.esd.whs.mil/DD/) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [Office of the Assistant Secretary of Defense for Industrial Base Policy](https://www.businessdefense.gov) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [Office of the Under Secretary of Defense for Research and Engineering](https://www.cto.mil) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [Supplier Performance Risk System (SPRS)](https://www.sprs.csd.disa.mil) | U.S. Department of Defense | Public domain (U.S. Government work) | manual | — |
| [U.S. Department of Justice press releases](https://www.justice.gov/news) | U.S. Department of Justice | Public domain (U.S. Government work) | manual | — |
| [Directorate of Defense Trade Controls (ITAR)](https://www.pmddtc.state.gov) | U.S. Department of State | Public domain (U.S. Government work) | manual | — |
| [Committee on Foreign Investment in the United States](https://home.treasury.gov/policy-issues/international/the-committee-on-foreign-investment-in-the-united-states-cfius) | U.S. Department of the Treasury | Public domain (U.S. Government work) | manual | — |
| [USAspending.gov API](https://api.usaspending.gov) | U.S. Department of the Treasury | Public domain (U.S. Government work) | api | Award data originates in FPDS. DoD contract actions are published with a 90-day delay. |
| [Camp Minden M6 propellant response](https://www.epa.gov/la/camp-minden) | U.S. Environmental Protection Agency | Public domain (U.S. Government work) | manual | — |
| [National Minerals Information Center (Mineral Commodity Summaries)](https://www.usgs.gov/centers/national-minerals-information-center) | U.S. Geological Survey | Public domain (U.S. Government work) | manual | — |
| [U.S. Government Accountability Office reports](https://www.gao.gov) | U.S. Government Accountability Office | Public domain (U.S. Government work) | manual | — |
| [SBIR and STTR programs](https://www.sbir.gov) | U.S. Small Business Administration | Public domain (U.S. Government work) | manual | — |

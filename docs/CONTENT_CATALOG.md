# Content catalog (Sector 06 — Defense Industrial Base)

The canonical list of content slugs. Knowledge-graph keys are `<prefix>:<slug>`. Every `related:` entry in
`data/seeds/content/*.yaml` must point at a slug listed here (or at an NAICS code in `taxonomy.yaml`, an
other-sector slug, or a source slug), otherwise the seed loader drops it and the test suite fails.
Format rules for each table are in `data/seeds/content/FORMAT.md`.

## Prefixes and slugs

**segment:** (segments.yaml, route `/segments/<slug>`) aerospace, shipbuilding, munitions-energetics, missiles-space,
ground-systems, electronics-c4isr, microelectronics, sustainment-services

**capability:** (capabilities.yaml, table `products`, route `/capabilities/<slug>`) combat-aircraft, mobility-tanker-aircraft,
rotorcraft, aircraft-engines, uncrewed-systems, surface-combatants, submarines, amphibious-auxiliary-ships,
tactical-missiles, strategic-deterrent-systems, hypersonic-systems, missile-defense, artillery-ammunition,
small-arms-ammunition, energetics-propellants, armored-combat-vehicles, tactical-wheeled-vehicles, satellites,
space-launch, radar-sensors, electronic-warfare, tactical-communications, command-control-software,
positioning-navigation-timing, microelectronics-components, directed-energy-systems, soldier-systems

**material:** (materials.yaml, route `/raw-materials/<slug>`) rare-earth-elements, titanium, gallium, germanium, tungsten,
antimony, cobalt, lithium, beryllium, specialty-steel, nickel-superalloys, aluminum-alloys, carbon-fiber-composites,
energetic-materials, nitrocellulose, magnesium

**category:** (ecosystem.yaml, route `/ecosystem/<slug>`) prime-contractors, subsystem-suppliers, component-suppliers,
sub-tier-suppliers, organic-industrial-base, materials-processors, defense-services, research-institutions,
software-it-providers, innovative-small-businesses, logistics-sustainment, test-evaluation

**facility:** (facility_types.yaml, route `/facilities/<slug>`) final-assembly-plant, shipyard, ammunition-plant,
energetics-plant, precision-machine-shop, foundry-forge, electronics-assembly, microelectronics-fab,
maintenance-depot, test-range, research-laboratory, composites-fabrication, distribution-depot

**org:** (organizations.yaml, route `/organizations/<slug>`)
- Government: ousd-as, industrial-base-policy, dod-cio, dcsa, dcma, dla, darpa, diu, ousd-re, dc3, nsa-ccc, cisa,
  nist, ddtc, bis, cfius, gao, sba, dau
- Ecosystem bodies: cyber-ab, ndia, aia, nist-mep-centers
- Research: mitre, rand, aerospace-corporation, mit-lincoln-laboratory, jhu-apl
- Public companies (public information only): lockheed-martin, rtx, general-dynamics, boeing, northrop-grumman,
  huntington-ingalls, l3harris, leidos, bae-systems-inc, textron

**technology:** (technologies.yaml; category "Emerging technologies" routes to `/emerging-tech/<slug>`, others to `/technology/<slug>`)
- Industrial and enterprise: plm-cad, model-based-engineering, digital-thread, mes, erp-systems, cnc-machining,
  additive-manufacturing, metrology-inspection, test-instrumentation, robotics-automation, facility-ot,
  cui-enclave-it, secure-collaboration, identity-platforms, security-monitoring
- Emerging (DoD critical technology areas): biotechnology, quantum-science, futureg, advanced-materials,
  trusted-ai-autonomy, integrated-network-systems, microelectronics-tech, space-technology, renewable-energy-storage,
  advanced-computing-software, human-machine-interfaces, directed-energy, hypersonics, integrated-sensing-cyber

**threat:** (threats.yaml, route `/cyber/<slug>`) state-sponsored-espionage, ransomware, credential-phishing,
business-email-compromise, software-supply-chain-compromise, managed-service-provider-compromise, insider-threat,
cui-mishandling, cloud-misconfiguration, ot-disruption, counterfeit-parts, foreign-influence-elicitation

**control:** (controls.yaml, route `/cyber-defense/<slug>`) asset-inventory, cui-data-flow-mapping, system-security-plan,
poam-management, risk-assessment, multifactor-authentication, least-privilege, privileged-access-management,
account-lifecycle, remote-access-control, network-segmentation, boundary-protection, cui-encryption,
secure-configuration, configuration-change-control, vulnerability-management, endpoint-protection, email-security,
logging-monitoring, audit-log-review, security-awareness-training, insider-threat-program, personnel-screening,
incident-response-plan, dfars-incident-reporting, backup-recovery, media-protection, physical-access-control,
maintenance-security, mobile-wireless-security, supplier-flowdown, external-service-provider-oversight,
software-assurance-sbom, counterfeit-parts-prevention, security-assessment, ot-security-program

**guidance:** (route depends on `module`)
- module `cmmc` (cmmc.yaml, route `/cmmc/<slug>`): cmmc-overview, cmmc-level-1, cmmc-level-2, cmmc-level-3,
  cmmc-phase-in, cmmc-assessment-process, cmmc-poam-rules, cmmc-ecosystem-roles, sprs-scoring, cmmc-scoping,
  external-service-providers, cui-basics, fci-basics, family-access-control, family-awareness-training,
  family-audit-accountability, family-configuration-management, family-identification-authentication,
  family-incident-response, family-maintenance, family-media-protection, family-personnel-security,
  family-physical-protection, family-risk-assessment, family-security-assessment,
  family-system-communications-protection, family-system-information-integrity
- module `physical-security` (guidance.yaml, `/physical-security/<slug>`): facility-security-clearance, personnel-security,
  perimeter-access-control, visitor-management, foreign-visit-controls, classified-information-safeguarding,
  workplace-violence-prevention, protective-security-design
- module `emergency-preparedness` (`/emergency/<slug>`): emergency-action-planning, crisis-communications,
  exercises-drills, mutual-aid-community, continuity-of-operations, pandemic-workforce
- module `resilience` (`/resilience/<slug>`): supply-chain-illumination, sole-source-mitigation, surge-capacity,
  inventory-stockpile-strategy, workforce-resilience, financial-resilience-small-suppliers, dual-use-commercial-base,
  allied-industrial-cooperation

**safety:** (safety.yaml, route `/process-safety/<slug>`) explosives-safety-fundamentals, hazard-classification,
quantity-distance-principles, ignition-source-control, process-hazard-analysis, psm-explosives, management-of-change,
hazardous-energy-control, shipyard-safety, hot-work-safety, hazardous-materials-composites, beryllium-safety,
range-safety, foreign-object-debris

**regulation:** (regulations.yaml, route `/regulations/<slug>`) cmmc-program-rule, dfars-cmmc-rule, dfars-252-204-7012,
dfars-252-204-7019-7020, dfars-252-204-7021, far-52-204-21, nist-sp-800-171r2, nist-sp-800-171r3, nist-sp-800-172,
cui-program, dodi-5200-48, itar, ear, nispom, cfius-firrma, defense-production-act, section-889, berry-amendment,
specialty-metals, counterfeit-parts-dfars, fedramp-equivalency, nist-csf-2, nist-sp-800-161, as9100, section-1260h,
truthful-cost-pricing

**incident:** (incidents.yaml, route `/incidents/<slug>`) cleared-contractor-targeting-2022, c17-data-theft-case,
solarwinds-supply-chain, moveit-mass-exploitation, kaseya-msp-ransomware, camp-minden-propellant,
counterfeit-parts-investigation, insider-export-violation-lessons

**course:** (courses.yaml, route `/academy/<slug>`) dib-fundamentals, defense-acquisition-basics, reading-procurement-data,
cmmc-fundamentals, nist-800-171-families, cui-handling, export-controls-basics, supply-chain-resilience,
critical-materials, cyber-threats-to-dib, incident-reporting, insider-threat-awareness, explosives-safety-awareness,
industrial-base-economics, emerging-technologies, knowledge-graph-literacy

**simulation:** (data/synthetic/simulation_models.content.yaml) supply-disruption, inventory-dynamics,
network-redundancy, recovery-queue

**industry:** NAICS codes in taxonomy.yaml: 332, 3329, 33299, 332992, 332993, 332994, 334, 3342, 334220, 3344, 334413,
3345, 334511, 336, 3364, 336411, 336412, 336413, 336414, 336415, 336419, 3366, 336611, 3369, 336992, 541, 5413,
541330, 5417, 541715

**sector:** the 16 CISA sector slugs (see `packages/sector-core/sector_core/sectors.py`).

## Source slugs

All slugs in `data/seeds/sources.yaml`. Use `applied-insight-editorial` alongside public sources for original
explanatory text.

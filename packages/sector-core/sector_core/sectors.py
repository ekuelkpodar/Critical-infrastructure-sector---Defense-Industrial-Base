"""The 16 U.S. critical infrastructure sectors and the per-sector configuration object.

Adding a sector to the platform means: add a SectorConfig, add seed files under data/seeds/<sector>/,
and (optionally) sector-specific adapters. Models, API routers and UI shells are shared.
"""
from __future__ import annotations

from dataclasses import dataclass

# (slug, name, Sector Risk Management Agency) as listed by CISA.
SECTORS: list[tuple[str, str, str]] = [
    ("chemical", "Chemical", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("commercial-facilities", "Commercial Facilities", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("communications", "Communications", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("critical-manufacturing", "Critical Manufacturing", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("dams", "Dams", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("defense-industrial-base", "Defense Industrial Base", "Department of Defense"),
    ("emergency-services", "Emergency Services", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("energy", "Energy", "Department of Energy"),
    ("financial-services", "Financial Services", "Department of the Treasury"),
    ("food-and-agriculture", "Food and Agriculture", "Department of Agriculture and Department of Health and Human Services"),
    ("government-services-and-facilities", "Government Services and Facilities", "General Services Administration and Federal Protective Service (DHS)"),
    ("healthcare-and-public-health", "Healthcare and Public Health", "Department of Health and Human Services"),
    ("information-technology", "Information Technology", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("nuclear", "Nuclear Reactors, Materials, and Waste", "Cybersecurity and Infrastructure Security Agency (DHS)"),
    ("transportation-systems", "Transportation Systems", "Department of Homeland Security and Department of Transportation"),
    ("water-and-wastewater", "Water and Wastewater Systems", "Environmental Protection Agency"),
]


@dataclass(frozen=True)
class SectorConfig:
    """What differs between sector atlases. Everything else (schema, workflow, disclosure, graph, UI kit) is shared."""

    slug: str
    name: str
    number: int                             # position in the CISA list of 16 sectors
    classification_roots: tuple[str, ...]   # roots in the statistical classification (NAICS)
    description: str
    product_name: str = ""                  # e.g. "Defense Industrial Base Intelligence Atlas"
    definition_sources: tuple[str, ...] = ("cisa-sectors",)
    establishment_dataset: str = ""         # CBP dataset used for establishment counts and state change layers
    headline_entities: tuple[str, ...] = () # entity keys shown first in a state profile
    default_atlas_entity: str = ""          # entity selected when the atlas opens


CHEMICAL = SectorConfig(
    slug="chemical",
    name="Chemical",
    number=1,
    classification_roots=("325",),
    description=(
        "The Chemical Sector manufactures, stores, uses and transports chemicals that other industries and "
        "everyday life depend on. NAICS 325 (Chemical Manufacturing) is its main statistical footprint, but the "
        "critical infrastructure sector is broader: it also includes distribution, storage, transport and end users "
        "that are classified elsewhere in official statistics."
    ),
    product_name="Chemical Intelligence Atlas",
    definition_sources=("cisa-chemical-sector", "cisa-sectors"),
    establishment_dataset="census-cbp-naics325",
    headline_entities=("naics:325",),
    default_atlas_entity="naics:325",
)

DEFENSE_INDUSTRIAL_BASE = SectorConfig(
    slug="defense-industrial-base",
    name="Defense Industrial Base",
    number=6,
    classification_roots=("332", "334", "336", "541"),
    description=(
        "The Defense Industrial Base Sector is the worldwide industrial complex that enables research and development, "
        "design, production, delivery and maintenance of military weapons systems, subsystems, components and parts "
        "to meet U.S. military requirements. It spans prime contractors, many thousands of sub-tier suppliers, "
        "government-owned arsenals, depots and shipyards, and the research institutions behind them. No single "
        "statistical classification captures it: aerospace, shipbuilding, ordnance, electronics and engineering "
        "industries all serve commercial as well as defense customers, so the Atlas pairs industry statistics with "
        "Department of Defense contract obligations and says which one each figure comes from."
    ),
    product_name="Defense Industrial Base Intelligence Atlas",
    definition_sources=("cisa-dib-sector", "cisa-sectors"),
    establishment_dataset="census-cbp-defense-manufacturing",
    headline_entities=("sector:defense-industrial-base", "naics:3364", "naics:336611", "naics:336414", "naics:332993"),
    default_atlas_entity="sector:defense-industrial-base",
)

SECTOR_CONFIGS: dict[str, SectorConfig] = {c.slug: c for c in (CHEMICAL, DEFENSE_INDUSTRIAL_BASE)}

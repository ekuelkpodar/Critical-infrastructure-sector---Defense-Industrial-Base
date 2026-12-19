"""Integration contract for the unified Critical Infrastructure Intelligence platform.

Each sector atlas publishes the same machine-readable surface so a future 16-sector platform and its
engines can consume it without sector-specific code:

- `/platform/manifest`               what this atlas is: sector identity, schema version, content and data inventory
- `/platform/exports/network`        typed nodes and directed links (supply chain + cross-sector) for a network dynamics engine
- `/platform/exports/regulatory-graph`  regulations, their status/verification and links to controls and topics
- `/platform/exports/control-mapping`   threats -> controls -> frameworks (CSF 2.0 function, NIST SP 800-171 family)

Everything is built from published, public records only, run through `scrub()`, and carries no facility-level data.
"""
from __future__ import annotations

from collections import Counter

from fastapi import APIRouter
from sqlalchemy import func, select

from atlas_analytics import observations as obs
from sector_core import models as m
from sector_core.disclosure import ALLOWED_GEO_LEVELS, ALLOWED_OBSERVATION_ENTITIES, public_filter, scrub
from sector_core.registry import CONTENT_TYPES, ENTITY_TYPES, REL_TYPES, parse_related
from sector_core.sectors import SECTOR_CONFIGS, SECTORS
from sector_core.settings import get_settings

from ..deps import Db

router = APIRouter(prefix="/platform", tags=["platform integration"])

CONTRACT_VERSION = "1.0.0"
NOTICE = "Public, published, sector- and concept-level records only. No facility-level data, coordinates, inventories or security posture."


def _cfg():
    return SECTOR_CONFIGS[get_settings().sector]


@router.get("/manifest")
def manifest(db: Db) -> dict:
    cfg = _cfg()
    content = {}
    for ct in CONTENT_TYPES.values():
        n = db.scalar(select(func.count()).select_from(ct.model).where(public_filter(ct.model))) or 0
        if n:
            content[ct.table] = {"count": n, "graph_prefix": ct.prefix, "node_type": ct.node_type, "label": ct.label, "route_template": ct.route}
    datasets = []
    for ds in db.scalars(select(m.Dataset).order_by(m.Dataset.slug)):
        pub = [v for v in ds.versions if v.status == "published"]
        datasets.append({"slug": ds.slug, "name": ds.name, "source": ds.source.slug, "loaded": bool(pub),
                         "latest_version": pub[-1].version_label if pub else None, "coverage": ds.coverage})
    nodes = db.scalar(select(func.count()).select_from(m.KnowledgeGraphNode).where(public_filter(m.KnowledgeGraphNode))) or 0
    edges = db.scalar(select(func.count()).select_from(m.KnowledgeGraphEdge).where(public_filter(m.KnowledgeGraphEdge))) or 0
    return {
        "contract_version": CONTRACT_VERSION,
        "publisher": "Applied Insight",
        "sector": {"slug": cfg.slug, "name": cfg.name, "number": cfg.number, "of": len(SECTORS), "product_name": cfg.product_name,
                   "classification_roots": list(cfg.classification_roots), "definition_sources": list(cfg.definition_sources)},
        "sectors": [{"number": i, "slug": s, "name": n, "srma": a} for i, (s, n, a) in enumerate(SECTORS, start=1)],
        "schema": {"entity_types": list(ENTITY_TYPES), "relationship_types": list(REL_TYPES),
                   "observation_entities": list(ALLOWED_OBSERVATION_ENTITIES), "geography_levels": list(ALLOWED_GEO_LEVELS)},
        "content": content,
        "knowledge_graph": {"nodes": nodes, "edges": edges, "export": "/api/v1/graph/export"},
        "datasets": datasets,
        "statistics": {"observations": sum(d["n"] for d in obs.distinct_dimensions(db)), "query": "/api/v1/observations"},
        "exports": {
            "network": "/api/v1/platform/exports/network",
            "regulatory_graph": "/api/v1/platform/exports/regulatory-graph",
            "control_mapping": "/api/v1/platform/exports/control-mapping",
            "knowledge_graph": "/api/v1/graph/export",
            "observations_csv": "/api/v1/observations?format=csv",
        },
        "consumers": {
            "network_dynamics_engine": "exports.network: typed nodes and directed, evidence-labelled links. Link weights are not quantities.",
            "regulatory_intelligence_knowledge_graph": "exports.regulatory_graph: documents with legal status, verification dates and official-source checks.",
            "autonomous_cyber_defense": "exports.control_mapping: defensive controls mapped to threats, CSF 2.0 functions and NIST SP 800-171 families. Defensive content only.",
        },
        "notice": NOTICE,
    }


@router.get("/exports/network")
def network(db: Db) -> dict:
    cfg = _cfg()
    rels = list(db.scalars(select(m.IndustryRelationship).where(public_filter(m.IndustryRelationship)).order_by(m.IndustryRelationship.id)))
    nodes: dict[str, dict] = {}
    links = []
    for r in rels:
        if r.kind == "supply_chain_node":
            nodes[f"supply:{r.from_key}"] = {"id": f"supply:{r.from_key}", "kind": "supply_chain_category", "label": r.from_label,
                                              "layer": (r.details or {}).get("layer"), "sector": cfg.slug}
    for r in rels:
        if r.kind == "supply_chain":
            links.append({"source": f"supply:{r.from_key}", "target": f"supply:{r.to_key}", "kind": "supplies", "exchanged": r.exchanged,
                          "confidence": r.confidence, "evidence_status": r.evidence_status, "sources": r.source_refs or [], "weight": None})
        elif r.kind == "cross_sector":
            for key, label in ((r.from_key, r.from_label), (r.to_key, r.to_label)):
                nodes.setdefault(key, {"id": key, "kind": "sector", "label": label, "layer": None, "sector": key.split(":", 1)[1]})
            links.append({"source": r.from_key, "target": r.to_key, "kind": "cross_sector_dependency", "exchanged": r.exchanged,
                          "confidence": r.confidence, "evidence_status": r.evidence_status, "sources": r.source_refs or [], "weight": None})
    return scrub({"contract_version": CONTRACT_VERSION, "sector": cfg.slug, "nodes": list(nodes.values()), "links": links,
                  "weights": "Links are unweighted: the Atlas holds no verified flow quantities. Engines must not infer magnitudes from link counts.",
                  "notice": NOTICE})


@router.get("/exports/regulatory-graph")
def regulatory_graph(db: Db) -> dict:
    regs = list(db.scalars(select(m.RegulatoryDocument).where(public_filter(m.RegulatoryDocument)).order_by(m.RegulatoryDocument.id)))
    docs, links = [], []
    for r in regs:
        ver = (r.extra or {}).get("verification")
        docs.append({"id": f"regulation:{r.slug}", "name": r.name, "doc_type": r.doc_type, "issuing_authority": r.issuing_authority,
                     "jurisdiction": r.jurisdiction, "legal_status": r.legal_status, "publication_date": r.publication_date,
                     "effective_date": r.effective_date, "revision_date": r.revision_date, "official_url": r.official_url,
                     "last_verified": r.last_verified.isoformat() if r.last_verified else None,
                     "official_source_check": ver, "versions": [{"label": v.label, "date": v.date, "change_summary": v.change_summary} for v in r.versions]})
        for c in (r.details or {}).get("relevant_controls") or []:
            links.append({"source": f"regulation:{r.slug}", "target": f"control:{c}", "type": "ADDRESSED_BY_CONTROL"})
    edges = db.scalars(select(m.KnowledgeGraphEdge).where(public_filter(m.KnowledgeGraphEdge),
                                                          (m.KnowledgeGraphEdge.source_key.like("regulation:%")) | (m.KnowledgeGraphEdge.target_key.like("regulation:%"))))
    for e in edges:
        links.append({"source": e.source_key, "target": e.target_key, "type": e.rel_type, "confidence": e.confidence,
                      "verification_status": e.verification_status, "source_identifier": e.source_slug})
    return scrub({"contract_version": CONTRACT_VERSION, "sector": _cfg().slug, "documents": docs, "links": links,
                  "status_counts": dict(Counter((d["doc_type"] or "unknown") for d in docs)),
                  "disclaimer": "Educational summaries with recorded legal status and verification dates. Not legal advice; re-verify before relying on any status.",
                  "notice": NOTICE})


@router.get("/exports/control-mapping")
def control_mapping(db: Db) -> dict:
    threats = {t.slug: t.name for t in db.scalars(select(m.ThreatCategory).where(public_filter(m.ThreatCategory)))}
    controls = []
    for c in db.scalars(select(m.SecurityControl).where(public_filter(m.SecurityControl)).order_by(m.SecurityControl.id)):
        d = c.details or {}
        rel = [parse_related(x)[1] for x in (c.related or [])]
        controls.append({"id": f"control:{c.slug}", "name": c.name, "category": c.category, "objective": d.get("objective"),
                         "csf_function": d.get("csf_function"), "sp800_171_family": d.get("sp800_171_family"),
                         "threats_addressed": [{"id": f"threat:{t}", "name": threats[t]} for t in d.get("threats_addressed") or [] if t in threats],
                         "standards": d.get("standards") or [], "verification": d.get("verification") or [], "evidence": d.get("evidence") or [],
                         "related_cmmc_topics": [k for k in rel if k.startswith("guidance:")],
                         "related_regulations": [k for k in rel if k.startswith("regulation:")]})
    return scrub({"contract_version": CONTRACT_VERSION, "sector": _cfg().slug, "threats": [{"id": f"threat:{k}", "name": v} for k, v in threats.items()],
                  "controls": controls,
                  "use": "Defensive reference data. It describes what good practice looks like; it contains no attack techniques, exploit details or organisation-specific posture.",
                  "notice": NOTICE})

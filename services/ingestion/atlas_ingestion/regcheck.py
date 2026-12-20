"""Regulatory verification against official APIs (keyless): eCFR versioner and the Federal Register.

For each regulatory document whose seed record carries a `verify` block, this adapter records what the
official sources say *today*:

- eCFR: whether the CFR part exists in the current Code and the most recent amendment date of any section.
- Federal Register: title, citation, publication date and effective date of the named rule documents.

The snapshot holds no statistics. `atlas seed` attaches each check to its regulation as a dated
verification record, and a mismatch with the editorial dates is reported as a seed warning.
"""
from __future__ import annotations

from datetime import date

import yaml

from sector_core.settings import get_settings

from .core import RateLimiter, Snapshot, http_client, request_with_retry

ECFR = "https://www.ecfr.gov/api/versioner/v1/versions/title-{title}.json"
FR = "https://www.federalregister.gov/api/v1/documents/{doc}.json"
FR_FIELDS = ["document_number", "title", "citation", "publication_date", "effective_on", "type", "html_url", "agencies"]


def parse_ecfr(payload: dict, title: int, part: str) -> dict:
    """Summarise an eCFR versions response for one part (pure; unit-tested)."""
    versions = [v for v in payload.get("content_versions", []) if str(v.get("part")) == str(part) and not v.get("removed")]
    dates = sorted({v["amendment_date"] for v in versions if v.get("amendment_date")})
    return {"source": "ecfr", "citation": f"{title} CFR Part {part}", "in_current_code": bool(versions),
            "sections": len({v.get("identifier") for v in versions}), "latest_amendment": dates[-1] if dates else None,
            "earliest_version": dates[0] if dates else None,
            "url": f"https://www.ecfr.gov/current/title-{title}/part-{part}"}


def parse_fr(payload: dict) -> dict:
    return {"source": "federal-register", "document_number": payload.get("document_number"), "title": payload.get("title"),
            "citation": payload.get("citation"), "publication_date": payload.get("publication_date"),
            "effective_on": payload.get("effective_on"), "type": payload.get("type"), "url": payload.get("html_url"),
            "agencies": [a.get("name") for a in payload.get("agencies") or [] if a.get("name")]}


def targets() -> dict[str, dict]:
    doc = yaml.safe_load((get_settings().seeds_dir / "content" / "regulations.yaml").read_text())
    return {i["slug"]: i["verify"] for i in doc.get("items") or [] if i.get("verify")}


def fetch() -> Snapshot:
    today = date.today()
    snap = Snapshot(dataset="regulatory-verification", adapter="regcheck", version_label=today.isoformat(), retrieved_at=today)
    checks: dict[str, list[dict]] = {}
    limiter = RateLimiter(2)
    with http_client(60) as client:
        for slug, spec in targets().items():
            out: list[dict] = []
            for ref in spec.get("ecfr") or []:
                limiter.wait()
                url = ECFR.format(title=ref["title"])
                try:
                    r = request_with_retry(client, "GET", url, params={"part": str(ref["part"])}, retries=2)
                    out.append(parse_ecfr(r.json(), ref["title"], str(ref["part"])))
                except Exception as exc:  # record the gap; never guess
                    out.append({"source": "ecfr", "citation": f"{ref['title']} CFR Part {ref['part']}", "error": type(exc).__name__})
                snap.source_urls.append(f"{url}?part={ref['part']}")
            for docnum in spec.get("federal_register") or []:
                limiter.wait()
                url = FR.format(doc=docnum)
                try:
                    r = request_with_retry(client, "GET", url, params=[("fields[]", f) for f in FR_FIELDS], retries=2)
                    out.append(parse_fr(r.json()))
                except Exception as exc:
                    out.append({"source": "federal-register", "document_number": docnum, "error": type(exc).__name__})
                snap.source_urls.append(url)
            checks[slug] = out
    snap.extra["checks"] = checks
    snap.notes.append("Existence and dates only: a check confirms that a citation resolves and when it was amended or took effect. "
                      "It is not a legal reading of the text and does not establish applicability to any contract.")
    return snap

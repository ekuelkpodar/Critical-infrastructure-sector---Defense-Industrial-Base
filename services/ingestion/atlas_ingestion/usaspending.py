"""USAspending.gov (keyless public API): Department of Defense contract obligations.

Aggregates only - national totals by fiscal year, by DoD component, by NAICS industry and by state of
place of performance. No award, recipient or location below state is requested or stored.

DoD publishes contract actions to FPDS (and therefore USAspending) with a 90-day delay, so the most recent
fiscal year is incomplete for about three months after it ends. `fetch()` only requests complete years.
"""
from __future__ import annotations

from datetime import date

from .core import ObservationRecord, RateLimiter, Snapshot, http_client, request_with_retry
from .regions import ABBREV_TO_FIPS, STATE_FIPS

API = "https://api.usaspending.gov/api/v2"
DOD = {"type": "awarding", "tier": "toptier", "name": "Department of Defense"}
CONTRACTS = ["A", "B", "C", "D"]  # BPA call, purchase order, delivery order, definitive contract
METRIC, UNIT = "dod-contract-obligations", "USD"
TOP_NAICS = 25


def _filters(fy: int) -> dict:
    return {"agencies": [DOD], "award_type_codes": CONTRACTS,
            "time_period": [{"start_date": f"{fy - 1}-10-01", "end_date": f"{fy}-09-30"}]}


def _cov(fy: int, what: str) -> str:
    return f"USAspending.gov, DoD awarding agency, contract award types A-D, FY{fy} (1 Oct {fy - 1} - 30 Sep {fy}), {what}"


def _rec(fy: int, entity_type: str, key: str, label: str, value: float | None, region: str = "US", what: str = "") -> ObservationRecord:
    return ObservationRecord(metric=METRIC, entity_type=entity_type, entity_key=key, entity_label=label, region_code=region,
                             period=str(fy), period_type="fiscal_year", unit=UNIT, value=None if value is None else round(float(value), 2),
                             suppression_status="none" if value is not None else "not_available", coverage=_cov(fy, what))


def parse_over_time(payload: dict) -> list[ObservationRecord]:
    """spending_over_time grouped by fiscal year -> national totals (pure; unit-tested)."""
    out = []
    for r in payload.get("results", []):
        fy = int(r["time_period"]["fiscal_year"])
        out.append(_rec(fy, "sector", "sector:defense-industrial-base", "All DoD contract obligations", r.get("aggregated_amount"),
                        what="all contract obligations, net of deobligations"))
    return out


def parse_geography(payload: dict, fy: int) -> tuple[list[ObservationRecord], float]:
    """spending_by_geography (state, place of performance) -> state records; returns the amount outside the 50 states + DC."""
    out, other = [], 0.0
    seen: set[str] = set()
    for r in payload.get("results", []):
        fips = ABBREV_TO_FIPS.get(r.get("shape_code") or "")
        amt = r.get("aggregated_amount")
        if fips is None:
            other += float(amt or 0)
            continue
        seen.add(fips)
        out.append(_rec(fy, "sector", "sector:defense-industrial-base", "DoD contract obligations by place of performance", amt, fips,
                        "state of principal place of performance"))
    for fips in STATE_FIPS:
        if fips not in seen:
            rec = _rec(fy, "sector", "sector:defense-industrial-base", "DoD contract obligations by place of performance", None, fips,
                       "state of principal place of performance")
            rec.note = "No amount returned by USAspending for this state and year."
            out.append(rec)
    return out, other


def parse_category(payload: dict, fy: int, kind: str) -> list[ObservationRecord]:
    """spending_by_category (awarding_subagency or naics) -> national records by component or industry."""
    out = []
    for r in payload.get("results", []):
        if kind == "agency":
            code = r.get("code") or r.get("subagency_slug")
            if not code:
                continue
            out.append(_rec(fy, "agency", f"agency:{code}", r["name"], r.get("amount"), what="by awarding sub-agency (DoD component)"))
        else:
            code = r.get("code")
            if not code:
                continue
            out.append(_rec(fy, "industry", f"naics:{code}", (r.get("name") or code).strip(), r.get("amount"),
                            what=f"by NAICS code reported on the award (top {TOP_NAICS} codes in the year)"))
    return out


def fetch(first_fy: int = 2017, last_fy: int | None = None) -> Snapshot:
    today = date.today()
    # A fiscal year is complete once its 90-day DoD reporting delay has passed (FY ends 30 Sep).
    complete = today.year if today >= date(today.year, 12, 29) else today.year - 1
    last_fy = last_fy or complete
    snap = Snapshot(dataset="usaspending-dod-contracts", adapter="usaspending", version_label=today.isoformat(), retrieved_at=today)
    limiter = RateLimiter(1)
    with http_client(120) as client:
        def post(path: str, body: dict) -> dict:
            limiter.wait()
            url = f"{API}/{path}/"
            if url not in snap.source_urls:
                snap.source_urls.append(url)
            return request_with_retry(client, "POST", url, json=body).json()

        tot = post("search/spending_over_time", {"group": "fiscal_year", "filters": {
            "agencies": [DOD], "award_type_codes": CONTRACTS,
            "time_period": [{"start_date": f"{first_fy - 1}-10-01", "end_date": f"{last_fy}-09-30"}]}})
        snap.records.extend(parse_over_time(tot))
        for fy in range(first_fy, last_fy + 1):
            recs, other = parse_geography(post("search/spending_by_geography", {
                "scope": "place_of_performance", "geo_layer": "state", "filters": _filters(fy)}), fy)
            snap.records.extend(recs)
            snap.notes.append(f"FY{fy}: ${other:,.0f} obligated with a place of performance outside the 50 states and DC (territories, foreign or unknown) is not mapped.")
            snap.records.extend(parse_category(post("search/spending_by_category/awarding_subagency", {"limit": 30, "page": 1, "filters": _filters(fy)}), fy, "agency"))
            snap.records.extend(parse_category(post("search/spending_by_category/naics", {"limit": TOP_NAICS, "page": 1, "filters": _filters(fy)}), fy, "naics"))
    snap.notes.append(f"Fiscal years FY{first_fy}-FY{last_fy}. FY{last_fy + 1} is excluded because DoD contract data is published with a 90-day delay.")
    snap.notes.append("Obligations are commitments of funds in the year (net of deobligations), not outlays, and include contracts for services, construction and health care as well as defense products.")
    return snap

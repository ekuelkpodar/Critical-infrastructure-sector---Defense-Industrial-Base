"""Census Data API adapter for international trade by NAICS (requires ATLAS_CENSUS_API_KEY).

Status: implemented against the documented response shape and unit-tested with a fixture, but NOT
exercised against the live API in this repository because no key was available (see IMPLEMENTATION_PLAN.md).
"""
from __future__ import annotations

from datetime import date

from sector_core.settings import get_settings

from .core import ObservationRecord, Snapshot, http_client, request_with_retry

ENDPOINTS = {"exports": ("https://api.census.gov/data/timeseries/intltrade/exports/naics", "ALL_VAL_YR", "trade-exports-value"),
             "imports": ("https://api.census.gov/data/timeseries/intltrade/imports/naics", "GEN_VAL_YR", "trade-imports-value")}
CODES = {"3364": "Aerospace products and parts", "336411": "Aircraft", "336414": "Guided missiles and space vehicles",
         "3366": "Ships and boats", "336992": "Military armored vehicles, tanks and tank components",
         "332993": "Ammunition (except small arms)", "332994": "Small arms, ordnance and ordnance accessories"}


class MissingCredential(RuntimeError):
    pass


def parse_trade(table: list[list[str]], flow: str) -> list[ObservationRecord]:
    """Parse the API's array-of-arrays response (first row is the header)."""
    header, *rows = table
    idx = {name: i for i, name in enumerate(header)}
    _, value_col, metric = ENDPOINTS[flow]
    out = []
    for row in rows:
        code = row[idx["NAICS"]]
        if code not in CODES:
            continue
        raw = row[idx[value_col]]
        out.append(ObservationRecord(
            metric=metric, entity_type="industry", entity_key=f"naics:{code}", entity_label=CODES[code], region_code="US",
            period=row[idx["time"]][:4], unit="USD", value=float(raw) if raw not in ("", None) else None,
            suppression_status="none" if raw not in ("", None) else "not_available",
            coverage=f"U.S. {flow} of goods, NAICS-based, year-to-date value in December (annual total), nominal dollars"))
    return out


def fetch(years: tuple[int, ...] = tuple(range(2015, date.today().year))) -> Snapshot:
    key = get_settings().census_api_key
    if not key:
        raise MissingCredential("Set ATLAS_CENSUS_API_KEY (free: https://api.census.gov/data/key_signup.html) to ingest trade statistics.")
    snap = Snapshot(dataset="census-trade-naics325", adapter="census_api", version_label=date.today().isoformat(), retrieved_at=date.today())
    with http_client(60) as client:
        for flow, (url, col, _) in ENDPOINTS.items():
            for year in years:
                for code in CODES:
                    r = request_with_retry(client, "GET", url, params={"get": f"NAICS,{col}", "time": f"{year}-12", "NAICS": code, "key": key})
                    snap.records.extend(parse_trade(r.json(), flow))
            snap.source_urls.append(url)
    return snap

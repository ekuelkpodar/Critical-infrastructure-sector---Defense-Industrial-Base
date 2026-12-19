"""BLS Public Data API v1 (keyless): producer price indexes and employment for chemical manufacturing."""
from __future__ import annotations

from datetime import date

from .core import ObservationRecord, Snapshot, http_client, request_with_retry

API = "https://api.bls.gov/publicAPI/v1/timeseries/data/"
# series id -> (metric, entity_key, label, unit, scale)
SERIES = {
    "PCU325---325---": ("producer-price-index", "naics:325", "Chemical manufacturing", "index", 1),
    "PCU3251--3251--": ("producer-price-index", "naics:3251", "Basic chemical manufacturing", "index", 1),
    "PCU3252--3252--": ("producer-price-index", "naics:3252", "Resin, synthetic rubber, and artificial and synthetic fibers and filaments manufacturing", "index", 1),
    "PCU3253--3253--": ("producer-price-index", "naics:3253", "Pesticide, fertilizer, and other agricultural chemical manufacturing", "index", 1),
    "PCU325311325311": ("producer-price-index", "naics:325311", "Nitrogenous fertilizer manufacturing", "index", 1),
    "PCU325312325312": ("producer-price-index", "naics:325312", "Phosphatic fertilizer manufacturing", "index", 1),
    "PCU3254--3254--": ("producer-price-index", "naics:3254", "Pharmaceutical and medicine manufacturing", "index", 1),
    "PCU325120325120": ("producer-price-index", "naics:325120", "Industrial gas manufacturing", "index", 1),
    "CES3232500001": ("employment", "naics:325", "Chemical manufacturing", "employees", 1000),
}


def parse_bls(payload: dict) -> tuple[list[ObservationRecord], list[str]]:
    records: list[ObservationRecord] = []
    notes: list[str] = [str(x) for x in payload.get("message", [])]
    for series in payload.get("Results", {}).get("series", []):
        sid = series["seriesID"]
        if sid not in SERIES:
            continue
        metric, key, label, unit, scale = SERIES[sid]
        if not series.get("data"):
            notes.append(f"{sid}: no data returned")
        for d in series.get("data", []):
            if not d["period"].startswith("M") or d["period"] == "M13":
                continue
            raw = d["value"].strip()
            codes = [f.get("code") for f in d.get("footnotes", []) if f and f.get("code")]
            texts = [f.get("text", "") for f in d.get("footnotes", []) if f and f.get("text")]
            missing = raw in ("", "-")
            is_ces = sid.startswith("CES")
            records.append(ObservationRecord(
                metric=metric, entity_type="industry", entity_key=key, entity_label=label, region_code="US",
                period=f"{d['year']}-{d['period'][1:]}", period_type="month", unit=unit,
                value=None if missing else float(raw) * scale,
                suppression_status="not_available" if missing else "none",
                quality_flag=("; ".join(texts)[:60] or None) if codes else None,
                coverage=f"BLS series {sid}" + (", seasonally adjusted, all employees" if is_ces else ", not seasonally adjusted"),
                verification_status="verified"))
    return records, notes


def fetch(start_year: int | None = None, end_year: int | None = None) -> Snapshot:
    end_year = end_year or date.today().year
    start_year = start_year or end_year - 9  # API v1 returns at most ten years per request
    snap = Snapshot(dataset="bls-chemical-series", adapter="bls", version_label=date.today().isoformat(), retrieved_at=date.today(),
                    source_urls=[API + sid for sid in SERIES])
    with http_client(60) as client:
        r = request_with_retry(client, "POST", API, json={"seriesid": list(SERIES), "startyear": str(start_year), "endyear": str(end_year)})
        payload = r.json()
    if payload.get("status") != "REQUEST_SUCCEEDED":
        raise RuntimeError(f"BLS API did not succeed: {payload.get('status')} {payload.get('message')}")
    snap.records, snap.notes = parse_bls(payload)
    snap.notes.append("Employment (CES) converted from thousands to persons. Index series are stored as published.")
    return snap

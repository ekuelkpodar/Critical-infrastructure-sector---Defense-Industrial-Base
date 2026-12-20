"""Ingestion parsers (pure functions), simulations and assessment scoring."""
from atlas_analytics.assessment import score
from atlas_ingestion.bls import SERIES, parse_bls
from atlas_ingestion.cbp import parse_cbp
from atlas_ingestion.regcheck import parse_ecfr, parse_fr
from atlas_ingestion.usaspending import parse_category, parse_geography, parse_over_time
from atlas_simulation.models import MODELS, parameter_schema, run_model, sensitivity

CBP = """fipstate,naics,lfo,emp_nf,emp,qp1_nf,qp1,ap_nf,ap,est
48,3364//,-,G,74000,G,1,G,9000000,1277
48,336414,-,D,0,D,0,D,0,40
48,3364//,C,G,100,G,1,G,1,5
48,311///,-,G,5,G,1,G,1,9
"""


def test_cbp_parser_keeps_defense_industry_totals_and_marks_withheld_cells_missing():
    rows = parse_cbp(CBP, 2023, national=False)
    assert rows and all(r.entity_key.startswith(("naics:33", "naics:34")) for r in rows)      # food manufacturing (311) is ignored
    tx = [r for r in rows if r.region_code == "48"]
    est = [r for r in tx if r.metric == "establishments" and r.entity_key == "naics:3364"]
    assert len(est) == 1 and est[0].value == 1277          # the legal-form sub-row (lfo=C) is not double counted
    emp = [r for r in tx if r.metric == "employment" and r.entity_key == "naics:336414"]
    assert emp and emp[0].value is None and emp[0].suppression_status == "suppressed_by_source"   # withheld is missing, never zero
    # states the source file omits are recorded as withheld-by-source, not silently dropped and not zero
    absent = [r for r in rows if r.region_code == "01"]
    assert absent and all(r.value is None and r.suppression_status == "suppressed_by_source" for r in absent)


def test_bls_parser_ignores_unknown_series_and_missing_values():
    sid = next(iter(SERIES))
    payload = {"status": "REQUEST_SUCCEEDED", "message": [], "Results": {"series": [
        {"seriesID": sid, "data": [{"year": "2026", "period": "M10", "value": "377.385", "footnotes": [{}]}, {"year": "2026", "period": "M09", "value": "-", "footnotes": [{}]},
                                   {"year": "2026", "period": "M13", "value": "370.0", "footnotes": [{}]}]},
        {"seriesID": "UNKNOWN", "data": [{"year": "2026", "period": "M10", "value": "1", "footnotes": [{}]}]}]}}
    records, _ = parse_bls(payload)
    assert {r.period for r in records if r.value is not None} == {"2026-10"}
    assert all(r.value is None or r.value > 0 for r in records)


def test_bls_footnotes_give_a_short_flag_and_keep_the_full_text():
    text = "Preliminary. All indexes are subject to monthly revisions up to four months after original publication."
    payload = {"status": "REQUEST_SUCCEEDED", "message": [], "Results": {"series": [
        {"seriesID": "PCU336411336411", "data": [{"year": "2026", "period": "M11", "value": "305.128", "footnotes": [{"code": "P", "text": text}]},
                                                 {"year": "2026", "period": "M06", "value": "300.0", "footnotes": [{}]}]},
        {"seriesID": "CES3133640001", "data": [{"year": "2026", "period": "M10", "value": "600.2", "footnotes": [{"code": "P", "text": "preliminary"}]}]}]}}
    records, _ = parse_bls(payload)
    by = {(r.entity_key, r.period): r for r in records}
    prelim = by[("naics:336411", "2026-11")]
    assert prelim.quality_flag == "preliminary" and prelim.note == text
    assert by[("naics:336411", "2026-06")].quality_flag is None
    ces = by[("naics:3364", "2026-10")]
    assert ces.value == 600200.0 and ces.unit == "employees"     # thousands converted to persons
    assert {r.metric for r in records} == {"producer-price-index", "employment"}


def test_usaspending_parsers_keep_fiscal_years_and_record_missing_states_as_not_available():
    nat = parse_over_time({"results": [{"time_period": {"fiscal_year": "2024"}, "aggregated_amount": 455.5}, {"time_period": {"fiscal_year": "2025"}, "aggregated_amount": None}]})
    assert [(r.period, r.period_type, r.value) for r in nat] == [("2024", "fiscal_year", 455.5), ("2025", "fiscal_year", None)]
    assert nat[1].suppression_status == "not_available"          # missing is missing, never zero
    rows, other = parse_geography({"results": [{"shape_code": "TX", "aggregated_amount": 10.0}, {"shape_code": "GU", "aggregated_amount": 3.0}]}, 2024)
    assert other == 3.0                                          # territories and abroad are reported as a note, not assigned to a state
    tx = [r for r in rows if r.region_code == "48"]
    assert tx and tx[0].value == 10.0
    absent = [r for r in rows if r.region_code == "01"]
    assert absent and absent[0].value is None and absent[0].suppression_status == "not_available"
    assert all(len(r.region_code) == 2 for r in rows)            # state is the finest geography
    cats = parse_category({"results": [{"code": "USN", "name": "Department of the Navy", "amount": 5.0}, {"code": None, "name": "x", "amount": 1.0}]}, 2024, "agency")
    assert [r.entity_key for r in cats] == ["agency:USN"]
    ind = parse_category({"results": [{"code": "336411", "name": "AIRCRAFT MANUFACTURING ", "amount": 7.0}]}, 2024, "naics")
    assert ind[0].entity_key == "naics:336411" and ind[0].entity_label == "AIRCRAFT MANUFACTURING"


def test_regulatory_verification_parsers_summarise_official_records():
    e = parse_ecfr({"content_versions": [{"part": "170", "identifier": "170.1", "amendment_date": "2024-12-16"},
                                         {"part": "170", "identifier": "170.2", "amendment_date": "2024-12-16"},
                                         {"part": "171", "identifier": "171.1", "amendment_date": "2025-01-01"},
                                         {"part": "170", "identifier": "170.9", "amendment_date": "2023-01-01", "removed": True}]}, 32, "170")
    assert e["in_current_code"] and e["sections"] == 2 and e["latest_amendment"] == "2024-12-16"
    assert e["url"] == "https://www.ecfr.gov/current/title-32/part-170"
    assert parse_ecfr({"content_versions": []}, 32, "999")["in_current_code"] is False
    f = parse_fr({"document_number": "2024-22905", "citation": "89 FR 83092", "publication_date": "2024-10-15", "effective_on": "2024-12-16",
                  "html_url": "https://www.federalregister.gov/d/2024-22905", "agencies": [{"name": "Defense Department"}, {}]})
    assert f["effective_on"] == "2024-12-16" and f["agencies"] == ["Defense Department"]


def test_every_simulation_is_reproducible_and_labelled_synthetic():
    for slug in MODELS:
        a, b, c = run_model(slug, {}, 7), run_model(slug, {}, 7), run_model(slug, {}, 8)
        assert a["series"] == b["series"] and a["summary"] == b["summary"], slug
        assert a["synthetic"] is True and "synthetic" in a["notice"].lower()
        assert a["seed"] == 7 and a["headline"]["label"]
        if slug != "inventory-dynamics":                    # the system-dynamics model is deterministic
            assert a["series"] != c["series"], slug


def test_simulation_parameters_are_bounded_and_levers_are_defensive():
    import pytest
    for slug in MODELS:
        schema = parameter_schema(slug)
        assert schema and all(p["min"] <= p["default"] <= p["max"] for p in schema)
        with pytest.raises(Exception):
            run_model(slug, {schema[0]["name"]: schema[0]["max"] * 1000 + 1e9}, 1)
        s = sensitivity(slug, {}, 3)
        levers = {p["name"] for p in schema if p["lever"]}
        assert {r["parameter"] for r in s["rows"]} <= levers and s["rows"]


def test_more_reserve_inventory_does_not_reduce_service_level():
    low = run_model("supply-disruption", {"reserve_days": 0}, 11)["headline"]["value"]
    high = run_model("supply-disruption", {"reserve_days": 20}, 11)["headline"]["value"]
    assert high >= low


TEMPLATE = {"scale": [{"level": i, "name": n} for i, n in enumerate(["Not assessed", "Initial", "Developing", "Defined", "Managed", "Continuously improving"])],
            "disclaimer": "educational", "domains": [
                {"key": "a", "name": "A", "practices": [{"key": "a1", "text": "A1", "evidence": "doc"}, {"key": "a2", "text": "A2"}]},
                {"key": "b", "name": "B", "practices": [{"key": "b1", "text": "B1"}]}]}


def test_assessment_scoring_treats_unrated_as_missing_not_zero():
    r = score(TEMPLATE, {"a1": {"level": 4, "evidence_checked": True}, "ghost": {"level": 5}})
    a, b = r["domains"]
    assert a["average"] == 4 and a["assessed"] == 1          # a2 is unrated and excluded, not averaged in as 0
    assert b["average"] is None and b["level_name"] == "Not assessed"
    assert r["overall"] == 4 and r["completion"]["assessed"] == 1 and r["completion"]["practices"] == 3
    empty = score(TEMPLATE, {})
    assert empty["overall"] is None and all(not v for v in empty["roadmap"].values())


def test_assessment_roadmap_prioritises_lowest_practices():
    r = score(TEMPLATE, {"a1": {"level": 1}, "a2": {"level": 2}, "b1": {"level": 3}})
    assert [x["practice"] for x in r["roadmap"]["Now"]] == ["A1"]
    assert [x["practice"] for x in r["roadmap"]["Next"]] == ["A2"]
    assert [x["practice"] for x in r["roadmap"]["Later"]] == ["B1"]

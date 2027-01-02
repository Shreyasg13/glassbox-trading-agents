from datetime import date

from app.verification import health


def _r(run, claim, check, status):
    return {"run_id": run, "claim_id": claim, "check_type": check, "status": status}


def test_counts_claims_not_checks_and_keeps_stale_separate():
    rows = [
        _r("2026-10-01:AAPL", "a", "value", "pass"), _r("2026-10-01:AAPL", "a", "units", "fail"),
        _r("2026-10-01:AAPL", "a", "value", "fail"), _r("2026-10-01:AAPL", "b", "staleness", "warn"),
        _r("2026-10-01:AAPL", None, "narrative", "warn"), _r("ask:x", "c", "value", "fail"),
    ]
    v = health.public_view(rows, date(2026, 9, 1), date(2026, 12, 31))
    assert (v["claims_checked"], v["claims_failed"], v["claims_stale"]) == (2, 1, 1)
    assert v["error_rate"] == 0.5 and v["runs_with_narrative_check"] == 0
    assert v["failures_by_check"] == [{"check_type": "units", "failures": 1}, {"check_type": "value", "failures": 1}]


def test_no_data_has_no_rate():
    v = health.public_view([], date(2026, 9, 1), date(2026, 9, 2))
    assert v["error_rate"] is None and v["days"] == []


def test_sentence_numbers_are_checked_against_what_the_analyst_was_given():
    run = {"date": "2026-10-01", "context": "Last price 227.50, 5-day -1.2%", "agents": [
        {"type": "llm", "ok": True, "summary": "At $227.50, down 1.2% over 7 days, with a P/E of 99.4."},
        {"type": "deterministic", "ok": True, "summary": "made up 55.5"},
        {"type": "llm", "ok": False, "summary": "made up 55.5"},
    ]}
    v = health.prose_view([run, {**run, "date": "2020-01-01"}], date(2026, 9, 1), date(2026, 12, 31))
    assert v == {"runs": 1, "numbers_checked": 3, "numbers_not_found": 1}

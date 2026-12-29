import asyncio
from datetime import datetime, timezone

import pytest

from app import db, experiments, llm_router

BEFORE_OPEN = datetime(2026, 9, 22, 1, 0, tzinfo=timezone.utc)


def test_register_keeps_the_rule_and_the_history_and_stays_out_of_committee_runs():
    e = experiments.register("one engine", "One engine vote lowers error", "Brier", "below base rate at 60 days", "admin")
    experiments.set_status(e["id"], "running", "started", "admin")
    got = next(x for x in experiments.list_experiments() if x["id"] == e["id"])
    assert got["status"] == "running" and got["history"][0]["from"] == "registered" and got["pass_rule"] == e["pass_rule"]
    assert all(not r["id"].startswith("exp:") for r in db.list_all_committee_runs())
    with pytest.raises(ValueError):
        experiments.set_status(e["id"], "deleted", "x", "admin")


def test_shadow_refuses_the_committee_family_and_late_calls(monkeypatch):
    monkeypatch.setenv("SHADOW_PROVIDER", "openrouter")
    monkeypatch.setenv("SHADOW_MODEL", "google/gemma-3")
    with pytest.raises(ValueError, match="family"):
        asyncio.run(experiments.run_shadow())
    monkeypatch.setenv("SHADOW_MODEL", "qwen/qwen3")
    monkeypatch.setattr(db, "list_all_committee_runs", lambda: [{"date": "2026-09-21", "symbol": "NVDA"}])
    with pytest.raises(ValueError, match="too late"):
        asyncio.run(experiments.run_shadow(now=datetime(2026, 9, 23, tzinfo=timezone.utc)))


def test_shadow_records_readable_replies_only_and_scores_agreement(monkeypatch):
    monkeypatch.setenv("SHADOW_PROVIDER", "groq")
    monkeypatch.setenv("SHADOW_MODEL", "llama-x")
    runs = [{"date": "2026-09-21", "symbol": s, "decision": "HOLD", "context": s} for s in ("NVDA", "AAPL")]
    monkeypatch.setattr(db, "list_all_committee_runs", lambda: runs)

    async def fake(provider, model, prompt, **kw):
        assert kw["allow_failover"] is False
        text = '{"case_against": "c", "decision": "SELL", "p_beat_spy": 40}' if prompt.startswith("NVDA") else "no idea"
        return llm_router.RoutedResult(text=text, provider=provider, model=model)

    monkeypatch.setattr(llm_router, "complete_routed", fake)
    out = asyncio.run(experiments.run_shadow(now=BEFORE_OPEN))
    assert out["recorded"] == 1 and out["skipped"] == [("AAPL", "unreadable reply")]
    card = next(c for c in experiments.scorecard(None) if c["source"] == "shadow-groq")
    assert card["calls"] == 1 and card["agreement"] == 0 and card["brier"] is None

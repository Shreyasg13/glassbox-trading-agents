"""Experiment register and the cross-model shadow challenger.

Register: what will be tested and how it passes is written down BEFORE it runs, and never edited or deleted, so
the trial count is honest. Only the status moves, and every move is kept.

Challenger: a model from another family than the committee's reads the same facts, argues against the committee's
call, and gives its own call and P(beat SPY). It has no vote. Calls go to the arena (app/arena.py).
"""
from __future__ import annotations

import hashlib
import json
import logging
import os
import re
import uuid
from bisect import bisect_right
from datetime import date, datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

from . import arena, committee_daily, db, llm_router, scoring

log = logging.getLogger("glassbox.experiments")
PREFIX = "exp:"
STATUSES = ("registered", "running", "passed", "failed", "cut")
SHADOW = "shadow-"


def _now() -> datetime:
    return datetime.now(timezone.utc)


def register(name: str, hypothesis: str, metric: str, pass_rule: str, actor: str) -> Dict[str, Any]:
    doc = {"id": f"{PREFIX}{uuid.uuid4().hex[:12]}", "name": name, "hypothesis": hypothesis, "metric": metric,
           "pass_rule": pass_rule, "status": "registered", "created_at": _now().isoformat(), "created_by": actor, "history": []}
    db.save_committee_run(doc)
    db.log_audit(actor, "experiment.register", "experiment", doc["id"], {"name": name})
    return doc


def list_experiments() -> List[Dict[str, Any]]:
    return sorted(db.list_experiment_docs(), key=lambda e: e["created_at"], reverse=True)


# shortcut: read-then-write, so two admins at the same instant can lose one note; lock it if more than one admin exists
def set_status(exp_id: str, status: str, note: str, actor: str) -> Optional[Dict[str, Any]]:
    doc = next((e for e in db.list_experiment_docs() if e["id"] == exp_id), None)
    if doc is None:
        return None
    if status not in STATUSES:
        raise ValueError(f"status must be one of {', '.join(STATUSES)}")
    doc["history"].append({"from": doc["status"], "to": status, "note": note, "at": _now().isoformat(), "by": actor})
    doc["status"] = status
    db.save_committee_run(doc)
    db.log_audit(actor, "experiment.status", "experiment", exp_id, {"status": status})
    return doc


# ---- shadow challenger ----

def _deadline(d: str) -> datetime:
    """A call only counts if made before the next session opens (holidays ignored: that is the strict side)."""
    day = date.fromisoformat(d) + timedelta(days=1)
    while day.weekday() >= 5:
        day += timedelta(days=1)
    return scoring._market_open_utc(day.isoformat())


def _prompt(run: Dict[str, Any]) -> str:
    return (
        f"{run['context']}\n\nAnother committee decided: {run.get('decision')}. First make the strongest case AGAINST it, "
        "then give your own honest call over 5 trading days versus SPY.\n"
        'Reply with JSON only: {"case_against": "...", "decision": "BUY|SELL|HOLD", "p_beat_spy": 0-100}'
    )


def _parse(text: str) -> Optional[Dict[str, Any]]:
    m = re.search(r"\{.*\}", text, re.S)
    try:
        v = json.loads(m.group(0)) if m else None
        decision, p = arena.normalize_decision(v["decision"]), float(v["p_beat_spy"])
    except (TypeError, KeyError, ValueError):
        return None
    if decision is None or not 0 <= p <= 100:
        return None
    return {"decision": decision, "p_beat_spy": p, "case_against": str(v.get("case_against", ""))[:600]}


def _source(provider: str, model: str) -> str:
    """One scorecard per model, within arena's 32-character name rule."""
    slug = re.sub(r"[^a-z0-9_-]+", "-", f"{provider}-{model}".lower())
    if len(slug) > 25:
        slug = f"{slug[:18]}-{hashlib.sha1(slug.encode()).hexdigest()[:6]}"
    return SHADOW + slug


async def run_shadow(now: Optional[datetime] = None) -> Dict[str, Any]:
    """Challenge the latest committee day. SHADOW_PROVIDER / SHADOW_MODEL name the outside model."""
    provider, model = os.environ.get("SHADOW_PROVIDER", "").strip().lower(), os.environ.get("SHADOW_MODEL", "").strip()
    if not provider or not model:
        raise ValueError("set SHADOW_PROVIDER and SHADOW_MODEL to a model outside the committee's family")
    if provider == "gemini" or re.search(r"gemini|gemma", model, re.I):
        raise ValueError("the challenger must not be from the committee's model family (Gemini)")
    runs = db.list_all_committee_runs()
    if not runs:
        return {"date": None, "recorded": 0, "skipped": []}
    d = max(r["date"] for r in runs)
    clock = (lambda: now) if now else _now
    if clock() >= _deadline(d):
        raise ValueError(f"too late for {d}: the next session has opened, so a call now would not be forward-only")
    source = _source(provider, model)
    done = {r["symbol"] for r in db.list_challenger_decisions(source) if r["date"] == d}
    calls, skipped = [], []
    for run in (r for r in runs if r["date"] == d and r["symbol"] not in done and r.get("context") and r.get("decision")):
        try:
            res = await llm_router.complete_routed(provider, model, _prompt(run), temperature=0.2, allow_failover=False)
        except Exception as exc:  # noqa: BLE001 -- one symbol failing must not lose the rest
            skipped.append((run["symbol"], exc.__class__.__name__))
            continue
        if clock() >= _deadline(d):  # a long batch can run past the open
            skipped.append((run["symbol"], "answered after the next open"))
            continue
        v = _parse(res.text)
        if v is None:
            skipped.append((run["symbol"], "unreadable reply"))
            continue
        calls.append({"symbol": run["symbol"], **v, "committee": run["decision"], "model": res.model, "made_at": _now().isoformat()})
    # first answer wins if another run saved meanwhile (shortcut: not atomic, fine for a manual button)
    saved = {r["symbol"] for r in db.list_challenger_decisions(source) if r["date"] == d}
    calls = [c for c in calls if c["symbol"] not in saved]
    out = arena.record(source, d, calls) if calls else {"recorded": 0, "skipped": []}
    log.info("shadow challenger %s %s: recorded %s, skipped %s", source, d, out["recorded"], skipped)
    return {"date": d, "recorded": out["recorded"], "skipped": skipped + out["skipped"]}


def scorecard(book: Optional[Any]) -> List[Dict[str, Any]]:
    """Per challenger: agreement with the committee, and Brier of its P(beat SPY) against the base rate known then."""
    by: Dict[str, List[Dict[str, Any]]] = {}
    for r in db.list_challenger_decisions():
        if r["source"].startswith(SHADOW) and {"committee", "p_beat_spy"} <= set(r.get("meta") or {}):  # skip hand imports
            by.setdefault(r["source"], []).append(r)
    out = []
    for source, rows in sorted(by.items()):
        done = []  # (date, p, y)
        for r in sorted(rows, key=lambda r: r["date"]):
            if book is None or r["symbol"] == "SPY":
                continue
            ret, spy = (committee_daily._agent_fwd_return(book, s, r["date"], 5) for s in (r["symbol"], "SPY"))
            if ret is not None and spy is not None:
                dates = book._sorted_dates["SPY"]
                exit_date = dates[bisect_right(dates, r["date"]) + 5]  # entry next session, held 5
                done.append((r["date"], r["meta"]["p_beat_spy"] / 100, int(ret > spy), exit_date))
        base = []
        for d, *_ in done:  # only outcomes that had closed by day d were known then
            past = [y for _, _, y, closed in done if closed <= d]
            base.append((sum(past) + 5) / (len(past) + 10))
        n = len(done)
        out.append({
            "source": source, "calls": len(rows), "scored": n,
            "agreement": sum(r["action"] == r["meta"]["committee"] for r in rows) / len(rows),
            "brier": sum((p - y) ** 2 for _, p, y, _ in done) / n if n else None,
            "base_brier": sum((b - y) ** 2 for b, (_, _, y, _) in zip(base, done)) / n if n else None,
        })
    return out

"""A user's own committee on paper: the stored daily analyst answers, recounted with only the members the user chose,
then traded by the same paper engine as the full committee. Read-only, computed on request, no AI calls.

A recount, not a new debate: members answered once, before the outcome was known, and only the counting changes.
The user's own written agents have no daily history, so they are not part of the record.
"""
from __future__ import annotations

import re
from typing import Any, Dict, List, Optional, Set

from . import orchestration, paper

ENGINE_SUFFIX = " (Engine)"
_PCT = re.compile(r"\((\d+)%\)")


def recount(runs: List[Dict[str, Any]], members: Set[str]) -> Dict[str, Dict[str, str]]:
    """symbol -> date -> what the chosen members would have decided, by the committee's own vote rule.
    A day is skipped (no call) when fewer than half of the chosen members' answers came back."""
    out: Dict[str, Dict[str, str]] = {}
    for r in runs:
        chosen = [a for a in r.get("agents", []) if str(a.get("agent", "")).removesuffix(ENGINE_SUFFIX) in members]
        answered = [a for a in chosen if a.get("ok") and a.get("lean") in ("BUY", "SELL", "HOLD")]
        if not answered or len(answered) * 2 < len(chosen):
            continue
        results = []
        for a in answered:
            if a.get("type") == "deterministic":
                m = _PCT.search(a.get("summary") or "")
                results.append({"agent": a["agent"], "signal": {"signal": a["lean"], "confidence": int(m.group(1)) if m else 50}})
            else:
                results.append({"agent": a["agent"], "view": {"decision": a["lean"], "confidence": a.get("confidence") or 50}})
        out.setdefault(r["symbol"], {})[r["date"]] = orchestration._reduce_committee_vote(results)["decision"]
    return out


def record(runs: List[Dict[str, Any]], book: paper.PriceBook, members: Set[str], risk: str, *,
           start_cash: float = 100_000.0, weights: Optional[Dict[str, float]] = None) -> Dict[str, Any]:
    """Your committee, the full committee and doing nothing, from the first stored committee day, same settings."""
    dates = sorted({r["date"] for r in runs if r.get("date")})
    if not dates:
        return {"from": None, "to": None, "lines": [], "curve": [], "calls": {}}
    weights = weights or {s: 1.0 for s in book.symbols}
    book.set_external("mine", recount(runs, members))
    common = dict(invested=paper.RISK_POLICY[risk]["invested"], start_cash=start_cash, risk_level=risk)
    accounts = {
        "mine": paper.new_account("mine", "Your committee", "control", "external_tilt", weights, source="mine", **common),
        "full": paper.new_account("full", "Full committee", "control", "committee_tilt", weights, **common),
        "hold": paper.new_account("hold", "No signals", "benchmark", "static_rebalanced", weights, **common),
    }
    for acct in accounts.values():
        paper.advance(acct, book, live_from=dates[0], start=dates[0])
    lines = []
    for key, acct in accounts.items():
        end = acct["curve"][-1][1] if acct["curve"] else start_cash
        lines.append({"id": key, "name": acct["name"], "value": end, "return": end / start_cash - 1, "trades": acct["trade_count"]})
    calls: Dict[str, int] = {"BUY": 0, "SELL": 0, "HOLD": 0}
    for by_date in book.external.get("mine", {}).values():
        for lean in by_date.values():
            calls[lean] += 1
    curve = [{"date": p[0], "mine": p[1], "full": f[1], "hold": h[1]}
             for p, f, h in zip(accounts["mine"]["curve"], accounts["full"]["curve"], accounts["hold"]["curve"])]
    return {"from": dates[0], "to": book.latest_date, "lines": lines, "curve": curve, "calls": calls}

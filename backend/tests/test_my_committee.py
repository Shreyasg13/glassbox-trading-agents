from app import my_committee


def _a(name, lean, confidence=60, type_="llm", ok=True):
    return {"agent": name, "type": type_, "ok": ok, "lean": lean, "confidence": confidence, "summary": ""}


def _run(*agents):
    return {"date": "2026-10-01", "symbol": "AAPL", "agents": list(agents)}


def test_only_chosen_members_count():
    run = _run(_a("Value Investor", "SELL", 70), _a("Global Macro", "HOLD"), _a("Behavioral Coach", "HOLD"))
    assert my_committee.recount([run], {"Value Investor"}) == {"AAPL": {"2026-10-01": "SELL"}}
    assert my_committee.recount([run], {"Value Investor", "Global Macro", "Behavioral Coach"})["AAPL"]["2026-10-01"] == "HOLD"


def test_quant_model_is_its_own_member_and_low_attendance_is_no_call():
    engine = {"agent": "Risk Manager (Engine)", "type": "deterministic", "ok": True, "lean": "BUY", "summary": "engine BUY (90%)"}
    assert my_committee.recount([_run(engine, _a("Risk Manager", "HOLD", 30))], {"Risk Manager", "Risk Manager (Engine)"})["AAPL"]["2026-10-01"] == "BUY"
    silent = _run(_a("Global Macro", "HOLD", ok=False), _a("Value Investor", "BUY", ok=False), _a("Behavioral Coach", "BUY"))
    assert my_committee.recount([silent], {"Global Macro", "Value Investor", "Behavioral Coach"}) == {}

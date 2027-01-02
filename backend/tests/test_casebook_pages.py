from fastapi.testclient import TestClient

from app import db
from app.main import app


def test_page_cursor_and_day_cache(real_db, monkeypatch):
    def seed(day, symbol="XYZ"):
        db.save_committee_run({"id": f"{day}:{symbol}", "date": day, "symbol": symbol, "agents": []})

    for day in ("2026-10-12", "2026-10-13", "2026-10-14"):
        seed(day)
    db.save_committee_run({"id": "ask:private"})
    reads = []
    original = db.casebook_runs

    def load(dates):
        reads.extend(dates)
        return original(dates)

    monkeypatch.setattr(db, "casebook_runs", load)
    url = "/api/public/casebook?limit=2"
    with TestClient(app) as client:
        first = client.get(url).json()
        assert first["next_before"] == "2026-10-13"
        assert reads == ["2026-10-14", "2026-10-13"]
        seed("2026-10-15")
        client.get(url)
        assert reads[2:] == ["2026-10-15"]
        last = client.get(url + "&before=" + first["next_before"]).json()
        assert [p["date"] for p in last["posts"]] == ["2026-10-12"]
        assert last["next_before"] is None
        seed("2026-10-15", "ABC")
        assert client.get(url).json()["posts"][0]["symbols"] == ["ABC", "XYZ"]
        assert client.get(url + "&before=bad").status_code == 422

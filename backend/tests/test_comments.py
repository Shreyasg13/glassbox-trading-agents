"""Reader comments on the blog: anonymous, bounded, link-free, rate limited, hideable by the owner."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app import casebook, comments
from app.main import app
from app.migrated_tables import migrated_metadata
from app.routers import public

DAY = "2026-12-10"


@pytest.fixture
def client(real_db, monkeypatch):
    migrated_metadata.create_all(real_db.engine)
    monkeypatch.setattr(casebook, "post", lambda d: {"day": d} if d == DAY else None)
    public._comment_minute._hits.clear()
    public._comment_day._hits.clear()
    return TestClient(app)


def _post(c, body="Fair call on NVDA.", name="Sam", **kw):
    return c.post(f"/api/public/casebook/{DAY}/comments", json={"name": name, "body": body, **kw})


def test_post_then_list(client):
    r = _post(client)
    assert r.status_code == 201 and r.json()["name"] == "Sam"
    got = client.get(f"/api/public/casebook/{DAY}/comments").json()["comments"]
    assert [c["body"] for c in got] == ["Fair call on NVDA."]


def test_blank_name_becomes_anonymous_and_controls_are_stripped(client):
    assert _post(client, body="hi\x00 there", name="").json()["name"] == "Anonymous"
    assert client.get(f"/api/public/casebook/{DAY}/comments").json()["comments"][0]["body"] == "hi there"


@pytest.mark.parametrize("bad", ["x", "   ", "buy at http://spam.io", "visit www.spam.org", "spam.xyz now", "a" * 1501])
def test_rejected_bodies(client, bad):
    assert _post(client, body=bad).status_code == 422


def test_unknown_day_is_404(client):
    assert client.post("/api/public/casebook/2020-01-01/comments", json={"body": "hello"}).status_code == 404


def test_honeypot_is_dropped_silently(client):
    assert _post(client, website="http://bot").status_code == 201
    assert client.get(f"/api/public/casebook/{DAY}/comments").json()["comments"] == []


def test_rate_limited_per_minute(client):
    codes = [_post(client, body=f"comment {i}").status_code for i in range(5)]
    assert codes == [201, 201, 201, 429, 429]


def test_hidden_comment_disappears_and_needs_admin(client):
    cid = _post(client).json()["id"]
    assert client.post(f"/api/admin/studio/comments/{cid}", json={"status": "hidden"}).status_code in (401, 403)
    assert comments.set_status(cid, "hidden") is True
    assert client.get(f"/api/public/casebook/{DAY}/comments").json()["comments"] == []
    assert comments.set_status("nope", "hidden") is False

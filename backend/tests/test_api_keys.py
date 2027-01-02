"""A personal API key mints a short, read-only token for its owner's data and nothing else."""
import pytest
from fastapi.testclient import TestClient

from app import db
from app.main import app


@pytest.fixture
def client(real_db):
    return TestClient(app)


def _signup(client, name):
    r = client.post("/auth/signup", json={"username": name, "password": "a-long-test-pass-9"})
    assert r.status_code == 201, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_key_to_token_to_own_data_only(client):
    session = _signup(client, "keyowner")
    made = client.post("/api/me/api-keys", json={"name": "laptop"}, headers=session).json()
    key = made["api_key"]
    assert key.startswith("gbk_") and key not in str(db.list_users())  # only the hash is stored
    assert "hash" not in str(client.get("/api/me/api-keys", headers=session).json())

    tok = client.post("/auth/token", json={"api_key": key}).json()
    api = {"Authorization": f"Bearer {tok['access_token']}"}
    assert tok["expires_in"] == 900
    assert client.get("/api/me/custom-agents", headers=api).status_code == 200

    # read-only, own data only, never admin, never more keys
    assert client.put("/api/me/custom-agents", json={"agents": []}, headers=api).status_code == 403
    assert client.post("/api/me/api-keys", json={"name": "x"}, headers=api).status_code == 403
    assert client.delete(f"/api/me/api-keys/{made['id']}", headers=api).status_code == 403
    assert client.get("/api/admin/agents", headers=api).status_code in (401, 403)
    assert client.get("/api/reports/narratives/nope", headers=api).status_code in (401, 403, 404)

    # removing the key ends the token at once
    assert client.delete(f"/api/me/api-keys/{made['id']}", headers=session).status_code == 204
    assert client.get("/api/me/custom-agents", headers=api).status_code == 401
    assert client.post("/auth/token", json={"api_key": key}).status_code == 401


def test_wrong_key_and_limit(client):
    session = _signup(client, "keylimit")
    assert client.post("/auth/token", json={"api_key": "gbk_nope"}).status_code == 401
    for i in range(3):
        assert client.post("/api/me/api-keys", json={"name": str(i)}, headers=session).status_code == 201
    assert client.post("/api/me/api-keys", json={"name": "4"}, headers=session).status_code == 400


def test_signup_with_an_email_address_can_create_a_key(client):
    session = _signup(client, "new.person@example.com")
    made = client.post("/api/me/api-keys", json={"name": "k"}, headers=session)
    assert made.status_code == 201 and made.json()["api_key"].startswith("gbk_")

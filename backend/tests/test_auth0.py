"""Auth0 sign-in: off by default, RS256/issuer/audience enforced, linking only on a verified email."""
from __future__ import annotations

import json
import time

import httpx
import jwt
import pytest
import respx
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient

from app import auth, auth0, rate_limit
from app.main import app

DOMAIN, AUD = "tenant.example.auth0.com", "https://api.example"
KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)
client = TestClient(app)


@pytest.fixture(autouse=True)
def _fresh_rate_limit(monkeypatch):
    monkeypatch.setattr(rate_limit, "_login_limiter", rate_limit.SlidingWindowLimiter(1000))


@pytest.fixture
def on(monkeypatch, real_db):
    monkeypatch.setenv("AUTH0_DOMAIN", DOMAIN)
    monkeypatch.setenv("AUTH0_AUDIENCE", AUD)
    jwk = json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(KEY.public_key()))
    monkeypatch.setattr(jwt.PyJWKClient, "fetch_data", lambda self: {"keys": [{**jwk, "kid": "k1", "use": "sig"}]})
    auth0._jwks.cache_clear()
    return real_db


def _token(key=KEY, alg="RS256", **claims):
    body = {"sub": "auth0|1", "iss": f"https://{DOMAIN}/", "aud": AUD, "exp": int(time.time()) + 300, **claims}
    return jwt.encode({k: v for k, v in body.items() if v is not None}, key, algorithm=alg, headers={"kid": "k1"})


def _userinfo(sub="auth0|1", email="a@example.com", verified=True):
    return respx.get(f"https://{DOMAIN}/userinfo").mock(
        return_value=httpx.Response(200, json={"sub": sub, "email": email, "email_verified": verified})
    )


def _post(token):
    return client.post("/auth/auth0", headers={"Authorization": f"Bearer {token}"})


def test_off_when_unset(monkeypatch):
    monkeypatch.delenv("AUTH0_DOMAIN", raising=False)
    monkeypatch.delenv("AUTH0_AUDIENCE", raising=False)
    assert _post("x").status_code == 503


@pytest.mark.parametrize(
    "bad",
    [
        {"aud": "https://other"},
        {"iss": "https://evil.example/"},
        {"exp": int(time.time()) - 10},
        {"exp": None},
        {"key": rsa.generate_private_key(public_exponent=65537, key_size=2048)},
        {"key": "s" * 40, "alg": "HS256"},
    ],
)
@respx.mock(assert_all_called=False)
def test_bad_token_rejected(on, bad):
    _userinfo()
    assert _post(_token(**bad)).status_code == 401
    assert on.list_users() == []


@respx.mock
def test_userinfo_for_another_subject_rejected(on):
    _userinfo(sub="auth0|other")
    assert _post(_token()).status_code == 401


@respx.mock
def test_new_user_gets_an_app_session_and_is_reused(on):
    _userinfo()
    first = _post(_token())
    assert first.status_code == 200 and first.json()["role"] == "viewer"
    assert auth.decode_token(first.json()["access_token"]).sub == "a@example.com"
    assert _post(_token()).status_code == 200
    assert len(on.list_users()) == 1
    assert auth.authenticate("a@example.com", "anything-long-enough") is None


@respx.mock
def test_unverified_email_neither_links_nor_creates(on):
    auth.oauth_login("google", "g1", "a@example.com")
    _userinfo(verified="true")  # only the JSON boolean counts
    assert _post(_token()).status_code == 403
    assert len(on.list_users()) == 1
    assert "auth0_subject" not in on.list_users()[0]


@respx.mock
def test_verified_email_links_google_account(on):
    auth.oauth_login("google", "g1", "A@Example.com")
    _userinfo()
    token = _post(_token()).json()["access_token"]
    assert auth.decode_token(token).sub == "A@Example.com"
    assert [r["auth0_subject"] for r in on.list_users()] == ["auth0|1"]
    assert auth.oauth_login("google", "g1", "A@Example.com").sub == "A@Example.com"


@respx.mock
def test_squatted_usernames_do_not_capture_the_login(on):
    for name in ("a@example.com", "a@example.com+auth0"):
        auth.signup(name, "attacker-password-1")
    _userinfo()
    sub = auth.decode_token(_post(_token()).json()["access_token"]).sub
    assert sub == "a@example.com+auth02"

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

from app import auth, auth0, db, rate_limit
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
    auth.oauth_login("google", "g1", "a@example.com", True)
    _userinfo(verified="true")  # only the JSON boolean counts
    assert _post(_token()).status_code == 403
    assert len(on.list_users()) == 1
    assert "auth0_subject" not in on.list_users()[0]


@respx.mock
def test_verified_email_links_google_account(on):
    auth.oauth_login("google", "g1", "A@Example.com", True)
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


@respx.mock
def test_a_bound_subject_is_never_replaced(on):
    auth.oauth_login("google", "g1", "a@example.com", True)
    _userinfo()
    assert _post(_token()).status_code == 200
    _userinfo(sub="auth0|2")
    second = auth.decode_token(_post(_token(sub="auth0|2")).json()["access_token"]).sub
    assert second == "a@example.com+auth0"
    assert on.get_user_by_oauth("google", "g1")["auth0_subject"] == "auth0|1"


@respx.mock
def test_unverified_google_email_is_not_linked_until_google_verifies_it(on):
    auth.oauth_login("google", "g1", "a@example.com")
    _userinfo()
    assert auth.decode_token(_post(_token()).json()["access_token"]).sub == "a@example.com+auth0"
    auth.oauth_login("google", "g2", "b@example.com")
    auth.oauth_login("google", "g2", "b@example.com", True)  # the next Google sign-in records it
    assert on.get_user_by_oauth("google", "g2")["email_verified"] is True


def test_username_race_is_stopped_by_the_database(on, monkeypatch):
    auth.signup("a@example.com", "first-password-1")
    monkeypatch.setattr(on, "get_user_by_username", lambda name: None)  # both requests passed the check
    with pytest.raises(auth.SignupError):
        auth.signup("A@example.com", "second-password-1")
    assert auth.oauth_login("google", "g1", "a@example.com").sub == "a@example.com+google"
    assert len(on.list_users()) == 2


def test_existing_duplicate_usernames_do_not_break_startup(on):
    from sqlalchemy import insert

    with on.engine.begin() as conn:
        for i in ("1", "2"):
            conn.execute(insert(on.users_table).values(id=i, config=json.dumps({"id": i, "username_lower": "dup"})))
    on.init_schema()
    assert len(on.list_users()) == 2


@respx.mock
def test_revoked_signing_key_is_not_kept(on, monkeypatch):
    _userinfo()
    assert _post(_token()).status_code == 200
    other = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    jwk = json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(other.public_key()))
    monkeypatch.setattr(jwt.PyJWKClient, "fetch_data", lambda self: {"keys": [{**jwk, "kid": "k2", "use": "sig"}]})
    auth0._jwks(DOMAIN).jwk_set_cache.put(None)  # the 5-minute key-set cache expiring
    assert _post(_token()).status_code == 401


def test_one_identity_creates_one_account_even_under_a_second_username(real_db):
    base = {"password_hash": None, "role": "viewer", "oauth_provider": "auth0", "oauth_subject": "race|1"}
    db.create_user({**base, "username": "race@x.io", "username_lower": "race@x.io"})
    with pytest.raises(db.UsernameTaken):
        db.create_user({**base, "username": "race@x.io+auth0", "username_lower": "race@x.io+auth0"})
    assert db.get_user_by_username("race@x.io+auth0") is None


def test_only_the_first_subject_can_claim_an_account(real_db):
    assert db.claim_identity("auth0-link|row-1", "auth0|a") == "auth0|a"
    assert db.claim_identity("auth0-link|row-1", "auth0|b") == "auth0|a"
    assert db.claim_identity("auth0-link|row-1", "auth0|a") == "auth0|a"


def test_google_sign_in_withdraws_a_stale_verification(real_db):
    auth.oauth_login("google", "g-stale", "old@x.io", email_verified=True)
    auth.oauth_login("google", "g-stale", "new@x.io", email_verified=False)
    row = db.get_user_by_oauth("google", "g-stale")
    assert (row["email"], row["email_verified"]) == ("new@x.io", False)

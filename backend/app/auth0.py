"""Optional Auth0 sign-in (SPA with PKCE + an API audience). Off unless AUTH0_DOMAIN and AUTH0_AUDIENCE are set.

The browser gets an Auth0 access token and posts it to /auth/auth0 once; this module verifies it and
routers/auth.py then issues the app's own JWT, so every other route and role check is unchanged.
No client secret is used anywhere.
"""
from __future__ import annotations

import os
from functools import lru_cache
from typing import Optional, TypedDict

import httpx
import jwt

TIMEOUT_S = 10.0


class Auth0Profile(TypedDict):
    sub: str
    email: Optional[str]  # set only when Auth0 says the address is verified


def _domain() -> str:
    return os.environ.get("AUTH0_DOMAIN", "").strip().removeprefix("https://").strip("/")


def _audience() -> str:
    return os.environ.get("AUTH0_AUDIENCE", "").strip()


def is_configured() -> bool:
    return bool(_domain() and _audience())


@lru_cache(maxsize=1)
def _jwks(domain: str) -> jwt.PyJWKClient:
    # No per-key cache: it never expires, so a revoked key would stay trusted. The key set is cached 5 minutes.
    return jwt.PyJWKClient(f"https://{domain}/.well-known/jwks.json", cache_keys=False, timeout=TIMEOUT_S)


def verify(token: str) -> Optional[Auth0Profile]:
    """Blocking (network). Returns None for any token or provider failure."""
    domain = _domain()
    try:
        key = _jwks(domain).get_signing_key_from_jwt(token).key
        # algorithms is pinned: never taken from the token's own header.
        claims = jwt.decode(
            token,
            key,
            algorithms=["RS256"],
            audience=_audience(),
            issuer=f"https://{domain}/",
            options={"require": ["exp", "iss", "aud", "sub"]},
        )
        # API access tokens carry no email, so ask the tenant (needs the "openid email" scope).
        resp = httpx.get(f"https://{domain}/userinfo", headers={"Authorization": f"Bearer {token}"}, timeout=TIMEOUT_S)
        resp.raise_for_status()
        info = resp.json()
        if info.get("sub") != claims["sub"]:
            return None
    except (jwt.PyJWTError, httpx.HTTPError, ValueError, AttributeError):
        return None
    email = info.get("email") if info.get("email_verified") is True else None
    return {"sub": claims["sub"], "email": email.strip().lower() if isinstance(email, str) else None}

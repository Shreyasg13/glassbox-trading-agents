from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.concurrency import run_in_threadpool

from .. import auth as auth_module
from .. import auth0
from .. import db
from .. import api_keys
from ..models import ApiKeyExchange, ApiToken, LoginRequest, SignupRequest, Token
from ..rate_limit import login_lockout, rate_limit_login, rate_limit_signup
from ..auth import require_role

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=Token, dependencies=[Depends(require_role("public")), Depends(rate_limit_login)])
async def login(payload: LoginRequest):
    lockout_key = payload.username.strip().lower()
    # Per-account failed-attempt budget (on top of the per-IP one above) so
    # guesses spread across many IPs still get stopped. Checked BEFORE
    # authenticate() so a locked account doesn't spend bcrypt time either.
    login_lockout.raise_if_blocked(lockout_key)
    # bcrypt is ~250ms of CPU by design; off the event loop so a burst of
    # logins can't stall every other request on this worker.
    identity = await run_in_threadpool(auth_module.authenticate, payload.username, payload.password)
    if identity is None:
        login_lockout.record(lockout_key)
        # Log the attempted username for audit trails, never the password.
        db.log_audit("unknown", "auth.login_failed", "auth", None, {"username": payload.username[:100]})
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    login_lockout.reset(lockout_key)
    token = auth_module.create_access_token(identity)
    db.log_audit(identity.sub, "auth.login_success", "auth", None, {})
    return Token(access_token=token, role=identity.role)


@router.post("/token", response_model=ApiToken, dependencies=[Depends(require_role("public")), Depends(rate_limit_login)])
async def api_token(payload: ApiKeyExchange):
    """Exchange a personal API key for a 15-minute, read-only token."""
    found = await run_in_threadpool(api_keys.find, payload.api_key)
    if found is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key")
    row, key_id = found
    return ApiToken(access_token=auth_module.create_api_token(row["username"], key_id), expires_in=auth_module.API_TOKEN_EXPIRE_MINUTES * 60)


@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_role("public")), Depends(rate_limit_signup)])
async def signup(payload: SignupRequest):
    try:
        identity = await run_in_threadpool(auth_module.signup, payload.username, payload.password)
    except auth_module.SignupError as exc:
        db.log_audit("unknown", "auth.signup_failed", "auth", None, {"username": payload.username[:100], "reason": str(exc)})
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from None
    token = auth_module.create_access_token(identity)
    db.log_audit(identity.sub, "auth.signup_success", "auth", None, {"role": identity.role})
    return Token(access_token=token, role=identity.role)


@router.post("/auth0", response_model=Token, dependencies=[Depends(require_role("public")), Depends(rate_limit_login)])
async def auth0_exchange(token: str | None = Depends(auth_module.oauth2_scheme)):
    """Trades an Auth0 access token (Authorization header) for the app's own JWT."""
    if not auth0.is_configured():
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Auth0 sign-in isn't configured")
    profile = await run_in_threadpool(auth0.verify, token) if token else None
    if profile is None:
        db.log_audit("unknown", "auth.oauth_login_failed", "auth", None, {"provider": "auth0", "reason": "token"})
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    identity = await run_in_threadpool(auth_module.auth0_login, profile["sub"], profile["email"])
    if identity is None:
        db.log_audit("unknown", "auth.oauth_login_failed", "auth", None, {"provider": "auth0", "reason": "email_unverified"})
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Verify your email address, then sign in again")
    db.log_audit(identity.sub, "auth.oauth_login_success", "auth", None, {"provider": "auth0"})
    return Token(access_token=auth_module.create_access_token(identity), role=identity.role)

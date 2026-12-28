"""Personal API keys. A key is shown once and stored only as a hash on the user's row. It is exchanged for a
short-lived token that can only read the owner's own data (auth.get_current_user enforces that)."""
from __future__ import annotations

import hashlib
import hmac
import secrets
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from . import db

PREFIX = "gbk_"
MAX_KEYS = 3


def _digest(key: str) -> str:
    return hashlib.sha256(key.encode("utf-8")).hexdigest()  # the key is 256 random bits: no slow hash needed


def public(entry: Dict[str, Any]) -> Dict[str, Any]:
    return {k: entry[k] for k in ("id", "name", "created_at", "last4")}


def create(row: Dict[str, Any], name: str) -> Tuple[str, Dict[str, Any]]:
    """Returns (the key, its public entry). Raises ValueError at the limit."""
    keys = list(row.get("api_keys") or [])
    if len(keys) >= MAX_KEYS:
        raise ValueError(f"You can have at most {MAX_KEYS} keys. Remove one first.")
    key = PREFIX + secrets.token_urlsafe(32)
    entry = {"id": secrets.token_hex(8), "name": name, "created_at": datetime.now(timezone.utc).isoformat(), "last4": key[-4:], "hash": _digest(key)}
    db.update_user(row["id"], {"api_keys": keys + [entry]})
    return key, public(entry)


def find(key: str) -> Optional[Tuple[Dict[str, Any], str]]:
    """(user row, key id) for a valid key."""
    if not key.startswith(PREFIX):
        return None
    wanted = _digest(key)
    # shortcut: scans all users; add an indexed api_keys table if accounts reach the thousands
    for row in db.list_users():
        for entry in row.get("api_keys") or []:
            if hmac.compare_digest(entry.get("hash", ""), wanted):
                return row, entry["id"]
    return None


def still_exists(username: str, key_id: str) -> bool:
    row = db.get_user_by_username(username)
    return bool(row) and any(e.get("id") == key_id for e in row.get("api_keys") or [])


def listing(row: Dict[str, Any]) -> List[Dict[str, Any]]:
    return [public(e) for e in row.get("api_keys") or []]

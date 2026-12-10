"""Reader comments under each daily casebook post.

Anyone can read and post; posting is anonymous (the name is a label the reader types, not an identity). The abuse
controls are deliberately simple and local: capped lengths, control characters stripped, links rejected (the usual
spam payload), a hidden honeypot field the route checks, a per-IP rate limit (routers/public.py), and a per-day cap
per post. The owner can hide a comment (admin API); nothing is hard-deleted. Comments are plain text and are never fed
to the committee or any model.
"""
from __future__ import annotations

import re
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy import func, select

from . import db
from .migrated_tables import blog_comments_table as _T

NAME_MAX = 40
BODY_MAX = 1500
PER_POST_CAP = 300
_CTRL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_LINK = re.compile(r"(https?://|www\.|\b[a-z0-9-]+\.(com|net|org|io|xyz|ru|info|biz)\b)", re.I)


class CommentError(ValueError):
    pass


def _clean(s: str) -> str:
    return _CTRL.sub("", s or "").strip()


def add(day: str, name: str, body: str, now: Optional[datetime] = None) -> Dict[str, Any]:
    name, body = _clean(name)[:NAME_MAX] or "Anonymous", _clean(body)
    if len(body) < 2:
        raise CommentError("write a comment first")
    if len(body) > BODY_MAX:
        raise CommentError(f"comments are limited to {BODY_MAX} characters")
    if _LINK.search(body) or _LINK.search(name):
        raise CommentError("links are not allowed in comments")
    now = now or datetime.now(timezone.utc)
    with db.engine.begin() as conn:
        n = conn.execute(select(func.count()).select_from(_T).where(_T.c.day == day)).scalar() or 0
        if n >= PER_POST_CAP:
            raise CommentError("this post has reached its comment limit")
        row = dict(id=str(uuid.uuid4()), day=day, name=name, body=body, status="visible", created_at=now.isoformat(timespec="seconds"))
        conn.execute(_T.insert().values(**row))
    return _public(row)


def _public(r: Any) -> Dict[str, Any]:
    g = r.get if isinstance(r, dict) else (lambda k: getattr(r, k))
    return {"id": g("id"), "name": g("name"), "body": g("body"), "created_at": g("created_at")}


def list_for(day: str, limit: int = 200) -> List[Dict[str, Any]]:
    q = select(_T).where(_T.c.day == day, _T.c.status == "visible").order_by(_T.c.created_at.asc()).limit(limit)
    with db.engine.begin() as conn:
        return [_public(r) for r in conn.execute(q)]


def set_status(comment_id: str, status: str) -> bool:
    if status not in ("visible", "hidden"):
        raise CommentError("status must be visible or hidden")
    with db.engine.begin() as conn:
        return conn.execute(_T.update().where(_T.c.id == comment_id).values(status=status)).rowcount > 0

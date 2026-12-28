"""Live progress stream for a background job (agent test-run,
orchestration run, or report generation).

Frame envelope matches /ws/signals' {"type", "data"} convention -- see
the doc block at the bottom of models.py. The socket closes right after
the terminal `status` frame (job_events.JobBroadcaster.finish does this).
"""
from __future__ import annotations

import asyncio
import json

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends

from .. import db
from ..job_events import broadcaster
from ..auth import decode_token, require_role

router = APIRouter(tags=["ws"])


@router.websocket("/ws/jobs/{job_id}")
async def ws_job(websocket: WebSocket, job_id: str, role: str = Depends(require_role("public"))) -> None:
    await websocket.accept()
    job = db.get_job(job_id)
    if job is None:
        await websocket.send_text(
            json.dumps({"type": "status", "data": {"job_id": job_id, "status": "error", "error": "job not found"}})
        )
        await websocket.close()
        return

    # A user's job carries their own text and results: the first message must be that user's token
    # (browsers cannot set headers on a WebSocket, and a token in the URL would end up in logs).
    if job.get("owner"):
        try:
            token = await asyncio.wait_for(websocket.receive_text(), timeout=10)
            allowed = decode_token(token).sub == job["owner"]
        except WebSocketDisconnect:
            return
        except Exception:  # noqa: BLE001 -- timeout, malformed or expired token
            allowed = False
        if not allowed:
            await websocket.close(code=1008)
            return
        job = db.get_job(job_id) or job  # it may have finished while we waited

    # Job already finished before the client connected: send the final
    # status and close immediately rather than waiting for a broadcast
    # that will never come.
    if job.get("status") in ("done", "error"):
        await websocket.send_text(json.dumps({"type": "status", "data": job}))
        await websocket.close()
        return

    broadcaster.register(job_id, websocket)
    await websocket.send_text(json.dumps({"type": "status", "data": job}))
    try:
        while True:
            # No inbound messages are expected; reading just detects disconnects.
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        broadcaster.unregister(job_id, websocket)

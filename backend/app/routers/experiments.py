"""Admin: the experiment register and the shadow challenger."""
from __future__ import annotations

from typing import Any, Literal

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, Field

from .. import casebook, experiments
from ..auth import TokenPayload, require_admin
from ..rate_limit import rate_limit_admin_mutations

router = APIRouter(
    prefix="/api/admin/experiments",
    tags=["experiments"],
    dependencies=[Depends(require_admin), Depends(rate_limit_admin_mutations)],
)


class Registration(BaseModel):
    name: str = Field(min_length=3, max_length=80)
    hypothesis: str = Field(min_length=10, max_length=600)
    metric: str = Field(min_length=3, max_length=200)
    pass_rule: str = Field(min_length=10, max_length=400)


class StatusChange(BaseModel):
    status: Literal["running", "passed", "failed", "cut"]
    note: str = Field(min_length=3, max_length=400)


@router.get("")
def overview() -> dict[str, Any]:
    items = experiments.list_experiments()
    return {"trials": len(items), "experiments": items, "challengers": experiments.scorecard(casebook._book())}


@router.post("", status_code=201)
def register(body: Registration, user: TokenPayload = Depends(require_admin)) -> dict[str, Any]:
    return experiments.register(body.name, body.hypothesis, body.metric, body.pass_rule, user.sub)


@router.post("/{exp_id}/status")
async def status(exp_id: str, body: StatusChange, user: TokenPayload = Depends(require_admin)) -> dict[str, Any]:
    doc = await run_in_threadpool(experiments.set_status, exp_id, body.status, body.note, user.sub)
    if doc is None:
        raise HTTPException(404, "no such experiment")
    return doc


async def _shadow() -> None:
    try:
        await experiments.run_shadow()
    except ValueError as exc:
        experiments.log.warning("shadow challenger not run: %s", exc)


@router.post("/shadow-run", status_code=202)
def shadow_run(tasks: BackgroundTasks) -> dict[str, str]:
    tasks.add_task(_shadow)
    return {"status": "started"}

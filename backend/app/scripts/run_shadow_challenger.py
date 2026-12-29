"""Challenge the latest committee day with an outside model: python -m app.scripts.run_shadow_challenger

Needs SHADOW_PROVIDER and SHADOW_MODEL. Run after the committee and before the next open."""
from __future__ import annotations

import asyncio
import json
import sys

from .. import experiments


def main() -> int:
    try:
        print(json.dumps(asyncio.run(experiments.run_shadow()), indent=2))
    except ValueError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

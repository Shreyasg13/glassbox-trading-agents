"""Copy frontend/out to a dedicated site directory, retaining cached Next.js assets."""

import shutil
import sys
from pathlib import Path


def copy_site(out, site):
    if not (out / "index.html").is_file() or not (out / "_next").is_dir():
        sys.exit(f"Missing static build in {out}")
    if site == site.parent or site.is_relative_to(out) or out.is_relative_to(site):
        sys.exit("Choose a separate site directory")

    site.mkdir(parents=True, exist_ok=True)
    # this deletes files, so only an empty folder or an earlier GlassBox build is accepted
    if any(site.iterdir()) and not (site / "glassbox_mcp.py").is_file():
        sys.exit(f"Refusing: {site} is not an earlier GlassBox build (no glassbox_mcp.py)")
    for old in site.iterdir():
        if old.name in ("about", "_next"):
            continue
        if old.is_symlink() or not old.is_dir():
            old.unlink()
        else:
            shutil.rmtree(old)

    for new in out.iterdir():
        if new.name == "about":
            continue
        dest = site / new.name
        if new.is_dir():
            shutil.copytree(new, dest, dirs_exist_ok=True)
        else:
            shutil.copy2(new, dest)


if __name__ == "__main__":
    if len(sys.argv) != 2 or not sys.argv[1].strip():
        sys.exit("Usage: python copy-static.py SITE_DIR")
    copy_site((Path(__file__).resolve().parents[1] / "out").resolve(),
              Path(sys.argv[1]).resolve())

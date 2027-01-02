import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

scripts = Path(__file__).resolve().parent
with TemporaryDirectory(dir=scripts) as tmp:
    root = Path(tmp)
    script = root / "scripts" / "copy-static.py"
    script.parent.mkdir()
    shutil.copy2(scripts / script.name, script)
    out, site = root / "out", root / "test site"
    for folder in (out, site):
        (folder / "_next/static").mkdir(parents=True)
        (folder / "index.html").write_text(folder.name)
    (site / "_next/static/old.js").touch()
    (site / "glassbox_mcp.py").touch()
    (out / "glassbox_mcp.py").touch()
    (out / "_next/static/new.js").touch()
    (site / "about").mkdir()
    (site / "about/index.html").write_text("keep")
    (site / "stale").mkdir()
    (site / "stale/page.html").touch()
    (site / ".old").touch()

    subprocess.run([sys.executable, script, site.name], cwd=root, check=True)
    assert (site / "index.html").read_text() == "out"
    assert (site / "_next/static/old.js").is_file()
    assert (site / "_next/static/new.js").is_file()
    assert (site / "about/index.html").read_text() == "keep"
    assert not (site / "stale").exists() and not (site / ".old").exists()
    wrong = root / "wrong"
    wrong.mkdir()
    (wrong / "keep.txt").touch()
    assert subprocess.run([sys.executable, script, wrong.name], cwd=root).returncode != 0
    assert (wrong / "keep.txt").is_file()
print("Static copy check passed")

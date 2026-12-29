import pytest
from fastapi import HTTPException

from app.routers import studio


def test_lab_serves_the_file_named_by_the_env_and_404s_without_it(tmp_path, monkeypatch):
    monkeypatch.delenv("LAB_HTML_PATH", raising=False)
    with pytest.raises(HTTPException) as e:
        studio.lab()
    assert e.value.status_code == 404
    f = tmp_path / "lab.html"
    f.write_text("<p>ok</p>", encoding="utf-8")
    monkeypatch.setenv("LAB_HTML_PATH", str(f))
    assert studio.lab() == {"html": "<p>ok</p>"}

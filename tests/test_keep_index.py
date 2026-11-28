"""A refresh never deletes the exam-point index a note shows when the build makes none for it (scripts/anki_refresh.py)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from anki_refresh import keep_index  # noqa: E402

IDX = '<div class="kpidx"><p><b>考点</b>幂等</p></div>'
SRC = '<div class="sources">源 · a</div>'


def test_an_index_the_build_cannot_make_is_kept_before_the_sources_line():
    old = "<p>答</p>" + IDX + SRC
    assert keep_index(old, "<p>新答</p>" + SRC) == "<p>新答</p>" + IDX + SRC


def test_kept_at_the_end_when_there_is_no_sources_line():
    assert keep_index("<p>答</p>" + IDX, "<p>新答</p>") == "<p>新答</p>" + IDX


def test_a_built_index_wins_and_no_index_is_invented():
    built = "<p>新答</p>" + '<div class="kpidx"><p><b>考点</b>新</p></div>'
    assert keep_index("<p>答</p>" + IDX, built) == built
    assert keep_index("<p>答</p>", "<p>新答</p>") == "<p>新答</p>"

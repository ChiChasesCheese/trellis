"""Every message, in order, of `accept` (codebase proposals) and `accept_corpus` (book proposals), and what they write."""

import json
from datetime import date
from types import SimpleNamespace

from trellis.skeleton import load_skeleton
from trellis.triage import accept, accept_corpus

SKELETON = """
domain: demo
title: Demo
nodes:
  - id: alpha
    title: Alpha
    children:
      - {id: alpha.one, title: One}
      - {id: alpha.two, title: Two}
"""


def write(tmp_path, data) -> tuple:
    (tmp_path / "skeleton").mkdir(exist_ok=True)
    (tmp_path / "skeleton" / "demo.yaml").write_text(SKELETON, encoding="utf-8")
    path = tmp_path / "p.json"
    path.write_text(data if isinstance(data, str) else json.dumps(data), encoding="utf-8")
    return path, load_skeleton(tmp_path / "skeleton" / "demo.yaml")


def test_CO_6_accept_reports_every_kind_of_problem_in_order(tmp_path):
    ok = {"verdict": "reading", "lens": "demo", "nodes": ["alpha.one"], "title": "T", "body": "B", "path": "a.md"}
    items = [
        {"artefact": "a0", "verdict": "maybe"},
        {"artefact": "a1", "verdict": "skip"},
        {"artefact": "a2", "verdict": "gap", "proposed_leaf": "x"},
        {"artefact": "a3", **ok, "lens": "nope", "slug": "s3"},
        {"artefact": "a4", **ok, "nodes": [], "slug": "s4"},
        {"artefact": "a5", **ok, "nodes": ["alpha", "ghost"], "slug": "Bad Slug"},
        {"artefact": "a6", **ok, "slug": "taken"},
        {"artefact": "a7", **ok, "slug": "fine", "title": ""},
        {"artefact": "a8", **ok, "slug": "fine", "title": "T"},
        {"artefact": "a9", **ok, "verdict": "case", "artefact": None, "slug": "case-one"},
        {"artefact": "a10", **ok, "slug": "no-path", "path": ""},
        {"artefact": "a11", **ok, "nodes": ["ghost"], "slug": "ok-slug", "path": ""},
    ]
    path, sk = write(tmp_path, {"codebase": "cb", "ref": "abc", "items": items})
    written, errors, gaps = accept(path, tmp_path, {"demo": sk}, {"taken"})
    assert written == [] and [g["artefact"] for g in gaps] == ["a2"]
    assert errors == ERRORS_CODEBASE
    for text, message in [("{", "invalid JSON"), ('{"codebase": "cb"}', "proposal must name its codebase and ref")]:
        path, sk = write(tmp_path, text)
        assert message in accept(path, tmp_path, {"demo": sk}, set())[1][0]


def test_CO_6_accept_corpus_reports_every_kind_of_problem_in_order(tmp_path):
    corpus, outline = fake_corpus(tmp_path, free=True)
    ok = {"verdict": "reading", "nodes": ["alpha.one"], "title": "T", "body": "B"}
    items = [
        {"section": "s1", "verdict": "case"},
        {"section": "zz", "verdict": "reading"},
        {"section": "s1", "verdict": "skip"},
        {"section": "s2", "verdict": "gap", "proposed_leaf": "x"},
        {"section": "s1", **ok, "nodes": []},
        {"section": "s1", **ok, "nodes": ["alpha", "ghost"], "slug": "Bad Slug"},
        {"section": "s1", **ok, "slug": "taken"},
        {"section": "s1", **ok, "slug": "fine", "body": ""},
        {"section": "s1", **ok, "slug": "fine"},
    ]
    path, sk = write(tmp_path, {"corpus": "book", "items": items})
    written, errors, gaps = accept_corpus(path, tmp_path, corpus, outline, sk, {"taken"})
    assert written == [] and [g["section"] for g in gaps] == ["s2"]
    assert errors == ERRORS_CORPUS
    assert accept_corpus(write(tmp_path, {"corpus": "other"})[0], tmp_path, corpus, outline, sk, set())[1] == [
        f"{tmp_path / 'p.json'}: proposal is for 'other', not 'book'"]
    assert accept_corpus(write(tmp_path, "{")[0], tmp_path, corpus, outline, sk, set())[1][0].endswith("invalid JSON: Expecting property name enclosed in double quotes: line 1 column 2 (char 1)")


def fake_corpus(tmp_path, free: bool):
    text = tmp_path / "text"
    text.mkdir(exist_ok=True)
    (text / "s1.md").write_text("---\nx: 1\n---\nSection one text.\n", encoding="utf-8")
    corpus = SimpleNamespace(id="book", title="A Book", is_free=free, home="https://example.org/book",
                             text_dir=lambda root: text)
    sections = {"s1": SimpleNamespace(id="s1", title="One", locator="https://example.org/book/1"),
                "s2": SimpleNamespace(id="s2", title="Two", locator="local")}
    return corpus, SimpleNamespace(by_id=lambda: sections)


def test_CO_6_accept_corpus_writes_readings_and_clips_a_free_section(tmp_path):
    corpus, outline = fake_corpus(tmp_path, free=True)
    items = [{"section": "s1", "verdict": "reading", "nodes": ["alpha.one"], "slug": "b-one", "title": "One", "body": " Why. "},
             {"section": "s2", "verdict": "reading", "nodes": ["alpha.two"], "slug": "b-two", "title": "Two", "body": "Why two."}]
    path, sk = write(tmp_path, {"corpus": "book", "items": items})
    written, errors, _ = accept_corpus(path, tmp_path, corpus, outline, sk, set())
    assert errors == []
    folder = tmp_path / "vault" / "demo"
    assert [p.relative_to(folder).as_posix() for p in written] == ["readings/b-one.md", "clippings/b-one-clip.md", "readings/b-two.md"]
    assert [p.read_text(encoding="utf-8") for p in written] == [
        READING_ONE, CLIP_ONE.replace("DATE", date.today().isoformat()), READING_TWO]


ERRORS_CODEBASE = [
    "item[0] a0: verdict must be one of ('case', 'reading', 'skip', 'gap')",
    "item[3] a3: unknown lens 'nope'",
    "item[4] a4: needs at least one node",
    "item[5] a5: 'alpha' is not a leaf",
    "item[5] a5: demo has no node 'ghost'",
    "item[5] a5: invalid slug 'Bad Slug'",
    "item[6] a6: slug 'taken' already exists in the vault (note names must be unique — card links resolve by name)",
    "item[7] a7: needs a title and a body",
    "item[8] a8: slug 'fine' already exists in the vault (note names must be unique — card links resolve by name)",
    "item[9] None: a case must name the artefact it came from",
    "item[10] a10: a reading must name the artefact's path in the codebase, so its text can be clipped",
    "item[11] a11: demo has no node 'ghost'",
    "item[11] a11: a reading must name the artefact's path in the codebase, so its text can be clipped",
]
ERRORS_CORPUS = [
    "item[0] s1: verdict must be reading, gap or skip",
    "item[1] zz: unknown section",
    "item[4] s1: needs at least one node",
    "item[5] s1: 'alpha' is not a leaf",
    "item[5] s1: demo has no node 'ghost'",
    "item[5] s1: invalid slug 'Bad Slug'",
    "item[6] s1: slug 'taken' already exists in the vault (note names must be unique — card links resolve by name)",
    "item[7] s1: needs a title and a body",
    "item[8] s1: slug 'fine' already exists in the vault (note names must be unique — card links resolve by name)",
]
READING_ONE = "---\nnodes:\n- alpha.one\ntitle: One\ncorpus: book\nsection: s1\nurl: https://example.org/book/1\ntags:\n- canonical\n---\n\n# One\n\nWhy.\n"
CLIP_ONE = "---\ntitle: One\nsource: https://example.org/book/1\ncorpus: book\nsection: s1\nclipped: 'DATE'\n---\n\n# One\n\nSection one text.\n"
READING_TWO = "---\nnodes:\n- alpha.two\ntitle: Two\ncorpus: book\nsection: s2\nurl: https://example.org/book\ntags:\n- canonical\n---\n\n# Two\n\nWhy two.\n"

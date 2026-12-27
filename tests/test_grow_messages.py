"""`grow`: what it says, and with what exit, for each way a request can go wrong (the fixture is the one of test_grow)."""

import pytest

from test_grow import _card, root, run  # noqa: F401
from trellis.traces import traces_path


def fails(root, capsys, *argv) -> str:
    with pytest.raises(SystemExit) as exit_:
        run(root, *argv)
    assert exit_.value.code == 1
    return capsys.readouterr().err


def test_CO_6_grow_refuses_a_request_that_makes_no_sense(root, capsys):
    assert fails(root, capsys, "--domain", "ghost", "grow") == "error: no skeleton/ghost.yaml\n"
    assert fails(root, capsys, "grow", "--leaf", "mid.a") == "error: name the leaf as <domain>:<leaf id>, e.g. kafka:producer.acks\n"
    assert fails(root, capsys, "grow", "--import", "x.json") == "error: --import needs --leaf <domain>:<leaf id>\n"
    assert fails(root, capsys, "grow", "--leaf", "demo:base.two") == (
        "error: demo:base.two is not a leaf the loop wants written for — it is neither weak nor uncovered "
        "(use `scaffold` or `digest` to add cards anywhere)\n")


def test_CO_6_grow_will_not_import_over_broken_cards(root, capsys):
    (root / "vault" / "demo" / "cards" / "base" / "one-0.md").write_text("no front matter\n", encoding="utf-8")
    (root / "a.json").write_text("[]", encoding="utf-8")
    err = fails(root, capsys, "grow", "--import", str(root / "a.json"), "--leaf", "demo:mid.a")
    assert err.splitlines()[-1] == "error: fix existing card errors before growing"
    assert len(err.splitlines()) >= 2


def test_CO_6_grow_says_when_there_is_nothing_to_grow(root, capsys):
    traces_path(root, "demo").unlink()
    for node in ("mid.a", "mid.b"):
        _card(root, f"c-{node[-1]}", node, "Q?", "A.")
    assert run(root, "grow", "--next") == 0
    assert capsys.readouterr().out == "nothing to grow: every reviewed leaf is holding and every leaf has cards\n"


def test_CO_6_grow_listing_and_prompt_output(root, capsys):
    assert run(root, "grow") == 0
    out = capsys.readouterr().out.splitlines()
    assert out[0] == "1 weak leaf/leaves and 2 uncovered across 1 domain(s); showing 3:"
    assert out[-1] == "next: trellis grow --next -o prompt.md, answer it, then trellis grow --import answer.json --leaf <domain>:<leaf>"
    assert run(root, "grow", "--next", "-o", str(root / "p.md")) == 0
    assert capsys.readouterr().out == f"demo:base.one (weakness, ungrounded): wrote {root / 'p.md'}\n"
    assert run(root, "grow", "--next") == 0
    assert capsys.readouterr().out == (root / "p.md").read_text(encoding="utf-8") + "\n"


def test_CO_6_grow_lists_three_per_domain_unless_one_domain_is_named(tmp_path, capsys):
    import yaml
    leaves = [{"id": f"area.l{i}", "title": f"L{i}"} for i in range(5)]
    skeleton = {"domain": "demo", "title": "Demo", "lang": "en", "nodes": [{"id": "area", "title": "Area", "children": leaves}]}
    (tmp_path / "skeleton").mkdir()
    (tmp_path / "skeleton" / "demo.yaml").write_text(yaml.safe_dump(skeleton), encoding="utf-8")
    assert run(tmp_path, "grow") == 0
    assert "0 weak leaf/leaves and 5 uncovered across 1 domain(s); showing 3:" in capsys.readouterr().out
    assert run(tmp_path, "--domain", "demo", "grow") == 0
    assert "showing 5:" in capsys.readouterr().out

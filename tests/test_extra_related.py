"""Problems folded onto a card by configuration: a public file, and a local one of the same shape."""
import json

from trellis.render import examples


def files(tmp_path, monkeypatch, public, local):
    for name, content in (("EXTRA_RELATED", public), ("EXTRA_RELATED_LOCAL", local)):
        path = tmp_path / f"{name}.json"
        if content is not None:
            path.write_text(content if isinstance(content, str) else json.dumps(content), encoding="utf-8")
        monkeypatch.setattr(examples, name, path)


def test_both_files_are_shown_and_the_public_groups_come_first(tmp_path, monkeypatch):
    files(tmp_path, monkeypatch, {"a": [["More", [1]]]}, {"a": [["Asked", [2]]], "b": [["Asked", [3]]]})
    assert examples.load_extra_related() == {"a": [["More", [1]], ["Asked", [2]]], "b": [["Asked", [3]]]}


def test_a_missing_or_broken_file_does_not_hide_the_other(tmp_path, monkeypatch):
    files(tmp_path, monkeypatch, None, {"b": [["Asked", [3]]]})
    assert examples.load_extra_related() == {"b": [["Asked", [3]]]}
    files(tmp_path, monkeypatch, {"a": [["More", [1]]]}, "{ not json")
    assert examples.load_extra_related() == {"a": [["More", [1]]]}

import json

from trellis import english as en


def test_faults_finds_what_a_machine_can():
    src = {"q": "为什么 `acks=all` 时要等 3 个副本？", "a": "**原因：** 1,500 条，约 3 万字节。\n```\nx=1\n```\n<details><summary>更多</summary>好</details>"}
    good = {"q": "Why wait for three replicas with `acks=all`?",
            "a": "**Reason:** 1500 records, about 30,000 bytes.\n```\nx=1\n```\n<details><summary>More</summary>Fine</details>"}
    assert en.faults(src, good) == []
    bad = {"q": "Why wait with `ACKS=ALL`?", "a": "**原因：这里还是中文没有翻译**"}
    said = " ".join(en.faults(src, bad))
    for word in ("code lost", "Chinese characters", "code blocks", "tags differ", "numbers lost"):
        assert word in said
    assert en.faults({"t": "题"}, {}) == ["t: missing"]


def _files():
    nodes = [{"id": "b", "title": "首领", "summary": "写入"}, {"id": "b.x", "title": "ISR", "summary": ""}]
    cards = [{"id": i, "node": "b.x", "step": n, "q": q, "a": "答"} for n, (i, q) in enumerate([("c1", "为什么"), ("c2", "怎么")])]
    return {"index.json": json.dumps({"domains": [{"id": "d", "title": "卡夫卡"}, {"id": "e", "title": "别的"}]}),
            "d/d.json": json.dumps({"title": "卡夫卡", "nodes": nodes}), "d/d/cards.jsonl": "\n".join(map(json.dumps, cards)),
            "d/d/cards/where.json": json.dumps({"cards": {"c1": "b", "c2": "b"}}),
            "d/e.json": json.dumps({"title": "别的", "nodes": []}), "d/e/cards.jsonl": ""}


def test_overlay_writes_current_translations_only(tmp_path):
    files = _files()
    src = en.sources(files, "d")
    assert list(src) == ["#", "@b", "@b.x", "c1", "c2"]
    rows = {"#": {"t": "Kafka"}, "@b": {"t": "Leader", "s": "Writes"}, "c1": {"q": "Why", "a": "So"}, "c2": {"q": "How", "a": "Thus"}}
    rows = {k: {"id": k, "h": en.digest(src[k]), **v} for k, v in rows.items()}
    rows["c2"]["h"] = "older"                                  # its Chinese has changed since
    en.save(tmp_path, "d", rows)
    assert en.load(tmp_path, "d") == rows
    out = en.overlay(files, tmp_path)
    assert set(out) == {"en/index.json", "en/d.json", "en/d/b.jsonl"}
    assert json.loads(out["en/index.json"])["domains"] == {
        "d": {"title": "Kafka", "named": True, "cards": 1, "of": 2, "branches": ["b"]}}
    assert json.loads(out["en/d.json"]) == {"names": {"b": ["Leader", "Writes"]}, "labels": {"c1": "Why"}}
    assert json.loads(out["en/d/b.jsonl"]) == {"id": "c1", "label": "Why", "q": "Why", "a": "So"}


def test_no_translations_no_files(tmp_path):
    assert en.overlay(_files(), tmp_path) == {}

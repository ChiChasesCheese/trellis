import json

from trellis import translations as tr


def test_faults_finds_what_a_machine_can():
    src = {"q": "为什么 `acks=all` 时要等 3 个副本？", "a": "**原因：** 1,500 条，约 3 万字节。\n```\nx=1\n```\n<details><summary>更多</summary>好</details>"}
    good = {"q": "Why wait for three replicas with `acks=all`?",
            "a": "**Reason:** 1500 records, about 30,000 bytes.\n```\nx=1\n```\n<details><summary>More</summary>Fine</details>"}
    assert tr.faults(src, good, "en") == []
    bad = {"q": "Why wait with `ACKS=ALL`?", "a": "**原因：这里还是中文没有翻译**"}
    said = " ".join(tr.faults(src, bad, "en"))
    for word in ("code lost", "Chinese characters", "code blocks", "tags differ", "numbers lost"):
        assert word in said
    assert tr.faults({"t": "题"}, {}, "en") == ["t: missing"]
    assert tr.faults({"a": "依次 `2x、3x`"}, {"a": "In turn `2x, 3x`"}, "en") == []
    assert tr.faults({"a": "约 100–200 万，重试 30 次"}, {"a": "1 to 2 million, 30 retries"}, "en") == []
    assert tr.faults({"a": "拿 50 000 笔交易"}, {"a": "with 50,000 trades"}, "en") == []
    assert tr.faults({"a": "从 300 亿到 1050 亿（1050 ÷ 300）"}, {"a": "from $30 billion to $105 billion (105 ÷ 30)"}, "en") == []
    assert tr.faults({"a": "输出 `一万零三`"}, {"a": "Prints `一万零三`"}, "en") == []
    assert tr.faults({"a": "用 `T1、T2……` 递增"}, {"a": "Counts `T1, T2, ...` up"}, "en") == []
    path = "`week1/02-四层测试金字塔.md`"                              # a file's name is not a leftover
    assert tr.faults({"a": f"见 {path}"}, {"a": f"See {path}"}, "en") == []
    assert tr.faults({"a": "见 `别的/文件.md`"}, {"a": f"See {path}"}, "en") != []


def _files():
    nodes = [{"id": "b", "title": "首领", "summary": "写入"}, {"id": "b.x", "title": "ISR", "summary": ""}]
    cards = [{"id": i, "node": "b.x", "step": n, "q": q, "a": "答"} for n, (i, q) in enumerate([("c1", "为什么"), ("c2", "怎么")])]
    return {"index.json": json.dumps({"domains": [{"id": "d", "title": "卡夫卡"}, {"id": "e", "title": "别的"}]}),
            "d/d.json": json.dumps({"title": "卡夫卡", "nodes": nodes}), "d/d/cards.jsonl": "\n".join(map(json.dumps, cards)),
            "d/d/cards/where.json": json.dumps({"cards": {"c1": "b", "c2": "b"}}),
            "d/e.json": json.dumps({"title": "别的", "nodes": []}), "d/e/cards.jsonl": ""}


def test_overlay_writes_current_translations_only(tmp_path):
    files = _files()
    src = tr.sources(files, "d")
    assert list(src) == ["#", "@b", "@b.x", "c1", "c2"]
    rows = {"#": {"t": "Kafka"}, "@b": {"t": "Leader", "s": "Writes"}, "c1": {"q": "Why", "a": "So"}, "c2": {"q": "How", "a": "Thus"}}
    rows = {k: {"id": k, "h": tr.digest(src[k]), **v} for k, v in rows.items()}
    rows["c2"]["h"] = "older"                                  # its Chinese has changed since
    tr.save(tmp_path, "d", "en", rows)
    assert tr.load(tmp_path, "d", "en") == rows
    out = tr.overlay(files, tmp_path, "en")
    assert set(out) == {"en/index.json", "en/d.json", "en/d/b.jsonl"}
    assert json.loads(out["en/index.json"])["domains"] == {
        "d": {"title": "Kafka", "named": True, "cards": 1, "of": 2, "branches": ["b"]}}
    assert json.loads(out["en/d.json"]) == {"names": {"b": ["Leader", "Writes"]}, "labels": {"c1": "Why"}}
    assert json.loads(out["en/d/b.jsonl"]) == {"id": "c1", "label": "Why", "q": "Why", "a": "So"}


def test_no_translations_no_files(tmp_path):
    assert tr.overlay(_files(), tmp_path, "en") == {}


def test_code_and_drawings_are_marks_and_come_back_whole():
    src = ("看代码：\n\n```python\nx = 1  # 次数\ny = 2\n```\n\n```sh\nls\n```\n\n"
           '<svg viewBox="0 0 9 9"><text x="1">写入</text><rect/><text>ok</text><text>A &amp; 读取</text></svg>')
    shown = tr.masked(src)
    assert "1| ```python\n2> x = 1  # 次数\n3| y = 2" in shown and "⟦2⟧\n\n⟦3⟧\n1> 写入\n2> A &amp; 读取\n⟦/3⟧" in shown
    assert "ls" not in shown and "viewBox" not in shown
    done = "Look at the code:\n\n⟦1⟧\n2> x = 1  # count\n⟦/1⟧\n\n⟦2⟧\n\n⟦3⟧\n1> write\n2> A & read\n⟦/3⟧"
    text, bad = tr.unmasked(src, done)
    assert bad == [] and text == (src.replace("看代码：", "Look at the code:").replace("次数", "count")
                                  .replace("写入", "write").replace("读取", "read"))
    bare = "<svg><text>甲 < 乙</text><text>丙 > 0）</text></svg>"
    assert tr.masked(bare) == "⟦1⟧\n1> 甲 < 乙\n2> 丙 > 0）\n⟦/1⟧"
    assert tr.unmasked(bare, "⟦1⟧\n1> a < b\n2> c > 0\n⟦/1⟧") == ("<svg><text>a &lt; b</text><text>c &gt; 0</text></svg>", [])
    assert tr.unmasked(src, "all written out") == ("all written out", [])
    _, bad = tr.unmasked(src, "⟦1⟧\n⟦3⟧\n1> really much too long for so small a box\n2> r\n⟦/3⟧")
    said = " ".join(bad)
    assert "⟦1⟧ lines missing: [2]" in said and "too long" in said and "expected once each, found [1, 3]" in said


def test_a_language_made_from_another_stands_only_while_that_one_does(tmp_path):
    src = {"c": {"q": "为什么", "a": "看\n```\nx  # 次数\n```"}}
    en_row = {"id": "c", "h": tr.digest(src["c"]), "q": "Why", "a": "Look\n```\nx  # count\n```"}
    tr.save(tmp_path, "d", "en", {"c": en_row})
    shown = tr.masked(src["c"]["a"], en_row["a"])                     # English words, marked where the original has Chinese
    assert shown == "Look\n⟦1⟧\n1| ```\n2> x  # count\n3| ```\n⟦/1⟧"
    assert tr.unmasked(src["c"]["a"], "Mira\n⟦1⟧\n2> x  # cuenta\n⟦/1⟧") == ("Mira\n```\nx  # cuenta\n```", [])
    row = {"id": "c", "h": tr.digest(tr.words(en_row)), "from": "en", "q": "Por qué", "a": "Mira"}
    tr.save(tmp_path, "d", "es", {"c": row})
    assert tr.current(src, tmp_path, "d", "es") == {"c": row}
    changed = {"c": {**src["c"], "q": "为何"}}                         # the original moved on: both are out of date
    assert tr.current(changed, tmp_path, "d", "es") == {}
    tr.save(tmp_path, "d", "en", {"c": {**en_row, "from": "es"}})      # each from the other: neither stands
    assert tr.current(src, tmp_path, "d", "es") == {}


def test_chinese_marks_in_lines_without_chinese_words():
    en = "A，b\n```mermaid\n  C1[\"Pod、Service（svc）\"] --> N[\"zone-b：2\"]\n  x = 1    # （ok），y；\n  甲：乙\n```\n<svg><text x=\"1\">a、b</text></svg>"
    assert tr.narrow(en) == ("A，b\n```mermaid\n  C1[\"Pod, Service (svc)\"] --> N[\"zone-b: 2\"]\n  x = 1    # (ok), y;\n  甲：乙\n```\n"
                             "<svg><text x=\"1\">a, b</text></svg>")

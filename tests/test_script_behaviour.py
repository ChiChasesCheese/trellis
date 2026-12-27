"""CO-6 / T6: what the long entry points of scripts/ print and write, pinned on invented data before they were cut into steps.

Each test runs the script's `main` (or the function) against made-up inputs and compares the output with a recorded hash, so a
step that moves, a message that changes or an exit code that flips is noticed. The hashes were taken on the code before the cut.
"""
from __future__ import annotations

import hashlib
import json
import sys
from datetime import date, timedelta
from pathlib import Path
from types import SimpleNamespace

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT))


def digest(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]


# ---- plan_evidence.main ----------------------------------------------------------------------------------------------------------

class Node:
    def __init__(self, nid, children=()):
        self.id, self.children, self.title = nid, list(children), "T " + nid


class FakeTree:
    def __init__(self):
        ids = ["qb.sd.url-shortener", "qb.sd.url-shortener.leaf", "sd.problem-breakdowns.chat", "qb.sd.old.pre-x", "t.caching",
               "qb.sd.alias-target"]
        self.sk = SimpleNamespace(walk=lambda: [Node(i) for i in ids])
        self.node = {i: Node(i) for i in ids}

    def topic(self, nid):
        return nid.split(".leaf")[0]

    def title(self, nid):
        return self.node[nid].title


def report(company, month, level="", text=""):
    return {"company": company, "approxAskedOn": f"{month}-15", "level": level, "description": text}


BANK = [
    {"slug": "url-shortener", "title": "URL shortener", "defaultInterviewType": "SYSTEM_DESIGN", "detailsLink": "",
     "upvotes": [report("Meta", "2026-01", "SENIOR", "we talked about cache and redis"), report("TikTok", "2025-06"),
                 report("Meta", "2024-03", "", "sharding and kafka queue"), report("Zed", "2026-02")]},
    {"slug": "other-name", "title": "Chat", "defaultInterviewType": "OBJECT_ORIENTED_DESIGN", "detailsLink": "https://x/y/chat",
     "upvotes": [report("Google", "2026-03", "STAFF", "idempotency"), report("Meta", "2026-04")]},
    {"slug": "nobody", "title": "Nobody knows", "defaultInterviewType": "SYSTEM_DESIGN", "detailsLink": None,
     "upvotes": [report("Meta", "2026-05"), report("Google", "2026-05")]},
    {"slug": "alias-me", "title": "Alias", "defaultInterviewType": "SYSTEM_DESIGN", "detailsLink": "",
     "upvotes": [report("Google", "2026-06", "", "consistent hash")]},
    {"slug": "coding", "title": "Coding", "defaultInterviewType": "CODING", "detailsLink": "", "upvotes": [report("Meta", "2026-01")]},
]
EXTERNAL = [
    {"company": "Meta", "level": "Senior Engineer", "date": "2026-02", "confidence": "high", "topics": ["qb.sd.url-shortener"],
     "concepts": ["t.caching"], "question": "x"},
    {"company": "Amazon", "level": "intern", "date": "2025-09", "confidence": "low", "campus": True,
     "topics_union": ["qb.sd.url-shortener", "sd.problem-breakdowns.chat"], "question": "y", "primary": True},
    {"company": "Amazon", "date": "2026-01", "question": "System design: Design a pigeon mail", "confidence": "medium"},
    {"company": "Amazon", "date": "2026-01", "question": "Design hidden question"},
    {"company": "Amazon", "date": "2026-01", "question": "Design a duplicate", "primary": False},
    {"date": "2026-03", "question": "What?", "topics": ["qb.sd.alias-target"]},
]


class Today(date):
    @classmethod
    def today(cls):
        return date(2026, 12, 27)


def run_evidence(monkeypatch, tmp_path, capsys, external: bool, aliases: bool) -> dict:
    import plan_evidence as pe
    out = tmp_path / "evidence"
    out.mkdir()
    (tmp_path / "bank.json").write_text(json.dumps(BANK), encoding="utf-8")
    if external:
        (out / "external.jsonl").write_text("\n".join([json.dumps(e) for e in EXTERNAL] + ["{broken"]), encoding="utf-8")
    if aliases:
        (out / "aliases.json").write_text(json.dumps({"_note": "x", "alias-me": "qb.sd.alias-target", "zzz": "missing"}), encoding="utf-8")
    monkeypatch.setattr(pe, "BANK", tmp_path / "bank.json")
    monkeypatch.setattr(pe, "EXTERNAL", out / "external.jsonl")
    monkeypatch.setattr(pe, "OUT", out)
    monkeypatch.setattr(pe, "Tree", FakeTree)
    monkeypatch.setattr("planner.inputs.evidence.date", Today)
    monkeypatch.setattr(pe.config, "load", lambda: {"half_life_months": 12})
    assert pe.main() == 0
    return {"stdout": digest(capsys.readouterr().out), "json": digest((out / "bank.json").read_text(encoding="utf-8")),
            "md": digest((out / "EVIDENCE.md").read_text(encoding="utf-8"))}


@pytest.mark.skipif(sys.version_info < (3, 12), reason="sum() of floats is exact from Python 3.12; the recorded shares end in other digits before")
@pytest.mark.parametrize("external, aliases, expected", [
    (True, True, {"stdout": "2ba0452df1c7a88e", "json": "1c25655758dade10", "md": "971622f0282f6a92"}),
    (False, False, {"stdout": "09d975dbaa280341", "json": "37bfe2a4f64abf99", "md": "0bb2c70606a4a2dc"}),
])
def test_CO_6_plan_evidence_writes_the_same_bank_and_report(monkeypatch, tmp_path, capsys, external, aliases, expected):
    assert run_evidence(monkeypatch, tmp_path, capsys, external, aliases) == expected


# ---- check_card_format.main ------------------------------------------------------------------------------------------------------

def card_file(tmp_path, name, front, question, answer):
    path = tmp_path / f"{name}.md"
    path.write_text(f"---\n{front}\n---\n## Q\n{question}\n\n## A\n{answer}\n", encoding="utf-8")
    return path


class FakeCard:
    def __init__(self, path, cid, question, answer, kind="qa", tr=()):
        self.path, self.id, self.type, self.tr = path, cid, kind, dict.fromkeys(tr, "x")
        self._qa = (question, answer)

    def render(self, show):
        return self._qa


def run_card_format(monkeypatch, tmp_path, capsys, argv):
    import check_card_format as cc
    good = "id: good\nnode: n\ntype: qa"
    rows = [
        ("good", good, "什么是缓存", "把热数据放内存。"),
        ("badid", "id: other\nnode: n\ntype: qa\nmystery: 1", "问题甲", "答案甲有中文。"),
        ("nonode", "id: nonode\ntype: qa", "问题乙", "答案乙有中文。"),
        ("co", good.replace("good", "co"), "面经里的高频题 TikTok", "答案丙有中文。"),
        ("fold", good.replace("good", "fold"), "问题丁", "答案丁有中文。\n\n**出处：** 某本书第三章"),
        ("lean", good.replace("good", "lean"), "问题戊", "前面提到的那个做法。"),
        ("empty", good.replace("good", "empty"), "", ""),
        ("english", good.replace("good", "english"), "What is a cache", "Hot data in memory"),
        ("long", good.replace("good", "long"), "问题己", "字" * 701 + "\n```\n" + "码" * 900 + "\n```"),
        ("dup", good.replace("good", "dup"), "什么是缓存", "又一个答案。"),
    ]
    cards = []
    for name, front, q, a in rows:
        cards.append(FakeCard(card_file(tmp_path, name, front, q, a), name, q, a))
    broken = tmp_path / "broken.md"
    broken.write_text("no frontmatter here\n", encoding="utf-8")
    cards.append(FakeCard(broken, "broken", "q", "a"))
    zh_card = FakeCard(card_file(tmp_path, "zh1", "id: zh1\nnode: n\ntype: qa", "Q?", "A."), "zh1", "Q?", "A.", tr=("en",))
    published = {
        "alpha": SimpleNamespace(skeleton=SimpleNamespace(show="", lang="zh"), cards=cards),
        "beta": SimpleNamespace(skeleton=SimpleNamespace(show="", lang="en"), cards=[]),
        "gamma": SimpleNamespace(skeleton=SimpleNamespace(show="zh", lang="en"), cards=[zh_card]),
    }
    monkeypatch.setattr(cc, "load_config", lambda root: {})
    monkeypatch.setattr(cc, "tracked_files", lambda root: [])
    monkeypatch.setattr(cc, "company_words", lambda config, tracked: set())
    monkeypatch.setattr(cc, "Scope", lambda config, words: None)
    monkeypatch.setattr(cc, "load_published", lambda root, scope, tracked: (published, ["a note"]))
    monkeypatch.setattr(sys, "argv", ["check_card_format.py", *argv])
    code = cc.main()
    captured = capsys.readouterr()
    out, err = captured.out.replace(str(tmp_path), "TMP"), captured.err.replace(str(tmp_path), "TMP")
    return code, digest(out), digest(err), out


@pytest.mark.parametrize("argv, code, out, err", [
    ([], 1, "ba2a1f7cdc78545b", "e33273eacd5118be"),
    (["--list"], 1, "fa58043f28c3d471", "e33273eacd5118be"),
    (["--json"], 1, "ce502d26a5b57684", "e33273eacd5118be"),
    (["beta"], 1, "b5599769e242161e", "e33273eacd5118be"),
])
def test_CO_6_check_card_format_reports_the_same_counts(monkeypatch, tmp_path, capsys, argv, code, out, err):
    got = run_card_format(monkeypatch, tmp_path, capsys, argv)
    assert got[:3] == (code, out, err)


# ---- lc_dashboard.collect_anki ---------------------------------------------------------------------------------------------------

NOW = 1798372800  # 2026-12-27 12:00 UTC
DAY = 86400


def write_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")


def collect_with_invented_anki(monkeypatch, tmp_path):
    import datetime as dt
    import time as real_time
    import lc_dashboard as ld

    monkeypatch.setenv("TZ", "UTC")
    real_time.tzset()
    items = tmp_path / "problems"
    items.mkdir()
    for slug, head in {"a": "**LC 1 Two Sum**｜Easy", "b": "**LC 2 Add Two**｜Medium", "c": "**Plain title**｜Hard", "d": "**LC 4 Median**｜Hard",
                       "e": "**LC 5 Unused**｜Easy"}.items():
        (items / f"{slug}.md").write_text(f"{head}\n\n**考点。** 用 `哈希表` 找 *补数*\n", encoding="utf-8")
    write_json(tmp_path / "groups.json", {"branches": {"g1": "分组一（备注）", "g2": "分组二"}, "slugs": {"a": "g1", "b": "g1", "c": "g2", "e": "g2"}})
    write_json(tmp_path / "research/leetcode-tops/selection.json", [{"slug": "a", "rank": 3}, {"slug": "d", "rank": 40}, {"slug": "f", "rank": 1}, {"slug": "c", "rank": 5}])
    write_json(tmp_path / "research/companies/tiktok/index.json", {"a": {"band": "p1"}, "d": {"band": "p3"}, "e": {"band": "x"}})
    write_json(tmp_path / "research/companies/tiktok/catalog/other_lists.json",
               {"Blind 75": [1, 2], "NeetCode 150": [4], "LeetCode Hot 100": [1], "Top Interview 150": []})
    write_json(tmp_path / "research/classic-lists/index.json", {"1": {"lists": ["LeetCode 75"]}, "2": {"lists": []}})
    write_json(tmp_path / "sources/local/leetcode-daily/state.json",
               {"seen": {"d": {"solved": "2026-12-25", "difficulty": "Hard"}, "b": {"solved": "2026-12-26", "difficulty": "Medium"},
                         "e": {"solved": "2026-12-24", "difficulty": "Hard"}}})
    subject = dict(ld.SUBJECT, items=items, groups=tmp_path / "groups.json")
    cards = [  # cardId, note, reps, deck, interval
        (1, 11, 9, "算法知识树（灵神题单）::树", 30), (2, 12, 3, "2 今日算法", 4), (3, 13, 0, "算法知识树（灵神题单）::树", 0),
        (4, 14, 2, "7 Sprint 力扣::01", 8), (5, 15, 1, "Elsewhere", 2), (6, 16, 0, "7 Sprint 力扣::01", 0), (7, 17, 5, "算法知识树（灵神题单）::树", 12),
    ]
    info = [{"cardId": i, "note": n, "reps": r, "deckName": d, "interval": iv} for i, n, r, d, iv in cards]
    tags = {11: ["id::lct-a"], 12: ["trellis::x", "misc::b"], 13: ["id::lct-c"], 14: ["lc::d"], 15: ["whatever"], 16: ["a::e"], 17: ["id::lct-a"]}

    def review(days_ago, ease):
        return {"id": int((NOW - days_ago * DAY) * 1000), "ease": ease}

    logs = {"1": [review(80, 3), review(40, 1), review(20, 3), review(3, 1), review(2, 1), review(0.5, 3)],
            "2": [review(100, 3), review(60, 3), review(10, 2)],
            "4": [review(5, 1), review(1, 1)],
            "5": [review(0.2, 3)],
            "7": [review(0.4, 1), review(0.3, 1), review(0.2, 3), review(0.1, 1), review(0.05, 3), review(0.01, 3)]}
    stats = {"1": {"name": "算法知识树（灵神题单）", "new_count": 5, "learn_count": 1, "review_count": 9},
             "2": {"name": "2 今日算法", "new_count": 2, "learn_count": 0, "review_count": 3},
             "3": {"name": "7 Sprint 力扣", "new_count": 7, "learn_count": 2, "review_count": 1},
             "4": {"name": "Elsewhere", "new_count": 100, "learn_count": 0, "review_count": 0}}
    calls = []

    def fake_anki(action, **kw):
        calls.append(action)
        return {"findCards": [c[0] for c in cards], "getReviewsOfCards": {k: v for k, v in logs.items() if k in kw.get("cards", [])},
                "getDeckStats": stats}[action]

    class Now(dt.datetime):
        @classmethod
        def now(cls, tz=None):
            return cls.fromtimestamp(NOW)

    monkeypatch.setattr(ld, "ROOT", tmp_path)
    monkeypatch.setattr(ld, "SUBJECT", subject)
    monkeypatch.setattr(ld, "anki", fake_anki)
    monkeypatch.setattr(ld, "cards_info", lambda ids: info)
    monkeypatch.setattr(ld, "notes_info", lambda ids: [{"noteId": n, "tags": t} for n, t in tags.items()])
    monkeypatch.setattr(ld, "time", SimpleNamespace(time=lambda: NOW))
    monkeypatch.setattr(ld, "datetime", Now)
    result = ld.collect_anki()
    return result, calls


def test_CO_6_collect_anki_gives_the_same_dashboard_data(monkeypatch, tmp_path):
    result, calls = collect_with_invented_anki(monkeypatch, tmp_path)
    assert calls == ["findCards", "getReviewsOfCards", "getDeckStats"]
    assert {r["s"] for r in result["rows"]} == {"a", "b", "c", "d", "e"}
    assert digest(json.dumps(result, ensure_ascii=False)) == "196ea984ae074d88"


# ---- check_lld_problems.check ----------------------------------------------------------------------------------------------------

def lld_project(tmp_path):
    article = tmp_path / "solution-demo.md"
    article.write_text("## 题目与澄清\n短。\n\n## 关键设计决策\n### 一\n### 二\n\n## 来源与延伸\nhttps://a.example\n```java\nint x;\n```\n",
                       encoding="utf-8")
    drill = tmp_path / "design-demo.md"
    drill.write_text("第 1 关 第 2 关\n评分点 [[c1]] [[c2]] [[nope]]\n", encoding="utf-8")

    def card(cid, node, question="问题", tr=None, step=1, answer=""):
        return SimpleNamespace(id=cid, node=node, adopted=False, question=question, text=question, tr=tr, step=step, answer=answer)

    def reading(name, url="", tags=(), authored=False, nodes=("p.demo",)):
        return SimpleNamespace(path=tmp_path / name, url=url, tags=list(tags), authored=authored, nodes=list(nodes))

    return SimpleNamespace(
        cards=[card("c1", "p.demo"), card("c2", "p.demo", question="english", tr={"en": "x"}, step=None, answer="```java\n"), card("z", "p.other")],
        drills=[SimpleNamespace(path=drill, nodes=["p.demo"])],
        readings=[reading("solution-demo.md", authored=True), reading("r1.md", url="https://www.educative.io/x"),
                  reading("r2.md", url="https://github.com/tssovi/grokking-the-object-oriented-design-interview/x")]), article


@pytest.mark.parametrize("company, expected", [(False, "b48a73c0b7818401"), (True, "341c7c6ccea754ab")])
def test_CO_6_check_lld_problems_lists_the_same_problems(monkeypatch, tmp_path, company, expected):
    import check_lld_problems as cl
    project, _ = lld_project(tmp_path)
    monkeypatch.setattr(cl, "check_code", lambda slug: ["code problem"])
    monkeypatch.setattr(cl, "render", lambda slug, text: text + "stale")
    problems = [p.replace(str(tmp_path), "TMP") for p in cl.check(project, "p.demo", company=company)]
    assert digest("\n".join(problems)) == expected


# ---- deck_audit.main -------------------------------------------------------------------------------------------------------------

def audit_collection(path: Path) -> None:
    import sqlite3
    db = sqlite3.connect(path)
    db.executescript("""
        create table notetypes (id integer, name text); create table fields (ntid integer, name text, ord integer);
        create table decks (id integer, name text); create table revlog (cid integer, type integer, ease integer);
        create table cards (id integer, nid integer, did integer, odid integer, type integer, queue integer, ivl integer, lapses integer);
        create table notes (id integer, mid integer, tags text, flds text);
    """)
    db.executemany("insert into notetypes values (?, ?)", [(1, "Basic"), (2, "Cloze"), (3, "Quick")])
    db.executemany("insert into fields values (?, ?, ?)", [(m, n, i) for m in (1, 2, 3) for i, n in enumerate(["Question", "Answer", "Crumb"])])
    db.executemany("insert into decks values (?, ?)", [(10, "sys\x1f树"), (11, "📦 其他\x1fmisc"), (12, "Plain")])
    db.executemany("insert into revlog values (?, ?, ?)", [(100, 1, 3), (101, 1, 1), (102, 1, 4), (103, 0, 3)])
    cards = [(100, 1, 10, 0, 2, 2, 30, 1), (101, 1, 10, 0, 2, 2, 40, 0), (102, 2, 11, 0, 2, 2, 25, 2), (103, 3, 11, 0, 0, 0, 0, 0),
             (104, 4, 12, 10, 1, -1, 5, 0), (105, 5, 10, 0, 2, 2, 22, 0), (106, 6, 10, 0, 0, 0, 0, 0), (107, 7, 10, 0, 0, 0, 0, 0),
             (108, 8, 12, 0, 0, 0, 0, 0)]
    db.executemany("insert into cards values (?,?,?,?,?,?,?,?)", cards)
    long_answer = "很长的答案内容。" * 300
    near = "一致性哈希把节点和键映射到同一个环上，节点增减时只迁移相邻区间的键，所以比取模分片搬动的数据少得多。"
    notes = [
        (1, 1, "sys::a", ["怎么实现一个分布式限流器", "<b>令牌桶</b>补充速率固定<br>请求先取令牌<pre>code()</pre>", "系统 › 限流"]),
        (2, 2, "sys::b", ["Cloze 题目 {{c1::缓存}} 是什么意思呢", "", "系统 › 缓存策略"]),
        (3, 3, "other", ["短题目 quick", "好", "系统 › 缓存策略（旧）"]),
        (4, 1, "zzz", ["一个英文答案的问题怎么回答", "This answer is written entirely in English so it is flagged " * 3, ""]),
        (5, 1, "sys::c", ["本题如何用一致性哈希做分片迁移", near, "系统 › 哈希"]),
        (6, 1, "sys::d", ["如何用一致性哈希做分片迁移节点增减", near + "。", "系统 › 哈希"]),
        (7, 1, "sys::e", ["怎么实现一个分布式限流器", "完全不同的另一个回答，这里有足够多的文字用来区分。" * 2, "系统 › 限流"]),
        (8, 1, "none", ["很长很长的答案会被标记", long_answer, "杂 › 缓存"]),
    ]
    db.executemany("insert into notes values (?, ?, ?, ?)", [(i, m, t, "\x1f".join(f)) for i, m, t, f in notes])
    db.commit()
    db.close()


def test_CO_6_deck_audit_writes_the_same_files(monkeypatch, tmp_path, capsys):
    import deck_audit as da
    audit_collection(tmp_path / "collection.anki2")
    (tmp_path / "skeleton").mkdir()
    for name in ("sys", "other"):
        (tmp_path / "skeleton" / f"{name}.yaml").write_text("x: 1\n", encoding="utf-8")
    monkeypatch.setattr(da, "ROOT", tmp_path)
    monkeypatch.setattr(da, "OUT", tmp_path / "audit")
    monkeypatch.setattr(da, "COLLECTION", tmp_path / "collection.anki2")
    monkeypatch.setattr(da, "invoke", lambda action: None)
    monkeypatch.setattr(sys, "argv", ["deck_audit.py", "--sample", "2"])
    assert da.main() == 0
    files = {p.relative_to(tmp_path / "audit").as_posix(): digest(p.read_text(encoding="utf-8")) for p in sorted((tmp_path / "audit").rglob("*")) if p.is_file()}
    assert {"summary.md", "flags.tsv", "dups.tsv", "notes.jsonl", "leaves.tsv", "overlap.tsv"} <= set(files)
    assert digest(capsys.readouterr().out) == "939fce5ee6ecd131"
    assert digest(json.dumps(files, sort_keys=True)) == "85e69ecf569c7664"


# ---- study_map.main --------------------------------------------------------------------------------------------------------------

class MapNode:
    def __init__(self, nid, title):
        self.id, self.title = nid, title


def map_fixture(tmp_path):
    nodes = [MapNode("sd", "系统设计"), MapNode("sd.cache", "缓存"), MapNode("sd.cache.l1", "一级"), MapNode("qb.url", "短链"), MapNode("empty", "空")]
    tree = SimpleNamespace(sk=SimpleNamespace(walk=lambda: nodes, roots=[nodes[3], nodes[0], nodes[4]]), node={n.id: n for n in nodes},
                           title=lambda i: {n.id: n.title for n in nodes}.get(i, i), top=lambda t: t.split(".")[0],
                           is_question=lambda t: t.startswith("qb"))

    def card(cid, topic, leaf, order, level=1, length=10):
        return SimpleNamespace(id=cid, topic=topic, leaf=leaf, order=order, level=level, length=length)

    cards = [card("c2", "sd.cache", "sd.cache.l1", 2), card("c1", "sd.cache", "sd.cache", 1), card("c3", "qb.url", "qb.url", 1),
             card("c4", "qb.url", "qb.url", 2), card("c5", "empty", "empty", 1)]
    pts = SimpleNamespace(
        meta={"k.ttl": {"title": "过期", "summary": "s", "core": True, "kind": "concept", "topic": "sd.cache"},
              "k.evict": {"title": "淘汰", "topic": "sd.cache"}, "k.skip": {"title": "不教", "topic": "sd.cache"},
              "dlv.rubric": {"title": "评分", "topic": "sd.cache"}},
        card={"c1": ["k.ttl", "k.skip"], "c2": ["k.evict", "k.ttl"], "c3": ["k.ttl"]},
        needs={"qb.url": [{"kp": "k.ttl", "role": "必讲", "why": "为什么"}, {"kp": "k.evict", "role": "加分"}, {"kp": "k.skip", "role": "追问"}]},
        own={"qb.url": [{"id": "o1", "role": "r", "title": "t"}]})
    model = SimpleNamespace(weight={"k.ttl": 3.0, "k.evict": 1.0}, mastery=lambda m: {"k.ttl": 0.5, "k.evict": 0.25},
                            coverage=lambda m: 0.4)
    ex = SimpleNamespace(points=pts, model=model, teach={"k.ttl", "k.evict", "dlv.rubric"}, q_freq={"qb.url": 0.5})
    inputs = SimpleNamespace(tree=tree, cards=cards, titles={"c1": "一", "c2": "二"}, card_ids={c.id for c in cards}, exam=ex)
    base = "https://map.example/"
    fields = {"c1": ["问 <a href=\"https://map.example/#c/c2\">二</a> <a href=\"https://map.example/#c/zz\">外</a>", "答"],
              "c2": ["{{c1::挖空::提示}} 与 {{c2::另一个}}"], "c3": ["题", "答三 <a href=\"https://map.example/#t/sd.cache\">缓存</a>"], "c4": ["题四", "答四"]}
    traces = {"c1": SimpleNamespace(reps=3), "c3": SimpleNamespace(reps=0)}
    return inputs, base, fields, traces


@pytest.mark.parametrize("dag", [False, True])
def test_CO_6_study_map_writes_the_same_site(monkeypatch, tmp_path, capsys, dag):
    import study_map as sm
    inputs, base, fields, traces = map_fixture(tmp_path)
    out = tmp_path / "map"
    dag_file = tmp_path / "dag.json"
    if dag:
        dag_file.write_text(json.dumps({"edges": {"k.evict": ["k.ttl", "k.gone"]}}), encoding="utf-8")
    (tmp_path / "scripts").mkdir()
    (tmp_path / "scripts/study_map.html").write_text("<style>/*CARD_CSS*/</style><script>const D=/*DATA*/null</script>", encoding="utf-8")
    monkeypatch.setattr(sm, "ROOT", tmp_path)
    monkeypatch.setattr(sm, "OUT", out)
    monkeypatch.setattr(sm, "CSS", ".card{}")
    monkeypatch.setattr(sm, "call", lambda action: None)
    monkeypatch.setattr(sm.built, "fields_of_ident", lambda: fields)
    monkeypatch.setattr(sm.config, "DAG", dag_file)
    monkeypatch.setattr(sm.config, "load", lambda: {"map_url": base})
    monkeypatch.setattr(sm.system_design, "build", lambda cfg: inputs)
    monkeypatch.setattr(sm.sprint_decks, "names", lambda cfg: [])
    monkeypatch.setattr(sm.collection, "read", lambda ids, decks: (traces, None, None))
    monkeypatch.setattr(sm.time, "strftime", lambda fmt: "2026-12-27 12:00")
    monkeypatch.setattr(sm, "card_mastery", lambda trace, now: 0.5 if trace else 0.0)
    assert sm.main() == 0
    files = {p.relative_to(out).as_posix(): digest(p.read_text(encoding="utf-8")) for p in sorted(out.rglob("*")) if p.is_file()}
    assert sorted(files) == ["data/empty.json", "data/qb.url.json", "data/sd.cache.json", "index.html"]
    size_line = capsys.readouterr().out
    assert digest(size_line.rsplit(",", 1)[0] + json.dumps(files, sort_keys=True)) == {False: "375583436365c193", True: "72a3af741a5a37ac"}[dag]


# ---- the thresholds of the split scripts: values on both sides of each boundary --------------------------------------------------
# Not pinned, on purpose: pure display caps (the top 15 of 必读, the top 3 worst groups, 6 and 5 and 10 names in the feedback lists,
# 60 flagged notes in a review pack, 12 rows of a table in study_map) and the near-duplicate search's bucket sizes (40 ids, 6 hashes),
# which only keep the search fast.

def test_CO_6_lc_dashboard_streak_counts_back_from_today_or_yesterday():
    import lc_dashboard as ld
    day = lambda n: f"2026-12-{n:02d}"  # noqa: E731
    by_day = {day(26): [3, 0, 0], day(25): [1, 0, 0], day(24): [0, 0, 0], day(23): [5, 0, 0]}  # day 24: no review, the streak ends there
    assert ld.streak_days(by_day, date(2026, 12, 27)) == 2  # nothing yet today: it still counts from yesterday
    assert ld.streak_days({**by_day, day(27): [1, 0, 0]}, date(2026, 12, 27)) == 3  # a review today adds today
    assert ld.streak_days({day(25): [2, 0, 0]}, date(2026, 12, 27)) == 0  # two days without one: over


def must_row(slug, last, iv=9, again=0, again14=0, reviews=3, rank=None):
    return {"s": slug, "rv": reviews, "last": last, "iv": iv, "ag": again, "ag14": again14, "r": rank}


def test_CO_6_lc_dashboard_must_read_thresholds(monkeypatch, tmp_path):
    import lc_dashboard as ld
    today = date(2026, 12, 27)
    ago = lambda days: (today - timedelta(days=days)).isoformat()  # noqa: E731
    seen = {"hard-new": {"solved": ago(7), "difficulty": "Hard"}, "hard-old": {"solved": ago(8), "difficulty": "Hard"},
            "easy-new": {"solved": ago(1), "difficulty": "Easy"}, "medium-new": {"solved": ago(2), "difficulty": "Medium"},
            "medium-done": {"solved": ago(2), "difficulty": "Medium"}}
    write_json(tmp_path / "sources/local/leetcode-daily/state.json", {"seen": seen})
    monkeypatch.setattr(ld, "ROOT", tmp_path)
    rows = [
        # recall = 1 / (1 + days / (9 * interval)): with an interval of 9 days, 14 days gives 0.853, 15 days gives 0.844 (< 0.85)
        must_row("recall-ok", ago(14)), must_row("recall-low", ago(15)),
        # forgot 2 of 6 (3/8 = 0.375, over 0.34): reported; 2 of 7 (3/9 = 0.333): not; once: never, whatever the rate
        must_row("forgot-rate", ago(1), again=2, reviews=6), must_row("forgot-less", ago(1), again=2, reviews=7),
        must_row("forgot-once", ago(1), again=1, reviews=1),
        # weight 1 + 0.5 (a band that starts with p) = 1.5 is 高频; 1 + 0.3 (rank 150 or better) = 1.3 is not
        must_row("band", ago(15)), must_row("rank", ago(15), rank=150), must_row("rank-late", ago(15), rank=151),
        must_row("recent", ago(1), again14=1),
        {"s": "hard-new", "rv": 0}, {"s": "hard-old", "rv": 0}, {"s": "easy-new", "rv": 0}, {"s": "medium-new", "rv": 0},
        {"s": "medium-done", "rv": 2, "last": ago(1), "iv": 9, "ag": 0, "ag14": 0, "r": None},
    ]
    row = {r["s"]: r for r in rows}
    got = {m["s"]: m for m in ld.must_read(rows, row, {"band": {"band": "p1"}}, today)}
    must = {s: m["why"] for s, m in got.items()}
    assert must["recall-low"] == ["15 天没看，估计还记得 84%"] and "recall-ok" not in must
    assert must["forgot-rate"] == ["总共忘了 2/6 次"] and "forgot-less" not in must and "forgot-once" not in must
    assert must["band"] == ["15 天没看，估计还记得 84%", "高频"]
    assert "高频" not in " ".join(must["rank"]) and "高频" not in " ".join(must["rank-late"])
    assert got["rank"]["score"] > got["rank-late"]["score"]  # rank 150 weighs 1.3, rank 151 weighs 1
    assert must["recent"] == ["14 天内忘了 1 次"]
    # solved on LeetCode within 7 days (the 7th still counts), Medium or Hard, not reviewed yet; the newest first
    assert [s for s in must if s.endswith("-new")] == ["medium-new", "hard-new"] and "hard-old" not in must


def test_CO_6_lc_dashboard_feedback_needs_five_answers_a_group_and_two_misses_to_repeat():
    import lc_dashboard as ld
    rows = [{"s": "a", "ag7": 0, "ag14": 1, "ag": 1, "m": 0, "rv": 1, "r": None}, {"s": "b", "ag7": 1, "ag14": 2, "ag": 2, "m": 0, "rv": 2, "r": None}]
    # this week (week 0): group g5 had 5 answers, 2 wrong: counted; g4 had 4, all wrong: too few to say; last week's answers do not count
    gweek = {("g5", 0): (5, 2), ("g4", 0): (4, 4), ("g5", 1): (50, 50)}
    got = ld.feedback_of(rows, gweek, {"g5": "Five"})
    assert got["worst"] == [{"g": "Five", "rate": 0.4, "n": 5}]
    assert got["repeat"] == ["b"] and got["fails7"] == ["b"]  # two misses in 14 days repeat; one does not; only a miss this week is a fail


def audit_note(answer_length=40, code=0, cjk=1.0, model="Basic", answer="x", question="问题"):
    return {"a": answer, "q": question, "a_len": answer_length, "code": code, "cjk": cjk, "model": model}


def test_CO_6_deck_audit_flags_on_both_sides_of_each_boundary():
    import deck_audit as da
    assert da.flags(audit_note(answer_length=29)) == ["short"] and da.flags(audit_note(answer_length=30)) == []
    assert da.flags(audit_note(answer_length=20, code=10)) == []  # code counts towards the length
    assert da.flags(audit_note(answer_length=29, model="Cloze")) == [] and da.flags(audit_note(answer_length=29, model="Quick")) == []
    assert da.flags(audit_note(answer_length=1500)) == [] and da.flags(audit_note(answer_length=1501)) == ["long"]
    # English: more than 80 characters of answer with under 5% Chinese
    assert da.flags(audit_note(answer_length=80, cjk=0.0)) == [] and da.flags(audit_note(answer_length=81, cjk=0.0)) == ["english"]
    assert da.flags(audit_note(answer_length=81, cjk=0.05)) == []
    assert da.flags(audit_note(answer="", answer_length=0)) == ["empty"] and da.flags(audit_note(answer="", answer_length=0, model="Cloze")) == []
    assert da.flags(audit_note(answer_length=40, question="本题问什么")) == ["meta"]


def test_CO_6_deck_audit_near_duplicates_need_forty_characters_and_the_given_overlap():
    import deck_audit as da

    def note(i, answer):
        return {"id": i, "q": "short", "a": answer}  # a question under 12 characters is never an exact duplicate

    def near(a, b, jaccard=0.6):
        return [sorted(n["id"] for n in group) for kind, group in da.duplicates([note(1, a), note(2, b)], jaccard) if kind == "near"]

    letters = "abcdefghijklmnopqrstuvwxyz"
    # the question and the answer together are 40 characters: compared; 39: left out
    assert near(letters + "abcdefghi", letters + "abcdefghi") == [[1, 2]]
    assert near(letters + "abcdefgh", letters + "abcdefgh") == []
    # the last character differs: the texts have 32 distinct five-character shingles each, 31 shared, 31 / 32 = 0.97
    shared, other = letters + "abcdefghi", letters + "abcdefgh" + "z"
    assert near(shared, other, 0.9) == [[1, 2]] and near(shared, other, 0.99) == []


def test_CO_6_check_lld_problems_thresholds(tmp_path):
    import check_lld_problems as cl

    def drill(stages, links):
        path = tmp_path / "design-demo.md"
        path.write_text(" ".join(f"第 {i} 关" for i in range(1, stages + 1)) + "\n评分点 " + " ".join(f"[[c{i}]]" for i in range(links))
                        + " [[nope]]\nproblems/demo\n", encoding="utf-8")
        return [SimpleNamespace(path=path)]

    ids = {f"c{i}" for i in range(9)}
    problems = lambda stages, links: cl.drill_problems(drill(stages, links), ids, [], "demo")  # noqa: E731
    assert problems(3, 4) == []
    assert [p.split(": ")[1][:12] for p in problems(2, 4)] == ["needs staged"]  # two stages are too few, three enough
    assert problems(3, 3) == ["design-demo.md: 3 grading-point link(s) to real cards, need ≥ 4"]  # [[nope]] is no card

    def pointer(url):
        return cl.pointer_problems([SimpleNamespace(path=Path("r.md"), url=url, tags=[]), SimpleNamespace(path=Path("s.md"), url="https://a.example", tags=[])],
                                   company=False)
    assert pointer("https://educative.io/x") == ["r.md: educative.io is a commercial site — tag it no-archive"]
    assert pointer("https://www.educative.io/x") == ["r.md: www.educative.io is a commercial site — tag it no-archive"]
    assert pointer("https://noteducative.io/x") == []  # a host that only ends in the same letters is another site


def code_folder(tmp_path, monkeypatch, comments, functions, untyped):
    """A reference solution with three classes, `comments` Chinese comments, and `functions` functions of which `untyped` have no return
    annotation; its tests pass, the empty starter fails them."""
    import check_lld_problems as cl
    folder = tmp_path / "problems/demo"
    folder.mkdir(parents=True)
    prose = ["# 中文注释"] * comments
    body = ['"""中文说明"""', "class A: pass", "class B: pass", "class C: pass"]
    for i in range(functions):
        body += [f"def f{i}()" + ("" if i < untyped else " -> int") + ": return 1"]
    (folder / "solution.py").write_text("\n".join(body + prose) + "\n", encoding="utf-8")
    (folder / "starter.py").write_text("", encoding="utf-8")
    (folder / "test_demo.py").write_text("def test_a(): pass\n" * 10, encoding="utf-8")
    monkeypatch.setattr(cl, "BASE", tmp_path)
    monkeypatch.setattr(cl, "SOLUTION_CODE_LINES", (1, 480))
    monkeypatch.setattr(cl, "run_tests", lambda folder, impl: (0, "ok") if impl == "solution" else (1, "failed"))
    return cl


@pytest.mark.parametrize("untyped, flagged", [(1, False), (2, True)])
def test_CO_6_check_lld_problems_one_function_in_five_may_lack_a_return_annotation(tmp_path, monkeypatch, untyped, flagged):
    cl = code_folder(tmp_path, monkeypatch, comments=4, functions=5, untyped=untyped)
    assert any("without a return annotation" in p for p in cl.check_code("demo")) is flagged


@pytest.mark.parametrize("chinese, english, flagged", [(4, 1, False), (4, 2, True), (7, 2, True)])  # 0.8, 0.67, 0.78
def test_CO_6_check_lld_problems_four_in_five_comments_must_be_chinese(tmp_path, monkeypatch, chinese, english, flagged):
    cl = code_folder(tmp_path, monkeypatch, comments=0, functions=5, untyped=0)
    solution = tmp_path / "problems/demo/solution.py"
    # the module docstring is no comment or function docstring: the prose is the comments only
    solution.write_text(solution.read_text(encoding="utf-8") + "# 一\n" * chinese + "# english\n" * english, encoding="utf-8")
    assert any("must be Chinese" in p for p in cl.check_code("demo")) is flagged

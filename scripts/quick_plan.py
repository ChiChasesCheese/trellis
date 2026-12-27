"""Quick deck planner: one order for the cards not yet seen and the day's number of new ones, both from the answers so far.

    uv run python scripts/quick_plan.py             # what it would do, nothing written to Anki
    uv run python scripts/quick_plan.py --apply     # deal the day's cards, set the day's limit (study_plan.py daily does this)

There are no day batches for the learner: every unseen card has one priority, the list is sorted by it and cut at the
day's number. The priority of a card is

    weight of its point × need × fit × related × hold

* need: how likely the point is to be news. How well a point is known is predicted from the first answers so far:
  the overall level, the topic, and how the point's prerequisites went. Small samples are shrunk towards the overall
  level, so one answer moves a topic a little and ten move it a lot.
* fit: the difficulty dial. The recent first answers are scored (Again 0, Hard 0.5, Good 0.8, Easy 1; a slow right
  answer a little less) and compared with a target just under "all Good". Above it, cards predicted harder come
  forward (weaker topics, recall formats); below it, cards predicted easier do (recognition formats).
* related: a miss brings forward the unseen prerequisites of the missed point and the unseen points of its topic.
* hold: a point that builds on a missed one waits until the missed one is answered right again.
* focus: a multiplier per topic from `quick.focus` in the plan config, for what a real mock interview showed weak.

A miss fades: each later right answer after an hour or more halves it, and so do four days. The points still missed
are written to deepen.json; the main plan deals their full cards first (study_plan.py).

The day's number follows what was actually done: more after a finished day, fewer when cards seen again are being
forgotten or the days stay unfinished, never more than the time budget allows.

The cut is made with decks, because AnkiConnect refuses to write a new card's position: the day's cards and every card
already seen sit in the deck itself, the other unseen cards in the sub-deck WAIT, whose preset deals no new cards.
Inside the day Anki deals by import position, which already has every prerequisite before the point built on it.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from planner.inputs import config, system_design  # noqa: E402
from planner.model.log import study_day  # noqa: E402
from planner.model.quick import KIND, Card, Sight, full_cards, history, moves, order, priorities, quota  # noqa: E402,F401
from planner.model.quick import settings as quick_settings  # noqa: E402


def settings() -> dict:
    return quick_settings(config.quick(config.load()))


WAIT = f"{config.QUICK_DECK}::后备"  # unseen cards outside today's cut


def waiting_deck(call) -> None:
    """The sub-deck for the cards not dealt yet, on a preset of its own that gives no new cards."""
    if WAIT not in call("deckNames"):
        call("createDeck", deck=WAIT)
    conf = call("getDeckConfig", deck=WAIT)
    if conf["name"] != f"{config.QUICK_PRESET}::后备":  # the preset kept the deck's old name
        cid = call("cloneDeckConfigId", name=f"{config.QUICK_PRESET}::后备", cloneFrom=call("getDeckConfig", deck=config.QUICK_DECK)["id"])
        if not cid:
            raise RuntimeError(f"could not create preset {WAIT}")
        call("setDeckConfigId", decks=[WAIT], configId=cid)
        conf = call("getDeckConfig", deck=WAIT)
    if conf["new"]["perDay"] != 0:
        conf["new"]["perDay"] = 0
        call("saveDeckConfig", config=conf)


def deal(call, cards: list[Card], today: set[str]) -> int:
    waiting_deck(call)
    title = {p["topic"]: p["topic_title"] for p in json.loads((config.QUICK_SRC / "points.json").read_text(encoding="utf-8"))}
    todo = moves(cards, today, config.QUICK_DECK, WAIT, title)
    for deck, ids in todo.items():
        call("changeDeck", cards=ids, deck=deck)
    # the topic sub-decks share the deck's preset, which takes new cards by position across them: the planned order holds
    conf = call("getDeckConfig", deck=config.QUICK_DECK)
    subs = [d for d in call("deckNames") if d.startswith(config.QUICK_DECK + "::") and not d.startswith(WAIT)]
    if subs:
        call("setDeckConfigId", decks=subs, configId=conf["id"])
    if conf.get("newGatherPriority") != 1:  # 1: lowest position first, across sub-decks
        conf["newGatherPriority"] = 1
        call("saveDeckConfig", config=conf)
    empty = sorted((d for d in subs if not call("findCards", query=f'"deck:{d}"')), key=len, reverse=True)
    if empty:
        call("deleteDecks", decks=empty, cardsToo=True)
    return sum(len(ids) for ids in todo.values())


def park(call) -> int:
    """After an import in the middle of a day: the fresh cards wait, the day's cut stays as it was dealt."""
    state_file = config.QUICK_HOME / "plan_state.json"
    if not state_file.exists():
        return plan(call, apply=True)["moved"]
    return deal(call, load(call), set(json.loads(state_file.read_text(encoding="utf-8")).get("first", [])))



def load(call) -> list[Card]:
    points = {p["kp"]: p for p in json.loads((config.QUICK_SRC / "points.json").read_text(encoding="utf-8"))}
    nids = call("findNotes", query=f"tag:{config.QUICK_TAG}")
    notes = []
    for i in range(0, len(nids), 400):
        notes += call("notesInfo", notes=nids[i:i + 400])
    by_card = {}
    for n in notes:
        tag = {t.split("::")[0]: t.split("::", 1)[1] for t in n["tags"] if "::" in t and t.split("::")[0] in ("kp", "fmt")}
        if tag.get("kp") in points:
            for cid in n["cards"]:
                by_card[cid] = (tag["kp"], tag.get("fmt", "qa"))
    cids = list(by_card)
    info, logs = [], {}
    for i in range(0, len(cids), 300):
        info += call("cardsInfo", cards=cids[i:i + 300])
        logs.update(call("getReviewsOfCards", cards=cids[i:i + 300]))
    out = []
    for c in info:
        if c["queue"] == -1:  # suspended by hand: not ours to plan
            continue
        kp, fmt = by_card[c["cardId"]]
        rows = sorted((r for r in logs.get(str(c["cardId"]), []) if r["type"] != 4 and r["ease"]), key=lambda r: r["id"])
        out.append(Card(kp, fmt, points[kp]["topic"], points[kp]["share"], c["cardId"], c["type"] == 0, c["due"], c["deckName"],
                        [Sight(r["id"], r["ease"], r["time"] / 1000) for r in rows]))
    return out


def prerequisites(model=None) -> dict[str, list[str]]:
    """Point -> the points to learn first. Read from the main plan's model when it is at hand, else from the last copy."""
    f = config.QUICK_SRC / "prereq.json"
    if model is None and f.exists():
        return json.loads(f.read_text(encoding="utf-8"))
    if model is None:
        model = system_design.build(config.load()).exam.model
    deck = {p["kp"] for p in json.loads((config.QUICK_SRC / "points.json").read_text(encoding="utf-8"))}
    pre = {k: [q for q in v if q in deck] for k, v in model.prereq.items() if k in deck}
    pre = {k: v for k, v in pre.items() if v}
    f.write_text(json.dumps(pre, ensure_ascii=False), encoding="utf-8")
    return pre


def plan(call, apply: bool, model=None, now: datetime | None = None) -> dict:
    cfg = settings()
    now = now or datetime.now()
    now_ms = int(now.timestamp() * 1000)
    cards = load(call)
    prereq = prerequisites(model)
    pr, parts = priorities(cards, prereq, now_ms, cfg)
    seq = order(cards, pr, prereq, cfg)

    state_file = config.QUICK_HOME / "plan_state.json"
    state = json.loads(state_file.read_text(encoding="utf-8")) if state_file.exists() else {}
    limits = state.get("limits", {})
    today = study_day(now_ms, cfg["rollover_hour"])
    closing = now.hour == (cfg["rollover_hour"] - 1) % 24  # the scheduled run, just before the day turns: today is finished
    target_day = (datetime.strptime(today, "%Y-%m-%d") + timedelta(days=1)).strftime("%Y-%m-%d") if closing else today
    days = {d: v for d, v in history(cards, cfg["rollover_hour"]).items() if d < target_day}
    current = int(state.get("per_day", cfg["per_day"]))
    if state.get("day") == target_day:  # decided already for this day: a second run must not compound it
        n, reason = current, state.get("reason", "")
    else:
        n, reason = quota(days, limits, current, _due(call, cards), len(seq), cfg)
    limits[target_day] = n

    deepen = sorted(parts["miss"], key=lambda k: -parts["miss"][k] * next(c.weight for c in cards if c.kp == k))
    result = {"at": now.isoformat(timespec="minutes"), "day": target_day, "per_day": n, "reason": reason, "unseen": len(seq),
              "seen": parts["n"], "level": round(parts["level"], 3), "tilt": round(parts["tilt"], 2),
              "recent": None if parts["recent"] is None else round(parts["recent"], 3),
              "format": {k: round(v, 3) for k, v in parts["format"].items()},
              "topic": {k: round(v, 3) for k, v in sorted(parts["topic"].items(), key=lambda kv: kv[1])},
              "missed": deepen, "first": [c.kp for c in sorted(seq[:n], key=lambda c: c.due)],  # as Anki deals them
              "why": {c.kp: parts["why"][c.kp] for c in seq[:n]}}
    if apply:
        result["moved"] = deal(call, cards, set(result["first"]))
        conf = call("getDeckConfig", deck=config.QUICK_DECK)
        if conf["name"] == config.QUICK_DECK and conf["new"]["perDay"] != n:
            conf["new"]["perDay"] = n
            call("saveDeckConfig", config=conf)
        state_file.write_text(json.dumps({"day": target_day, "per_day": n, "reason": reason, "first": result["first"],
                                          "limits": dict(sorted(limits.items())[-60:])}, ensure_ascii=False, indent=1), encoding="utf-8")
        (config.QUICK_HOME / "deepen.json").write_text(json.dumps(deepen, ensure_ascii=False), encoding="utf-8")
        with (config.QUICK_HOME / "plan_log.jsonl").open("a", encoding="utf-8") as f:
            f.write(json.dumps({k: v for k, v in result.items() if k != "why"}, ensure_ascii=False) + "\n")
    return result


def for_the_day(model, now: datetime, apply: bool, call) -> dict:
    """The plan for the daily run: empty when the deck's source is not in this checkout, or when planning it fails (the main plan
    never fails for the quick deck's sake)."""
    if not (model and (config.QUICK_SRC / "points.json").exists()):
        return {}
    try:
        return plan(call, apply, model, now)
    except Exception as e:  # noqa: BLE001
        print(f"quick deck plan skipped: {type(e).__name__}: {e}")
        return {}


def _due(call, cards: list[Card]) -> int:
    """Quick cards that come back within a day, new ones aside."""
    ids = set(call("findCards", query=f"tag:{config.QUICK_TAG} -is:new -is:suspended prop:due<=1"))
    return len(ids & {c.cid for c in cards})


def line(r: dict) -> str:
    """One line for the daily report."""
    dial = "正合适" if abs(r["tilt"]) < 0.25 else ("偏易，调难" if r["tilt"] > 0 else "偏难，调易")
    recent = "样本不足" if r["recent"] is None else f"{r['recent']:.2f}（{dial}）"
    return f"碎片速刷：明日新卡 {r['per_day']} 张（{r['reason']}）· 近期初见得分 {recent} · 未解决的错题考点 {len(r['missed'])} 个 · 剩 {r['unseen']} 张未见"


def show(r: dict) -> None:
    points = {p["kp"]: p for p in json.loads((config.QUICK_SRC / "points.json").read_text(encoding="utf-8"))}
    print(line(r))
    print(f"已见 {r['seen']} 张，整体水平 {r['level']:.2f}，难度旋钮 {r['tilt']:+.2f}")
    print("格式偏差（正 = 你答得比平均好）：" + "  ".join(f"{KIND[k]} {v:+.2f}" for k, v in r["format"].items()))
    topics = list(r["topic"].items())
    title = {p["topic"]: p["topic_title"] for p in points.values()}
    if topics:
        print("最弱专题：" + "；".join(f"{title.get(t, t)} {v:+.2f}" for t, v in topics[:5] if v < 0))
        print("最强专题：" + "；".join(f"{title.get(t, t)} {v:+.2f}" for t, v in topics[::-1][:5] if v > 0))
    if r["missed"]:
        print("未解决的错题考点：" + "；".join(points[k]["title"] for k in r["missed"][:10]))
    print("接下来 15 张：")
    for k in r["first"][:15]:
        w = r["why"][k]
        print(f"  {points[k]['title'][:28]}  [{title.get(points[k]['topic'], '')[:10]}] p={w['p']} need={w['need']} fit={w['fit']} related={w['related']} hold={w['hold']}")
    if "moved" in r:
        print(f"Anki：换牌堆 {r['moved']} 张，每日新卡 {r['per_day']}")


def main() -> int:
    from trellis.anki import invoke as call  # noqa: E402

    apply = "--apply" in sys.argv[1:]
    call("sync")
    show(plan(call, apply))
    if apply:
        call("sync")
    return 0


if __name__ == "__main__":
    sys.exit(main())

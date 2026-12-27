"""What today is: the cards to learn, in which sittings, which question gets the deep dive, which reviews are due.

`decide` takes the vault's side (`Inputs`), Anki's and the files' side (`State`) and the config, and returns a `Day`. It asks Anki
nothing and writes nothing, so a day can be planned in a test, twice, with different configs.

The cards come from the model in trellis/plan.py (weight x not-yet-held x readiness): shared knowledge takes the main budget,
whole questions get their own share, taken from the few representatives that between them exercise most shared concepts.
"""
from __future__ import annotations

import dataclasses
from collections import defaultdict
from dataclasses import dataclass, field
from datetime import datetime

from trellis import exam_points
from trellis.plan import CardInfo, Plan, coverage_by_domain, coverage_order, essence_cards, plan, prereq_layers
from trellis.traces import Trace

from ..inputs import config
from ..inputs.system_design import Inputs
from ..inputs.today import State
from ..model import exam
from ..model import quick as quick_model
from ..model import sprint as sprint_model
from ..model.day import capped, into_sessions, topic_boost
from ..model.decks import LLD_ROOT, QUICK_PART, WEAK_PART, WHOLE_QUESTION_TOPS
from . import deep_dive, reviews


@dataclass
class Day:
    inputs: Inputs                         # what the day was decided from, the cards' difficulty blended with the learner's own
    plan: Plan                             # `plan.picked`: today's new cards, in order
    gen: dict                              # the generality of the questions: which stand for the rest
    stages: dict[str, list[str]]           # sittings, and the weak-spot and quick-deck parts: name -> card ids in order
    sprint: dict | None                    # the sprint's curriculum, if one is running
    sprint_day: int
    sprint_built: dict | None              # the curriculum when it was made today: to be saved
    seen: set[str]                         # cards answered at least once
    dive: deep_dive.Dive | None
    reviews: reviews.Reviews
    quick: dict
    quick_deep: list[str]                  # full cards of the exam points missed in the quick deck
    pool: set[str] = field(default_factory=set)  # the cards the plan could deal today

    @property
    def dealt_today(self) -> list[str]:
        """The stages in deck order: what a learner meets first today."""
        return [i for _, ids in sorted(self.stages.items()) for i in ids]


def blend_difficulty(cards: list[CardInfo], traces: dict[str, Trace], logs: dict[str, list]) -> list[CardInfo]:
    """Once a card is studied, the learner's own record says how hard it is: half intrinsic, half what the record shows."""
    out = []
    for c in cards:
        t, log = traces.get(c.id), logs.get(c.id, [])
        if t and t.reps >= 2:
            hard = sum(1 for r in log if r["ease"] == 2)
            personal = min(1.0, (t.lapses + sum(1 for r in log if r["ease"] == 1) * 0.5 + hard * 0.3) / t.reps * 2)
            personal = min(1.0, personal + (0.2 if t.ease and t.ease < 2.3 else 0.0))
            c = dataclasses.replace(c, difficulty=0.5 * c.difficulty + 0.5 * personal)
        out.append(c)
    return out


def _main_plan(inputs: Inputs, cards: list[CardInfo], traces: dict, cfg: dict, now_ms: int, reps: set[str]) -> Plan:
    """The new cards by value: shared knowledge in the main budget, whole questions in their share from the representatives."""
    tree, model = inputs.tree, inputs.exam.model if inputs.exam else None
    budget = int(cfg.get("daily_new", 100))
    share, spread = float(cfg.get("question_share", 0.2)), float(cfg.get("spread", 0.5))
    boosts = topic_boost(tree.top, {c.topic for c in cards}, cfg.get("boost", {}))
    only_questions = {c.id for c in cards if tree.is_question(c.topic)}
    main = budget - int(budget * share)
    p = plan(cards, traces, inputs.base, inputs.edges, boosts, now_ms, main, exclude=only_questions, spread=spread, points=model)
    question_cards = [c for c in cards if tree.top(c.leaf) in WHOLE_QUESTION_TOPS]
    question_cards = [c for c in question_cards if c.topic in reps] or question_cards  # practised on a few representatives
    leaf_of = {c.id: c.leaf for c in cards}
    already = {i for i in p.picked if tree.top(leaf_of[i]) in WHOLE_QUESTION_TOPS}
    q_plan = plan(question_cards, traces, {t: inputs.base.get(t, 0) for t in {c.topic for c in question_cards}}, inputs.edges, boosts, now_ms,
                  int(budget * share), exclude=set(p.picked), spread=spread, points=model)
    p.picked += [i for i in q_plan.picked if i not in already][: budget - len(p.picked)]
    if cfg.get("pure_coverage") and model:  # no personal boosts: the cards that add the most exam-point coverage
        p.picked = _pure_coverage(inputs, cards, traces, cfg, p, question_cards, only_questions, budget, share)
    return p


def _pure_coverage(inputs: Inputs, cards, traces, cfg, p: Plan, question_cards, only_questions: set[str], budget: int, share: float) -> list[str]:
    tree, model, pts = inputs.tree, inputs.exam.model, inputs.exam.points
    unseen = [c for c in cards if not (traces.get(c.id) and traces[c.id].reps)]
    pool = [c for c in unseen if c.id not in only_questions]  # asks for more than the budget: a capped family's surplus gives way
    if cfg.get("essence"):  # one card per heavy point; the rest of the deck is reference, not a task
        own = {k for k, m in pts.meta.items() if m["topic"] not in pts.needs and k not in exam_points.META and model.weight.get(k, 0.0) > 0}
        pool = essence_cards(pool, p.card_mastery, model, int(cfg.get("essence_points", 400)), own)
    main = budget - int(budget * share)
    concept, _ = coverage_by_domain(pool, p.card_mastery, model, min(len(pool), main + 60), lambda c: tree.top(c.topic))
    ids = {c.id for c in question_cards}
    whole, _ = coverage_order([c for c in unseen if c.id in ids], p.card_mastery, model, int(budget * share))
    return capped(concept, cfg.get("family_caps", {}), {c.id: c.topic for c in cards})[:main] + whole


def _sprint(cfg: dict, inputs: Inputs, p: Plan, traces: dict, gen: dict, sprint_day: int, now: datetime, saved: dict | None):
    """The sprint's curriculum: rebuilt before the first day, frozen once it has started. Returns it and, if made now, the same again."""
    if sprint_day < 0 or not inputs.exam:
        return None, None
    if sprint_day >= 1 and saved and saved["start"] == cfg["sprint"]["start"]:
        return saved, None
    unseen = {c.id for c in inputs.cards if not (traces.get(c.id) and traces[c.id].reps)}
    tree, ex = inputs.tree, inputs.exam
    built = sprint_model.build(cfg, inputs.cards, p.card_mastery, unseen, ex.model, ex.points, gen["representatives"], ex.q_freq, tree.title,
                               tree.is_question, exam.NOT_A_QUESTION, now.isoformat(timespec="minutes"), domain_of=lambda c: tree.top(c.topic))
    return built, built


def _weak(cfg: dict, cards: list[CardInfo], tree, state: State, held: set[str]) -> list[str]:
    """Weak spots a real mock exposed come before coverage and the sprint: the plan's weights alone never reach them.
    `weak_order` holds topics, and single cards too: the core cards of the question a mock was about, in answer order."""
    pos = {k: i for i, k in enumerate(cfg.get("weak_order", []))}  # the latest mock's go first; the rest keep skeleton order
    anki, traces = state.anki, state.traces
    return [c.id for c in sorted(cards, key=lambda c: pos.get(c.id, pos.get(c.topic, len(pos))))
            if (tree.top(c.topic) == "s00" or c.id in pos) and c.id in anki and c.id not in held
            and anki[c.id]["queue"] == 0 and not (traces.get(c.id) and traces[c.id].reps)][: int(cfg.get("weak_per_day", 20))]


def _quick_deep(inputs: Inputs, cards: list[CardInfo], state: State, cfg: dict, quick: dict, taken: set[str]) -> list[str]:
    """Full cards of the exam points missed in the quick deck (碎片速刷), which come next here."""
    if not (quick and inputs.exam):
        return []
    traces, anki = state.traces, state.anki
    unseen_rank = {c.id: c.rank for c in cards if c.id in anki and c.id not in taken and anki[c.id]["queue"] == 0
                   and not (traces.get(c.id) and traces[c.id].reps)}
    limit = quick_model.settings(config.quick(cfg))["deepen_per_day"]
    return quick_model.full_cards(quick["missed"], inputs.exam.points.card, unseen_rank, limit)


def _sittings(cfg: dict, inputs: Inputs, cards: list[CardInfo], fresh: list[str]) -> dict[str, list[str]]:
    """The day cut into sittings of related material; inside one, prerequisites before what builds on them."""
    tree, model = inputs.tree, inputs.exam.model if inputs.exam else None
    topic_of, point_of = {c.id: c.topic for c in cards}, {c.id: c.point for c in cards}
    out: dict[str, list[str]] = {}
    for n, (theme, group) in enumerate(into_sessions(fresh, topic_of, tree.top, tree.title, int(cfg.get("sessions", 5)), point_of, model), 1):
        layers = prereq_layers(group, model) if model else {}
        depth = max(layers.values(), default=0)
        for i in group:  # Anki deals a deck by package position, so order inside a sitting can only be set by sub-decks
            out.setdefault(f"{n} 第 {n} 场 · {theme}" + (f"::{min(layers[i], 2) + 1} {'先学' if layers[i] == 0 else '后学'}" if depth else ""), []).append(i)
    return out


def _reviews(inputs: Inputs, cards: list[CardInfo], p: Plan, state: State, cfg: dict, dive: set[str]) -> reviews.Reviews:
    """The due cards the plan would take. The weight of a system-design card is its exam-point value (its topic's share before there are any)."""
    if not state.due:
        return reviews.Reviews()
    model = inputs.exam.model if inputs.exam else None
    if model:
        value = {c.id: model.card_value(c.id) for c in cards}
    else:
        topic_sum: dict[str, float] = defaultdict(float)
        for c in cards:
            topic_sum[c.topic] += c.weight
        value = {c.id: p.topics[c.topic].weight * c.weight / (topic_sum[c.topic] or 1.0) if c.topic in p.topics else 0.0 for c in cards}
    skip = {state.anki[i]["cardId"] for i in dive if i in state.anki}
    out = reviews.choose(cfg, value, state.due, state.homes, state.lc, skip)
    out.taken = [r for r in out.taken if r["root"] != LLD_ROOT]  # the low-level design reviews stay in their deck (by_deck counts them still)
    return out


def decide(inputs: Inputs, state: State, cfg: dict, now: datetime, sprint_day: int = -1, quick: dict | None = None) -> Day:
    """Today's plan. `cfg` is the config with the sprint's budgets put in (planner.model.sprint.apply); `quick`: what the quick deck's
    planner said (its points still missed). Nothing here asks Anki or touches a file."""
    tree, traces, anki = inputs.tree, state.traces, state.anki
    model = inputs.exam.model if inputs.exam else None
    cards = blend_difficulty(inputs.cards, traces, state.logs)
    inputs = dataclasses.replace(inputs, cards=cards)
    gen = exam.generality(inputs.exam, inputs.base, inputs.edges, tree.top, tree.title, int(cfg.get("representatives", 8)))
    reps = {r["id"] for r in gen["representatives"]}
    p = _main_plan(inputs, cards, traces, cfg, int(now.timestamp() * 1000), reps)
    sprint, built = _sprint(cfg, inputs, p, traces, gen, sprint_day, now, state.saved_sprint)
    seen = {i for i, t in traces.items() if t.reps}
    if sprint_day >= 1 and sprint:  # the sprint's own sequence replaces the day's picks
        ahead = [i for i in sprint_model.deal_today(sprint, seen, int(cfg["daily_new"]) + 60) if i in anki]
        p.picked = capped(ahead, cfg.get("family_caps", {}), {c.id: c.topic for c in cards})[:int(cfg["daily_new"])]
    dive = deep_dive.todays(inputs, anki, state.anki_today, p.card_mastery, seen, now.strftime("%Y-%m-%d"), state.reserved,
                            set(cfg.get("deep_dive", {}).get("paused", [])), state.deep_dive, state.documents)
    taken = (dive.held if dive else set()) | state.reserved  # the deep dive's cards and a sprint deck's are dealt elsewhere
    weak = _weak(cfg, cards, tree, state, taken)
    deep = [i for i in _quick_deep(inputs, cards, state, cfg, quick or {}, set(weak)) if i not in taken]
    first = set(weak) | set(deep)
    rest = [i for i in p.picked if i not in first and i not in taken]
    p.picked = weak + deep + rest[: max(0, int(cfg.get("daily_new", 100)) - len(first))]
    stages: dict[str, list[str]] = {}
    if weak:
        stages[WEAK_PART] = list(weak)
    if deep:
        stages[QUICK_PART] = list(deep)
    stages.update(_sittings(cfg, inputs, cards, [i for i in p.picked if i not in first]))
    day = Day(inputs, p, gen, stages, sprint, sprint_day, built, seen, dive, _reviews(inputs, cards, p, state, cfg, taken), quick or {}, deep)
    if inputs.exam:
        day.pool = {c.id for c in cards if not tree.is_question(c.topic) or c.topic in reps}  # what the plan can deal
    return day

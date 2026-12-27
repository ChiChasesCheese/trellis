# 002: design

```
planner/
  model/      pure functions and values; imports trellis.plan, trellis.exam_points and nothing of planner
    exam.py       what an exam point is worth, what the learner holds of it, which questions stand for the rest
    day.py        cutting a day: caps per family, sittings, boosts
    quick.py      the ten-second deck: chance of a right answer, priority, order, tomorrow's number
    log.py        days, streaks, per-day counts out of a review log (one rollover hour for all)
    sprint.py     a dated curriculum
  inputs/     reads: the vault, sources/local, Anki. Returns values, keeps nothing
    config.py     the one reader of sources/local/plan/config.json, and the paths
    evidence.py   what reports ask: the concept table, the bank, the word shares
    system_design.py   Tree, and build(config) -> Inputs (cards, titles, base weights, edges, exam points, model)
    collection.py      card states, review logs, idents, today's number in Anki
  decide/     Inputs + what Anki knows -> what today is. No Anki, no files
    today.py      decide(inputs, state, config, now, …) -> Day
    deep_dive.py  the question of the day and its parts
    reviews.py    which due cards of which deck are taken today
    quick.py      which quick cards today, which wait
  apply/      writes to Anki, from a finished Day
    decks.py      deal, send home, the ledger of borrowed cards
    presets.py    options: the day's limits, one "clone a preset and assign it"
    quick.py      the quick deck's cut and its waiting deck
  report/     writes pages, from a finished Day
    svg.py  page.py  dashboard.py
  quick/      the ten-second cards themselves
    cards.py      reading and checking the written cards
    templates.py  + templates/*.css, *.js, *.html   the note types
    fields.py     a card -> note fields
    push.py       update, import
    tap.py        rewriting self-graded cards
    preview.py    pages for a phone-size check
  questions/  the test decks (算法模式识别, 低层设计测验, AI 测验)
    bank.py  lint.py  importing.py  backs.py  settle.py
```

`scripts/study_plan.py`, `quick_deck.py`, `quick_plan.py`, `daily_quiz.py`, `card_tests.py`, `company_deck.py`, `daily_cap.py`,
`deep_dive.py`, `daily_extra.py`, `plan_*.py` keep the commands people and scheduled tasks use, and nothing else. A script whose
only use was to be imported goes away. Nobody imports from an entry point: other scripts and tests import from `planner`.

**What run() becomes**

```python
config = load()                                    # inputs
inputs = system_design.build(config)
state = collection.read(inputs.card_ids)           # after a sync
day = today.decide(inputs, state, config, now)     # pure
report.write(day, …)
if apply: decks.deal(day, …); presets.set_limits(day, …)
```

**What a value replaces**

| Module variable today | Becomes |
|---|---|
| `cfg_global` | an argument `config` |
| `kp_state` | fields of `Inputs` |
| `brief`, `daily_activity` | return values of the report functions |
| `anki_leaf` | a local dict |
| `company_deck.SELECTED` | an argument |
| `daily_quiz.SETS` filled by `card_tests` at import | one table in `questions/bank.py` |

**What goes (ADR 0023).** Dealing 今日计划 (`report_card`, the plan-deck half of `release`, `deal`, `preset`; `drop_*` of retired decks), picking for
今日算法 (`lc_new`, `lc_similar`) and 今日低层设计 (`lld_rank`, `lld_order`, `lld_new`), the daily quiz (`pick`, `home_deck`, the quiz half of `settle` and `score`),
`quick_plan.deepen`, `quick_deck.py select` (broken on main, its job was done once). The numbers the dashboard shows stay.

**Order of work:** model and inputs, then decide / report / apply, then quick, then questions. After each step the replay must be equal.

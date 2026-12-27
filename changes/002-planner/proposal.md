# 002 The daily planner becomes a package: proposal

## Now

`scripts/study_plan.py` (1,443 lines) reads the vault, reads Anki, scores, decides, writes HTML and moves cards. Its `run()` is
210 lines. Five module-level variables carry results from one function to another, and other scripts must fill
`cfg_global` before calling `build_inputs` (one forgets to, so its numbers ignore part of the config). `scripts/quick_deck.py` (1,227 lines)
holds card checks, note templates, packaging and reports. Three daily decks were retired in November; the code still computes
their cards every morning and throws them away.

## After

A package `planner/` in which a module has one reason to change and imports only what is to its left:

```
model (pure) ← inputs (read vault, config, Anki) ← decide (pure: inputs → today's plan) ← apply (write Anki) , report (HTML) ← scripts/
```

`scripts/study_plan.py` and `scripts/quick_deck.py` keep their names and commands and hold only the command line.

## Decisions

- **`decide` returns a value and touches nothing.** So a day can be planned in a test without Anki.
- **No state between calls.** What `cfg_global` and `kp_state` carried is an `Inputs` object, passed in.
- **Retired decks are removed, not switched off** ([ADR 0023](../../docs/adr/0023-the-planner-decides-before-it-writes.md)): 今日计划, 今日算法, 今日低层设计 and 每日测验. Their cards
  and reviews stay in Anki; git keeps the code.
- **Proof:** for the current config every write to Anki and every file is the same before and after, by replay.

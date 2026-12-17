# Verify brief — ai-interview cards, one chapter per agent

A writer agent wrote chapter `tNN` of the ai-interview deck following `research/agents/ai-interview-cards.md`.
Read that brief and the 13 sample cards first. You are the independent check before Chi sees the chapter: assume the
writer made mistakes and find them.

## For every card in `vault/domains/ai-interview/cards/tNN/`

1. **Correct.** Re-derive every number with `python3 -c`. Check every technical claim against what you know with
   certainty (mechanisms, formulas, hardware specs, model configs, paper results). A claim you cannot confirm is cut
   or softened to what is certain. Rebuilt formulas must be right, including symbols and constants.
2. **Complete.** Read the original question(s) in `sources/local/ai-engineering-interviews/<NN>-*.md` (find them by the
   `aiei::` tags). The card answers every part asked, and a merged card answers every duplicate's angle.
3. **Staff depth.** The Staff 层 adds something a strong senior would not say unprompted: live arithmetic, when the
   answer flips, failure modes, production measurement, corrections. A Staff 层 that only restates the body is
   rewritten.
4. **Order.** Within each leaf, steps rise in difficulty and no card leans on a term a later card defines. Fix by
   renumbering `step:` or adding a one-clause definition.
5. **Chi's rules.** No pointers (source folds, book talk, Q/chapter numbers, citations, paths, git, "见…卡"), no filler
   line, terms defined at first use, English terms with Chinese prose, phone layout (short table labels, mermaid TD ≤ 8
   nodes, labels ≤ 16 chars), ≥ 30% diagrams in the chapter, answers under ~650 汉字.
6. **Duplicates inside the chapter.** Two cards teaching the same point: merge into the earlier one, keep the later
   card's question tags on the survivor, delete the later file.

Fix in place. Log every change in `research/domains/ai-interview/verify-tNN.md` as `card id | problem | fix`, and
list separately any claim you weakened or removed.

## Gates (all must pass at the end)

```
uv run python research/domains/ai-interview/check_cards.py tNN
uv run python scripts/plain_style.py vault/domains/ai-interview/cards/tNN/*.md
uv run python scripts/phone_diagrams.py vault/domains/ai-interview/cards/tNN
uv run python scripts/check_mermaid.py vault/domains/ai-interview/cards/tNN/*.md
uv run python scripts/card_len.py --over 800 vault/domains/ai-interview/cards/tNN/*.md
uv run trellis --domain ai-interview validate
```

Write only inside `vault/domains/ai-interview/cards/tNN/` and `research/domains/ai-interview/verify-tNN.md`. No Anki,
no git, no subagents. Final message (short): cards checked, changes by kind (wrong fact / missing part / shallow Staff
层 / order / style / merged), the 3 most serious errors you fixed, anything you could not resolve.

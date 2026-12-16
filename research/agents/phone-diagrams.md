# Make card diagrams fit a phone

Chi reads cards on a phone, in Anki and in the Atlas. A diagram wider than the phone column scrolls sideways, and a
reader who has to scroll a diagram to follow it mostly does not. The job: every mermaid diagram in the listed cards
fits, with the same facts.

## The test

```
node scripts/diagram_width.cjs <card.md | @list.txt>    # "fits" at <= 460 px wide; "scrolls 1.30x" says how far over
```

It draws each block with the Atlas's own mermaid and layout. 460 px is the 322-px phone column at the 70% a wide diagram
may shrink to. Measure before you change a card, and after.

## Rules (WRITING_RULES rule 9; `plain_style.py` checks most of them)

- `flowchart TB` / `TD` only, never `LR`; at most 12 nodes; at most 4 nodes side by side.
- Labels at most 16 characters; `<br/>` splits a label into lines (the 16 counts the label without it).
- `sequenceDiagram`: at most 5 participants; every message at most 24 display units (a CJK character counts 2).
- **Two different systems stay two boxes.** Merge a store into the service that owns it, never two services (a sandbox
  service and a model gateway are two systems, and the card's text treats them so).
- **Same facts.** Every node and edge label keeps its information, on the diagram or in the card text it already sits in.
  A new grouping node is fine when the card supports it. Never change the question, the frontmatter or the 出处 fold.

## Moves that worked (measured on the Vercel cards, 2026-12-15)

| Shape | Move | Example |
|---|---|---|
| long labels | `<br/>` inside the label, 2–3 short lines | 671 → 459 px |
| a root node that only names the topic, then a decision | fold the root into the decision: `{"域名打不开：<br/>哪种失败？"}` | 713 → 502 px |
| separate chains side by side | stack them: an invisible link from the last node of one chain to the first of the next, `C ~~~ D` | 600 → 310 px |
| more than 4 children of one node | two named groups of at most 4, the second group below the first (`C ~~~ Y`) | 1246 → 567 px |
| edge labels side by side | shorter, or `<br/>` in the edge label | |
| sequence diagram | fewer participants (a store goes into the service that owns it), short aliases | 5 actors ≈ 560 px, 4 ≈ 440 px |
| sequence label wrapped badly (the check says `label: …`) | a message to the same participant wraps at about 6 CJK characters: put `<br/>` at a word boundary, `重放<br/>并继续执行` | |

## Process

Card by card with the Edit tool: read the card, measure, change only the mermaid block (and a line of prose if the
diagram's words must stay consistent with it), measure again. After each card append one line to the log the task names:
`<id> | <width before> → <width after> | <what changed>`. A card already in the log is done (resume rule).

At the end, on the whole list: `diagram_width.cjs` (a card left above 460 px needs a reason in your report),
`python3 scripts/plain_style.py`, `uv run python scripts/check_mermaid.py`, `python3 scripts/phone_diagrams.py`,
`uv run python scripts/card_len.py --over 700` (must print nothing), `uv run trellis --domain <d> validate` for each
domain touched, `uv run python scripts/term_order.py ai-eng` if ai-eng cards changed, then `git checkout -q uv.lock`.

No git add or commit, no Anki, no web, no subagents. Edit only the cards in your list.

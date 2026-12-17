# Outline brief — ai-interview (AI 工程面试), 2026-12-16

Chi wants the book *AI Engineering Interviews* (441 pp, 14 chapters, 354 interview questions) turned into one
trellis domain that carries Sr/Staff interview depth: every question kept, every section taught as cards, one
unified style. Your job is the tree and the question map, not cards.

## Inputs

- The book, split per chapter (gitignored, never copy paragraphs into the repo):
  `sources/local/ai-engineering-interviews/01-…md` … `14-…md`. Each chapter: teaching sections (`####`, `#####`), then
  `#### Interview Questions and Answers` with `##### Thread: …` groups and numbered questions `N. Question? Answer…`.
  Equations were lost in conversion (sentences like "has complexity." or "computed as ,"): note them, don't fix them.
- Format to copy: `research/domains/ai-eng/outline.md` (header lines, `## N. chapter`, `- * Title — summary 〔出处：…〕`,
  `(需先: <leaf title>)`). Grammar: docstring of `scripts/outline_to_skeleton.py`.
- Existing AI domains, to know the vocabulary (do not merge into them): `skeleton/ai-eng.yaml`, `skeleton/llm-inference.yaml`.

## Output 1 — `research/domains/ai-interview/outline.md`

- Header: `# AI 工程面试（AI Engineering Interviews）：从应用到模型`, then lines for 术语规则 (English technical terms,
  Chinese prose), 读者 (senior backend engineer with thin ML background, preparing Sr/Staff AI engineer loops;
  every term defined before use), 记号 (`*` core, `(需先: …)` true dependency).
- 14 `## N. <中文章名>（English）` sections in book order (1 全景 … 14 长上下文).
- Leaves: one per interview probe the chapter teaches. Start from the section headings; merge a tiny subsection into
  its neighbour, split a section that holds several separate probes. Aim for 8–16 leaves a chapter. Title = Chinese
  with the English term(s) as-is (the slug is built from the English words in the title, so every title needs at
  least one English word, and two titles must not share the same English words). Summary = one line: what it is and
  the decision or failure it governs. Citation `〔出处：aiei chN §<Section heading>〕`.
- `*` on about 40% of leaves: the ones an AI-engineer loop asks most (prompting/context, RAG, agents, eval, inference
  basics, transformer core, fine-tuning choices, alignment basics, reasoning basics).
- `(需先: <exact leaf title>)` only where understanding truly depends on another leaf, including across chapters
  (e.g. GQA needs KV cache; DPO needs RLHF; GRPO needs PPO).
- **Normalisation.** A concept the book teaches in more than one chapter gets ONE leaf, in the chapter that treats it
  most deeply; the other chapter cites it via `(需先: …)` where needed. Known repeats to check: RoPE (ch7, ch14), GQA /
  MQA / MLA (ch7, ch13, ch14), prefill vs decode (ch13, ch14), KV cache size (ch7, ch13, ch14), context extension
  (ch7, ch14), MoE (ch2, ch9, ch13), RAG vs long context (ch4, ch14), hallucination (ch3, ch5, ch13), LoRA (ch10,
  ch13?), scaling laws (ch2, ch7, ch9). Find the others. Put a table at the end of the outline under
  `## 不收与合并` (everything from that heading on is ignored by the script): concept | kept in | merged from.

## Output 2 — `research/domains/ai-interview/qmap.json`

A JSON list, one object per question, all 354, in book order:

```json
{"q": "13.19", "thread": "Serving at Scale", "line": 424, "question": "<the question sentence(s) only, English>",
 "leaf": "<leaf title exactly as in the outline>", "dup_of": null, "formula_lost": false, "kind": "concept|scenario|compare|open|math"}
```

- `line` = line number in the chapter file. `question` stops where the answer starts (some questions run two
  sentences; some answers start on the same line).
- `dup_of` = the `q` of an earlier question that asks the same thing (same expected answer), else null. Near-duplicates
  that want a different angle are NOT dups.
- `formula_lost` = the answer text visibly lost an equation.
- `kind`: concept (explain X), scenario (a situation to diagnose/design), compare (X vs Y / when to use), open
  (motivation, career, opinion), math (derive or compute).

## Gates (run them; fix until clean)

```
uv run python scripts/outline_to_skeleton.py ai-interview --title "AI 工程面试：从应用到模型" --deck "AI 工程面试"
uv run trellis --domain ai-interview validate        # 0 errors (warnings about no cards are expected)
```

And a script of your own (in the scratchpad, not the repo) that proves: 354 entries; per-chapter counts
13,25,30,26,22,20,28,26,31,30,21,25,27,30; every `leaf` equals a leaf title in the outline; every `dup_of` points
earlier; every leaf with no question is listed in your report.

## Rules

- Write only `research/domains/ai-interview/{outline.md,qmap.json}` and the generated `skeleton/ai-interview.yaml`,
  `research/domains/ai-interview/leaves.yaml`. No cards, no Anki, no git, no subagents.
- Resume rule: if outline.md or qmap.json exists, read it and continue instead of starting over.
- Final message (short): leaves per chapter, core count, the merge table, number of dup groups, leaves with no
  question, questions you were unsure where to place.

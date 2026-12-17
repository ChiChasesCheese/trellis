# Card brief — ai-interview (AI 工程面试), one chapter per agent

Chi is turning the book *AI Engineering Interviews* into one study deck that carries **Sr/Staff** AI-engineer interview
depth. Every interview question in the book gets a card; every teaching section the questions leave uncovered gets a
讲解 card. One style for the whole deck. Chi studies on his phone in Chinese; he is a senior backend engineer with a
thin ML background, so every term is defined before it is used.

## Read first

1. The 13 approved sample cards: `vault/domains/ai-interview/cards/*/aiq-*.md` (read every one; copy their shape).
2. Your chapter: `sources/local/ai-engineering-interviews/<NN>-*.md` (gitignored; never copy paragraphs into a card).
   Equations were lost in conversion ("has complexity.", "computed as ,"): rebuild them from first principles or the
   original paper, never leave a gap. The PDF is `~/Library/Mobile Documents/com~apple~CloudDocs/OReilly_AI_Engineering_Interviews/AI Engineering Interviews English version.pdf`
   (`uv run --with pypdf python …` to pull a page's text when you need the original wording around a formula).
3. Your leaves: `skeleton/ai-interview.yaml` (chapter `tNN`), notes in `research/domains/ai-interview/leaves.yaml`.
4. Your questions: `uv run python research/domains/ai-interview/check_cards.py tNN --todo` lists, per leaf in order,
   every question still without a card (id, level hint, kind, English text, folded duplicates). Questions from other
   chapters can sit in your leaves (the outline merged repeats): they are yours. `qmap.json` has the full list.

## What to write, per leaf (leaves in skeleton order)

- **One 面试题 card per question** listed by `--todo`. A question with folded duplicates gets ONE card tagged with all
  of them (`aiei::7.15, aiei::14.7`); the card must answer every angle the duplicates ask.
- **讲解 cards** only for what the leaf's section teaches and no question card covers, and that a Staff interviewer
  would expect (a mechanism, a number, a failure mode, a decision). A leaf with no question gets 1–2 讲解 cards. Never a
  讲解 card that repeats a question card.
- **Order = difficulty, rising** (Chi: 循序渐进). `step:` 1..n inside the leaf: the card that defines and explains
  first, then comparisons and choices, then scenarios, derivations and frontier. The `level` in `--todo` is a hint;
  judge the real depth. A later card builds on an earlier one and never repeats it. Renumber the samples' steps if
  your new cards belong before them.

## Card format (exactly as the samples)

```
---
id: aiq-<short-english-slug>        # unique: grep -r "^id: aiq-<slug>$" vault before using
node: <leaf id>
type: qa
step: <n>
tags: [面试题 | 讲解, aiei::<q>, …]  # 讲解 cards carry no aiei tag unless they answer a question
---
## Q
**<Term> · <角度>**｜<面试题|讲解> · <必会|追问|加分>

<the question in Chinese, technical terms in English; concrete, as an interviewer would ask it>

## A
**一句话：** <the 30-second answer>

<body: table / short list / mermaid / formula block — whatever shows it fastest>

**Staff 层：**
- <2–4 bullets: a number you can compute live, a trade-off, a failure mode, how you would measure or decide in
  production, where the common answer is loose or outdated — stated as fact, never "the book says">

<details class="pt" markdown="1"><summary>追问</summary>

- **<follow-up question>** <short answer>

</details>
```

- `必会` = asked in most loops; `追问` = a follow-up to a 必会 card; `加分` = frontier or research-flavoured.
- 讲解 cards use the same shape; Staff 层 is optional there.
- 追问 fold only when the follow-up adds something; 0–3 items.
- Formulas: Unicode in a code block (`A_i = (r_i − mean(r)) / (std(r) + ε)`) or inline (θᵢ = base^(−2i/d)). No LaTeX.

## Rules Chi set (binding)

1. **No pointers on a card.** No 出处 fold, no "书里/本书/作者", no question or chapter numbers (Q13.5, 第 7 章), no
   paper-as-citation lines, no file paths, no git, no "见另一张卡". Provenance lives only in the `aiei::` tags and in your
   claims file. A named method (DPO, YaRN, RULER) is content and fine; "Liu et al. 2023" as a reference is not.
2. **No filler.** Every line must tell something the rest of the card does not. No "本卡/本题/这道题", no meta sentences,
   no restating the question, no closing summary.
3. **Self-contained.** A term is defined in one clause at its first use in your chapter, unless an earlier leaf of
   your chapter teaches it. Base words need no definition: LLM, token, prompt, model, parameter, GPU, API, latency,
   throughput, training, inference, embedding, attention, transformer (chapters 1–5 still define attention-level
   internals in one clause when they need them).
4. **English technical terms, Chinese prose.** Plain spoken Chinese, short sentences. No Chinese translation of a term
   that engineers say in English.
5. **Depth = Sr/Staff.** The book's answers are a floor. Add what a Staff interviewer probes: live arithmetic (memory,
   FLOPs, cost, latency), the trade-off and when the answer flips, failure modes, how to measure it in production, and
   corrections where the standard answer is loose, outdated (the book is mid-2025; today is 2026-12) or wrong.
6. **Every number is checked.** Recompute arithmetic with `python3 -c`. Hardware specs, model configs, paper results:
   only what you are sure of; log each non-trivial claim in `research/domains/ai-interview/claims-tNN.md`
   (`card id | claim | basis`). Not sure → leave it off. Web search only for date- or version-sensitive claims, at
   most 2 per card; never name "the latest model" without checking.
7. **Phone layout.** Table first-column labels ≤ 4 汉字 (or one short English word); ≤ 4 columns. Mermaid:
   `flowchart TD` only, ≤ 8 nodes, every label ≤ 16 characters, no parentheses inside `[...]`. Code never wraps.
8. **Diagrams on ≥ 30% of your chapter's cards** (mermaid); a table is not a diagram.
9. **Length:** an answer stays under ~650 汉字; split into two cards (two steps) rather than cram.
10. **Generic.** Never mention Chi, his employers or projects. Open questions (motivation, project story) get a
   structure, what is scored, and a worked skeleton with placeholders.

## Gates (run after each leaf; all must pass before you report)

```
uv run python research/domains/ai-interview/check_cards.py tNN
uv run python scripts/plain_style.py vault/domains/ai-interview/cards/tNN/*.md
uv run python scripts/phone_diagrams.py vault/domains/ai-interview/cards/tNN
uv run python scripts/check_mermaid.py vault/domains/ai-interview/cards/tNN/*.md
uv run python scripts/card_len.py --over 800 vault/domains/ai-interview/cards/tNN/*.md
uv run trellis --domain ai-interview validate      # 0 errors
```

## Working rules

- **Resume rule:** start with `check_cards.py tNN --todo`; skip what already has a card.
- **Card by card:** read the section and the question, write one file, move on. Never generate cards with a script.
- Write only `vault/domains/ai-interview/cards/tNN/` and `research/domains/ai-interview/claims-tNN.md`. No skeleton
  or outline edits (report a misplaced question instead), no Anki, no git, no subagents.
- Final message (short): cards written (面试题 / 讲解), diagram share, gates status, the 5 claims you are least sure
  of, questions you think sit in the wrong leaf, and any place the book was wrong that you corrected.

## Lessons from verified chapters (read before writing)

- **t03:** a benchmark figure copied from the chapter could not be traced to any paper → a figure goes on a card only
  when you can name the study and the number is in it; otherwise state the finding without figures.
- **t03:** worked examples were internally inconsistent (a decomposition chain whose steps did not add up) → recompute
  every worked example end to end, not just the final number.
- **t03:** statistics were mis-framed (sample size off by 100 per arm; "59 runs detect a 5% failure rate" instead of
  "95% confidence the rate is below 5%") → state exactly what a statistic guarantees and recompute it.
- **t03:** a method's steps were embellished from memory (Auto-CoT) → describe a named method only as far as you are sure.
- **t04:** a paper's own names were paraphrased into wrong names (Self-RAG tokens are `[Retrieve]`, `[IsRel]`, `[IsSup]`,
  `[IsUse]`), and a protocol detail was stale (MCP remote transport is Streamable HTTP) → exact names and protocol
  details only when checked; an invented share ("一半以上的…") is never stated as data.
- **t13:** derived numbers (a W4A16/W8A8 crossover batch, a chunk-size budget) were given without their assumptions →
  every live calculation states its hardware, precision and utilisation, and says what it ignores; a contested
  finding (min-p vs top-p) is written as contested. Terms like tensor parallelism and all-reduce were used before any
  definition → one clause at first use.
- **t05:** the field moved since the book (mid-2025): benchmarks it calls discriminating are saturated (GPQA, MATH,
  SWE-bench Verified at the top) and the Open LLM Leaderboard was retired in March 2025 → anything about "current"
  benchmarks, leaderboards, models or tools is checked for 2026 before it goes on a card; a paper's headline figure
  keeps its condition (MT-Bench judge agreement >80% only without ties).
- **t01:** a single-model confidence interval was used to judge the gap between two models (the difference needs
  √2 more) → say which quantity an interval is for. Diagrams that only restate a table were removed → draw a diagram
  only for a loop, a branch or a flow; otherwise a table.
- **t02:** a reconciliation of two papers was attributed to the wrong cause, and a definition (OSI open-source AI)
  was stated from memory with a wrong requirement → for "why do A and B disagree" and for formal definitions, state
  only what the source says. **t06:** a card id collided with another chapter's → `check_cards.py` now checks ids
  across the whole deck.
- **t06:** a 讲解 card re-taught a topic the outline gives to another chapter (normalization belongs to t07) → before
  a 讲解 card, check the merge table at the end of `research/domains/ai-interview/outline.md` and the finished
  chapters' cards (`grep -l "<term>" vault/domains/ai-interview/cards/*/*.md`); if another chapter owns it, define it
  in one clause instead.
- **t08:** two experiments from one paper were merged into one false claim (Llama 3 annealing), and filter thresholds
  were misremembered (C4: ≥5 sentences, lines ≥3 words) → when a card combines facts from one paper, check they come
  from the same experiment; thresholds and recipe numbers only when checked.

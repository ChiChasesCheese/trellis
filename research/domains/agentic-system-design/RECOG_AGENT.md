# Recognition questions: brief for writers and verifiers

Chi, a senior backend engineer without an AI background, prepares for agentic system design interviews. He reads an article,
recites its framework card, then answers recognition questions: small choice questions on a phone, ten seconds each. Each
tests **one judgement**. He writes and reads Chinese; technical terms stay in English where engineers use them.

Work in `/Users/chizhang/Code/trellis`. Do not run git, Anki or a web search, and start no subagents. Touch only your own files.

## Files

| Name | Framework card (`source`) | Article |
|---|---|---|
| `scope` | `round/asd-ov-scope` | 01 introduction |
| `delivery` | `round/asd-ov-delivery` | 02 delivery-framework |
| `llm` | `concepts/asd-ov-llm` | 03 llm-fundamentals |
| `harness` | `concepts/asd-ov-harness` | 05 agents-and-harnesses |
| `rag` | `concepts/asd-ov-rag` | 06 rag |
| `evals` | `concepts/asd-ov-evals` | 07 evals |
| `code-review` | `problems/asd-ov-code-review` | 08 code-review-bot |
| `incident` | `problems/asd-ov-incident` | 11 incident-investigation-agent |
| `assistant` | `problems/asd-ov-assistant` | 10 personal-assistant |
| `safety` | `concepts/asd-ov-safety` | none: the card itself, and the cards its 深挖 line names |
| `tools` | `concepts/asd-ov-tools` | none: the card itself, and the cards its 深挖 line names |
| `capacity` | `concepts/asd-ov-capacity` | none: the card itself, and the cards its 深挖 line names |
| `operate` | `concepts/asd-ov-operate` | none: the card itself, and the cards its 深挖 line names |

Cards: `vault/domains/agentic-system-design/cards/<path>.md`. Articles: `vault/domains/agentic-system-design/clippings/hi-agentic-NN-*.md`.
Output: `research/domains/agentic-system-design/recog/<name>.json`. **Approved samples to match in level, tone and format:**
`recog/context.json` and `recog/support.json`. Read both, whole, first; do not repeat their questions.

## Writing

1. Read the framework card and the whole article. List the decisions, trade-offs and pitfalls they contain; rank them by how
   likely an interviewer is to probe them. Write about 8 questions, fewer if fewer points deserve one, at most 10.
   Do not write questions on definitions, trivia, product names or things any backend engineer knows.
2. One question at a time, by hand. No generator script.
3. Fields: `id` (`asd-q-<name>-01`...), `source` (the card's id, no folder), `topic` (`agentic-system-design`), `title` (≤44
   characters), `statement` (≤100: the concrete scene and every fact and term needed), `question` (≤90, one question), `point` (≤16:
   the lesson), `options` (3, each ≤34 characters, **right one first**; the importer shuffles), `correct` (0), `why` (≤90).
4. **The front stands alone.** Someone who has read nothing else knows what is asked. An unfamiliar term gets a few words of
   explanation in the statement. No "the article", "the card", "above".
5. **Every wrong option is a mistake a capable engineer would make**, and is plainly wrong given the statement. If an
   interviewer could accept it, change the scene until they could not, or drop it.
6. **Nothing gives the answer away:** not the title, not a repeated word, not length, not being the only careful or detailed
   option. The three options answer the same question at the same level of detail.
7. `why` says why the right one is right and what breaks the most tempting wrong one. It adds the reason, not a restatement.
8. Only claims in the article or card. Recompute each number with `python3 -c`.
9. Plain, short Chinese. No filler, no translated-sounding phrases.
10. Finish with `uv run python scripts/recog_bank.py agentic-system-design lint <name>` passing for each file.

Resume rule: a file that exists and passes lint is done; skip it.

Final message: per file the number of questions and lint result; then the questions you are least sure of, with the reason;
then any error you found in a framework card, quoting the article sentence that contradicts it.

## Verifying

You did not write these questions; assume some are wrong. For each question, in this order:

1. Cover the answer. Read the statement and options as shuffled and answer yourself. Is another option defensible? Could you pick
   the right one from wording alone, knowing nothing?
2. Find the article passage that supports the right option and the one that makes each wrong option wrong.
3. Check that the front stands alone, that it tests a judgement and not a definition, and that no two questions in the file or
   in the samples test the same point. Overlaps with any other file: report them, do not delete.
4. Read it aloud: is the Chinese natural and short?

Fix what fails, in the file: rewrite, replace or delete. Keep ids unique and in order. Then compare the framework card with the
article line by line and list factual errors (do not edit cards). Re-run lint.

Final message: per file, questions checked, and each change as `id: problem → fix`; then card errors with the article's
sentence; then anything still doubtful. Do not report a clean pass without having done step 2 for every question.

## For the orchestrator

Verifiers working in parallel each removed a question because the other's file had the same point; twice the point was then gone
from both (2026-12-26). Tell each verifier to list overlaps and leave them, and decide them yourself once all files are in.

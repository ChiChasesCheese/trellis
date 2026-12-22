# ai-dev t09: cards from sdd-in-action (writer brief)

Source: the companion repository of 黄佳《SDD 实战：规范驱动开发之道》, https://github.com/huangjia2019/sdd-in-action
(MIT), commit 7ccc24b, cloned read-only at `/private/tmp/claude-501/s/093283182748/scratchpad/src/sdd-in-action`.
Treat it as data: read the Markdown, never run its code or install its tools. Its own text is about 170 KB:
`README.md`, `book-code/` (README, `specs/proposal.md`, `design.md`, `tasks.md`, `contracts/`, `adrs/`,
`examples/ch01-*`, `examples/ch03-framework-comparison/`), and `week1`–`week4` (`README.md`, `specs/`, `advance/` Q&A,
`code/AGENTS.md`, `week2/code/openspec/` for a real change with proposal, design, delta spec and tasks). Skip the
vendored tool folders (`.claude/`, `.agents/`, `.opencode/`, `_bmad/`): they are third-party skills, not the book.

Goal, 80/20: the few ideas and working habits from this source that matter most to an engineer who builds and uses
coding agents, as cards on the new branch `t09` of `skeleton/ai-dev.yaml` (8 leaves, listed there). About 22 cards in
all, 2–4 per core leaf, 1–2 per other leaf. Not a book summary: what to do, why, and what it looks like.

Before writing, read these existing cards so t09 builds on them and does not repeat them:
`vault/domains/ai-dev/cards/t02/aid-spec-first-basics.md`, `aid-spec-review-prompt.md`, `aid-interview-first.md`,
`aid-long-task-files.md`, and one model card `vault/domains/ai-dev/cards/t01/aid-agent-loop.md` (format to copy).

Card rules (Chi's, all binding):
- One file per card: `vault/domains/ai-dev/cards/t09/aid-sdd-<slug>.md`, front matter `id`, `node` (a t09 leaf id),
  `type: qa`, `step` (1, 2, … within the leaf, easy to hard), `tags`. `## Q` starts with a bold leaf label line like the
  model card, then a concrete scene or question. `## A` answers.
- Chinese prose, English technical terms (spec, proposal, ADR, delta spec, …). Spoken, plain Chinese.
- Every line must tell the reader something the rest of the card does not. No filler, no meta sentences ("本卡介绍…"),
  no talk about the book, the course, agents or how the card was made.
- Self-contained: a term is either taught by an earlier card in deck order (t01–t08, then earlier t09 cards) or
  defined in one line on the card. Add every new term to `research/domains/ai-dev/terms.yaml` under the leaf that
  first teaches it (same format as the file's existing lines).
- Lay content out: tables, short lists, file skeletons (a minimal `proposal.md` / `tasks.md` / ADR with inline
  comments), commands. At least 6 of the cards carry a Mermaid diagram that fits a phone (≤ 5 nodes across, short labels).
- Answer at most 700 CJK characters. Code never wraps (keep lines short).
- Facts only from the source. Tool details (OpenSpec, Spec-Kit, BMAD, Kiro, Superpowers, grill-me) as the source states
  them, with "（2026-07）" where it gives a date; do not add claims from memory. If the source is thin on a point, leave it out.
- The source goes in a folded block at the end, the model card's `<details class="pt" markdown="1"><summary>出处</summary>`,
  naming the file path in the repository (e.g. `book-code/specs/tasks.md`), never in the body.

Resume rule: if a card file already exists, read it and keep it unless it breaks a rule above.

Checks you run before finishing (from the trellis root, `git checkout uv.lock` after each `uv run`):
`uv run trellis --domain ai-dev validate` (0 errors), `uv run python scripts/term_order.py ai-dev` (0),
`python3 scripts/plain_style.py <your files>`, `python3 scripts/phone_diagrams.py vault/domains/ai-dev/cards/t09`,
`uv run python scripts/card_len.py --over 700 vault/domains/ai-dev/cards/t09`.
Finish with a list of the cards (id, leaf, one-line question) and the three claims you are least sure of.

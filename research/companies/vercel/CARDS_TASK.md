# Task: write the cards the Vercel Agent prep needs, one unit per agent

Chi prepares for **Software Engineer, Vercel Agent** (NYC). The skill map (`SKILL_MAP.md`) was verified by reading every
cited card (`verify/`); your unit file `cards/<unit>.md` lists, leaf by leaf, the interviewer question, every point a
strong answer contains, the points **no card teaches yet**, and the existing cards to read first. You write the cards
that teach those points. Repo `/Users/chiserver/sessions/trellis`.

## The bar (Chi, 2026-12-15)

"绝对每个子 agent 以及你都不能为完成任务而完成，而是真的做到尽调，并且涵盖所有的内容，并且生成的叶子和框架以及卡片都能够自包含……
不能没有深度。" What that means for a card, checkably:
- **Every "write these" point in your unit file is taught by a card you write**, with the mechanism (how and why), not
  named. A point you cannot teach from a source you read goes into your report, never into a vague card.
- **Read before you write.** Read the existing cards the unit file lists for the leaf, in full, so you fill only what
  they lack and use their terms. Read the primary sources for facts: `catalog/raw/company.md` (Vercel, every fact with
  its URL), the docs and engineering posts it cites (fetch Vercel pages as `<url>.md` with curl), official docs for
  libraries (Python, httpx, asyncio, MCP spec, OpenTelemetry, Firecracker, GitHub, Slack APIs). A search snippet is not a
  source. If you cannot confirm a number, leave it out.
- **Self-contained and in order.** A card makes sense to a backend engineer who has read only the cards before it in
  the skeleton order. Every term is defined in one line the first time a card uses it, or is taught by a node the
  card's node `requires`. Never "上面", "本章", "见另一张卡".
- **No filler.** Every line tells Chi something the rest of the card does not: a mechanism, a number with its unit, a
  failure and how it shows, a decision and its cost, a concrete scene. No section kept for its name.
- **Interview-ready.** For each weight ≥ 4 leaf, one card is the spoken answer ("面试里被问 X，怎么答"): 4–7 bullets in
  the order Chi would say them, then the follow-ups an interviewer is likely to push on, with one-line answers.

## Where and how

- Write only into the card folders of the nodes your unit owns (the unit file says which). Do not edit skeletons; if a
  point truly needs a node that does not exist, say so in your report.
- Card files: `vault/<skeleton vault:>/cards/<top-node>/<id>.md` (copy the folder layout, id prefix and front matter of
  that domain's existing cards exactly; look at 3 of them first). Vercel domain: `vault/interviews/companies/vercel/deck/cards/<top-node>/vcl-<slug>.md`.
- Front matter: `id`, `node`, `type: qa`, `step` (study order inside the node, 1 = the basic card), and
  `replaces:` never (these are new cards). Body: `## Q` then `## A`.
- **Language.** Chinese prose; English technical terms kept in English, with a short Chinese gloss in full-width
  parentheses on first use when the domain does that. Code, commands, APIs, config keys stay as they are.
- **Length.** About 300–1,200 汉字 per answer. Bullets start with a short bold phrase. A small code block (≤ 25 lines)
  when code is the clearest answer; Python for code (Chi codes in Python), TypeScript only on `vercel:stack.reading-typescript`.
- **Diagrams.** At least 30% of your cards carry one: a mermaid flowchart, sequence or state diagram wherever a flow,
  architecture or state machine is the point. Quote labels with Chinese; ≤ 12 nodes. Render-check each:
  `uv run python -c "import sys; from trellis.render.diagrams import mermaid_svg; print(bool(mermaid_svg(open(sys.argv[1]).read())))" /tmp/x.mmd`
  must print True (write the block to a scratch file first).
- **General cards carry no company talk.** In ai-eng, ml-system-design, sr-craft, test-release, cdn-content, ai-dev,
  python, code-core: no "Vercel asks …", no "for this interview". A Vercel product may appear as one named example among
  others. Facts about Vercel's products live in the `vercel` domain, with the page and the date read in the card's source fold at the end
  (`<details class="pt" markdown="1"><summary>出处</summary> … <url>（2026-12-15 读） … </details>`, as existing cards do; `plain_style`
  bans a bare `来源：` line and the words 置信度 / 报告里 on learning pages), because the products are in beta and change.
- **Design problems** (`agentic-system-design:agents.*`): follow `vault/domains/ml-system-design/cards/genai/msd-genai-chat-assistant-*.md`:
  step 1 is the full answer (**全景**｜完整答案: requirements with numbers, scale estimate you compute, architecture
  diagram, data flow, the deep dives to raise, what each level adds); then one card per deep dive (the leaf's points);
  then the follow-ups. Numbers you state are computed on the card (show the arithmetic).
- **Practical-coding leaves** (`python:`, `code-core:`, `low-level-design:`): the card teaches the technique with a
  short reference implementation and the test that proves it; the runnable practice set is a separate task.

## Gate (run it yourself before you reply)

- `uv run trellis --domain <domain> validate`: 0 errors, and no `not_self_contained` or `leans_on_source` warning on your cards.
- `python3 scripts/plain_style.py <card>` on every card you wrote; `python3 scripts/phone_diagrams.py <your card folder>`.
- `uv run python scripts/term_order.py <domain>` reports 0 used before taught, for domains that keep
  `research/domains/<domain>/terms.yaml` (ai-eng and the newer domains). A plain backend word is not a taught term;
  a real term used before its leaf is defined on the card (`term（…）`) or the card moves.
- Every mermaid block render-checked. `git checkout -q uv.lock` after uv touched it.
- Resume rule: list your nodes' cards first; a point already taught by a card you wrote earlier is skipped.
- Never `git add` or commit; never touch Anki; no subagents. Web: at most 40 searches, primary sources first.

## Reply (at most 15 lines)

Cards written per node; for each leaf, which unit-file points each card teaches (ids); points you could not teach and
why; facts you could not confirm; the 5 claims you are least sure of (card id + line); problems you saw in existing cards.

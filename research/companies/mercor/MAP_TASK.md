# Task: map the question banks onto the vault, one unit per agent (coverage first, then what to write)

Chi (2026-12-18): "mercor 尽调生成 hm 轮和 agent 相关题库，然后和 vercel 整合成一个，确保我们搞完这个后 agent 相关面试 HM、HR
轮不用再准备别的，量可以大一点。" The research is done and verified:

- `research/companies/mercor/catalog/raw/hm_hr_questions.md`: 35 HM / HR question families (H01–H35), HR sections
  R1–R9, the candidate's questions, a model of the 20-minute call.
- `research/companies/mercor/catalog/raw/agent_questions.md`: 44 agent-team question families (X1–X44) that the
  Vercel bank lacks, plus practical-coding drills (section 5).
- `research/companies/mercor/catalog/raw/{company,role_team,loop,industry}.md`, `COMPANY_BRIEF.md`, and (local only)
  `sources/local/plan/mercor/people.md`.

Your unit takes some of those families and writes **one unit file**: for every family, what a strong answer contains,
which existing card teaches each point (you read the card), which points no card teaches, and where a new card belongs.
Card writers work from your file alone, so a point you mark "taught" that no card really teaches becomes a hole in
Chi's preparation, and a point you mark "write" that a card already teaches becomes a duplicate. Both are failures.

Repo `/Users/chiserver/sessions/trellis`. Write only `research/companies/mercor/cards/<unit>.md`. Do not touch
`vault/`, skeletons, Anki or git. No subagents. No web (the research is done; if a family needs a fact the research
lacks, write it under "open facts", do not guess).

## Method, per family

1. Read the family's row in the research file in full (prompts, what is screened, strong answer, failures).
2. Write the leaves it needs. A leaf is one interviewer question (verbatim from the research where one exists) plus
   every point a strong answer contains. Split a family into several leaves when its prompts need different answers;
   merge families that need the same answer and say so.
3. Find the existing cards. Search by meaning, not by one keyword: `grep -ril` over the card folders with several
   synonyms in English and Chinese, and the skeleton titles (`skeleton/*.yaml`). **Open and read every card you cite.**
   For each point write `taught: <card id>` (the card explains the mechanism), `mentioned: <card id>` (named, not
   explained) or `absent`.
4. For every `mentioned` or `absent` point, give the **home**: the existing skeleton node it belongs to
   (`domain:node.id`), following that domain's tree. Propose a new node only when no node fits: give the parent, an id
   in that skeleton's style and a Chinese title with English terms.
5. Weight 1–5: how likely the question is in an HM / HR round (units hm-*, hr-match) or in an agent-team loop (units
   x-*), times how much a weak answer costs. Use the research files' frequency ranks.
6. Order the leaves so that every term a leaf needs is taught by an earlier leaf or by a card you cite; give `requires`.

## The unit file format

```
# Unit `<unit>`: <what it covers>
Nodes the writer will own: <list of domain:node ids, existing and NEW>
Leaves: N. Points to write: M. Points already taught: K.

## <leaf id, e.g. H06a> · W<1-5> · covered | thin | missing · home `<domain:node.id>` (NEW under `<parent>`, title 「…」, if new)

**Interviewer question:** <verbatim prompt(s), each with its source tag from the research file>
**What is screened:** <one line>
**A strong answer contains (all points):**
1. …
**Coverage:**
1. taught: `<domain>:<card id>` | mentioned: `…` | absent
**Write these (points no card teaches):** <numbers>, each with the facts the card must carry and where they come from
**Existing cards to read first (do not duplicate):** `…`
**Known problems in cited cards (report, do not fix):** …
**Requires:** <leaf ids> · **Evidence:** <research file + section>
```

End the file with: a table `leaf | weight | status | home | cards to write (estimate)`, the proposed new nodes as one
YAML block per skeleton (ready to paste: `id`, `title`, `summary`), and "open facts".

## Units `hm-open`, `hm-deep`, `hm-ai`, `hr-match` (private; answers are about Chi)

These leaves are answered with Chi's own history, so the "existing cards" are his private material. Read all of it
before mapping:

- `vault/interviews/core/resume/resume.tex` (the only résumé source) and `vault/interviews/core/stories/S1 … S11`
  plus `SPOKEN_FORMAT.md`; `vault/interviews/core/Answers.md`, `Core.md`, `playbooks/`, `debrief/` if they hold answers.
- `vault/private/job-search/cards/` (29 cards: `screen/`, `evidence/`, `match/`) and `skeleton/private-job-search.yaml`.
- `vault/interviews/companies/millennium/deck/cards/hm/` and `deepdive/` (33 cards: his stories told for another
  company; the facts are reusable, the framing is not).
- `vault/interviews/rounds/narrative/cards/` except `amazon/` (method cards and four `nr-vcl-*` answers).
- Method: `research/agents/job-search-cards.md`.

Rules for these units:
- **Facts about Chi come only from those files.** For each point that needs a fact (a number, a decision, a date, a
  tool), name the file and quote the fact. Where his history has nothing, write `NO EVIDENCE` and what an honest
  answer says instead (the research files give the pattern for "experience is small or outside the day job"). Never
  propose a story he does not have.
- Opinions (why agents now, what makes agents unreliable, build versus buy, where the field goes) are positions Chi
  can defend: build each from the knowledge cards in `vault/domains/ai-eng`, `ai-interview`, `ai-literacy`,
  `ai-industry` and from what he did himself (`js-ev-agents`, `js-ev-llm`, the résumé's projects). Name the cards.
- Homes are in the private skeleton `private-job-search` (cards `vault/private/job-search/cards/<top>/js-<slug>.md`).
  Planned new nodes; refine the leaf list, keep the top nodes:
  - `hm` 招聘经理轮: `hm.call` (the 20-minute call: agenda, what gets a candidate cut, founder / values formats, AI-use
    policy inside the loop), `hm.pitch`, `hm.why-company`, `hm.why-agents`, `hm.intensity`, `hm.goals`,
    `hm.dd-method` and one `hm.dd-<project>` per project worth a deep dive, `hm.incident`, `hm.ownership`,
    `hm.speed-quality`, `hm.conflict`, `hm.failure`, `hm.feedback`, `hm.influence`, `hm.learning`, `hm.mentoring`.
  - `ai` AI 与 agent 话题: `ai.tools`, `ai.shipping`, `ai.judgement`, `ai.product`, `ai.ethics`, `ai.side-projects`,
    `ai.adoption`.
  - `screen` (exists; shared by every company, changed in place): new leaves for what startups add, e.g.
    `screen.equity`, `screen.startup-health`, `screen.trial`, `screen.checks`, `screen.ip`; say which existing
    `screen.*` cards need which line added.
  - `match.mercor-systems` and `match.vercel-agent`: per-company leaves (what the team does, JD line → evidence card,
    gaps, why here, the call plan, risks and how to ask about them, questions for this interviewer, comp and visa).
- Unit split: `hm-open` = H01–H05, H22, H23, H25, H27, H29, H32 and the call model (section 3); `hm-deep` = H06–H16,
  H26, H28, H30, H35; `hm-ai` = H17–H21, H24, H31, H33, H34; `hr-match` = sections 5, 6 and 9 of
  `hm_hr_questions.md`, plus the Mercor match leaf (from `company.md`, `role_team.md` section 6, `loop.md`,
  `people.md`, `COMPANY_BRIEF.md`) and the Vercel match leaf (from `research/companies/vercel/COMPANY_BRIEF.md`,
  `catalog/raw/official_jd.md` and the four `nr-vcl-*` cards, whose answers move into `match.vercel-agent`).
- These unit files name private facts, so they are private too: write them to
  `sources/local/plan/mercor/cards/<unit>.md` instead of `research/`.

## Units `x-sched`, `x-fleet-tasks`, `x-backend`, `x-ops`, `x-know`, `industry` (public; general knowledge)

- `x-sched` = X1–X4, X38, X19 and the drills in `agent_questions.md` section 5. `x-fleet-tasks` = X5–X12, X37.
  `x-backend` = X13–X18, X44. `x-ops` = X20–X26. `x-know` = X27–X36, X39–X43.
  `industry` = everything in `industry.md` plus the public company facts in `company.md` (business, money flow, funding,
  history, leadership, risks with dates, products, published engineering) as a new branch of the `industries`
  domain (`skeleton/industries.yaml`; read its three existing branches and their cards for the shape:
  value chain, core terms, where software matters, `<industry>.players.<co>`).
- Existing cards to search: `vault/domains/{ai-eng,ai-interview,ai-dev,ai-literacy,ai-industry,llm-inference,
  ml-system-design,system-design,bagu,kafka,k8s,sr-craft,test-release,python,low-level-design,cdn-content,payments}/cards`,
  `vault/interviews/rounds/code-core/`, `vault/interviews/companies/vercel/deck/cards`. `tracks/agent-engineer.yaml`
  lists what the agent deck already deals; `research/companies/vercel/SKILL_MAP.md` has the verified map of those.
- Homes follow each domain's tree: design problems → `agentic-system-design:agents.*` (or the system-design problem
  bank when the problem is not about AI); agent and eval knowledge → `ai-eng`; backend fundamentals → the domain that
  already teaches the neighbours (`system-design`, `bagu`, `kafka`, `sr-craft`, `test-release`); practical coding →
  `python`, `code-core`, `low-level-design`. Read the target skeleton before choosing.
- **General cards carry no company talk.** A Mercor engineering post is a named example with its numbers, not "Mercor
  asks". Company facts live only in the `industries` branch (public facts) and the private match leaf.
- Every family in your unit must end as `covered` (all points taught; name the cards), or as leaves to write. A family
  you judge not worth carding needs the reason (for example "X34: the Vercel bank covers it, leaves T2, T5").
- For design-problem leaves give: requirements with numbers, the scale estimate to compute, the components, the deep
  dives, the follow-ups, and the real system or post the answer draws on (`role_team.md`, `agent_questions.md`).

## Reply (at most 12 lines)

Leaves by status; points to write; new nodes proposed; the 5 coverage judgements you are least sure of (leaf + card);
open facts.

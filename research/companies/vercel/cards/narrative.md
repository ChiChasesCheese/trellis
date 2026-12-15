# Unit `narrative`: behavioural and round formats (private narrative domain)

Nodes you own: every node whose id starts with `narrative:` (and only those).
Leaves to fill: 5. Points to teach: 13.

## Q6 · W4 · thin · home `narrative:round.formats`

**Interviewer question:** Build a small feature in an hour or two while the interviewer watches, judged like a pull request. What do you cut and what must be polished?

**A strong answer contains (all points):**
- Scope to fit the time and say what you cut and why; skip CRUD and auth boilerplate; keep one vertical slice working end to end
- Handle empty, loading and error states, because the reviewer judges the user experience
- State the data model and be able to explain it; keep changes small and consistent with the existing codebase
- Write one or two tests on the part most likely to break; leave a short note of next steps
- Language is an open question (JD says strong TypeScript, Python a good fit): ask in the exploratory chat

**Points no card teaches yet (write these):**
- *absent*: Handle empty, loading and error states, because the reviewer judges the user experience
- *mentioned*: State the data model and be able to explain it; keep changes small and consistent with the existing codebase
- *mentioned*: Write one or two tests on the part most likely to break; leave a short note of next steps
- *absent*: Language is an open question (JD says strong TypeScript, Python a good fit): ask in the exploratory chat

**Existing cards to read first (do not duplicate):** `code-core:cc-round-formats-machine-coding` `code-core:cc-round-formats-hidden-vs-human` `code-core:cc-round-formats-take-home`

**Requires:** Q1, U1 · **Evidence:** CATALOG V2 (1 snippet report plus Sierra, Cursor first-hand posts at other companies)

## H1 · W3 · thin · home `narrative:bank.why-here`

**Interviewer question:** Tell me about a time you moved into a new technology or domain and did well.

**A strong answer contains (all points):**
- Pick the AI move: from payments backend to LLM apps (AikiCard on Next.js and Vercel; trellis as a Python CLI plus pipeline and a TypeScript site)
- Show the learning method: build to learn, read primary sources, ship something measurable, get feedback
- Quantify the result and what you would do differently
- JD frames this as the main hiring criterion: 'we hire for how quickly you learn'

**Points no card teaches yet (write these):**
- *mentioned*: Show the learning method: build to learn, read primary sources, ship something measurable, get feedback
- *mentioned*: Quantify the result and what you would do differently
- *absent*: JD frames this as the main hiring criterion: 'we hire for how quickly you learn'

**Existing cards to read first (do not duplicate):** `narrative:nr-amz-lp05` `narrative:nr-amz-r3-full` `career:car-learning-vs-earning`

**Known problems in cited cards (report, do not fix):** `narrative:nr-amz-lp05`: Only a story-picker (which story first) for the Learn and Be Curious principle; contains no story content or method.; `career:car-learning-vs-earning`: About choosing a job for growth, not about telling a technology-move story.

**Requires:** nothing · **Evidence:** JD R2

## H2 · W3 · thin · home `narrative:bank.why-here`

**Interviewer question:** What is the difference between a demo and an agent that works reliably in production? Give an example.

**A strong answer contains (all points):**
- Demo: happy path, one run, hand-picked input; production: long tail, concurrency, cost, abuse, partial failure
- Evidence of reliability: eval suite on real traces, pass^k, budgets, approvals, monitoring, rollbacks
- Own example: tie to a payments system that had to be correct under retries (idempotency, reconciliation) and to your own AI product's evals if you have any

**Points no card teaches yet (write these):**
- *mentioned*: Own example: tie to a payments system that had to be correct under retries (idempotency, reconciliation) and to your own AI product's evals if you have any

**Existing cards to read first (do not duplicate):** `ai-literacy:ail-agents-reliability-challenge` `narrative:nr-amz-lp02`

**Known problems in cited cards (report, do not fix):** `narrative:nr-amz-lp02`: Cited as the payments example but it only lists which stories to use for Ownership; no payments-under-retries story content.

**Requires:** T8, E3 · **Evidence:** JD B1

## H3 · W2 · missing · home `narrative:bank.why-here`

**Interviewer question:** Why Vercel, why agents, and what do you want to own on this team?

**A strong answer contains (all points):**
- Tie to the work: deploy-time context is a rare advantage for an agent (logs, builds, runtime), and the problem mixes infra, product and AI
- Be specific about a part you would own first (investigation quality, review precision, durable runtime)
- Ask questions that show you read the product docs (what evidence does the investigation cite, how are skills versioned)

**Points no card teaches yet (write these):**
- *absent*: Tie to the work: deploy-time context is a rare advantage for an agent (logs, builds, runtime), and the problem mixes infra, product and AI
- *absent*: Be specific about a part you would own first (investigation quality, review precision, durable runtime)
- *mentioned*: Ask questions that show you read the product docs (what evidence does the investigation cite, how are skills versioned)

**Existing cards to read first (do not duplicate):** `career:car-green-red-flags`

**Known problems in cited cards (report, do not fix):** `career:car-green-red-flags`: Generic questions for judging a team; not about asking product-specific, doc-informed questions of Vercel.

**Requires:** nothing · **Evidence:** inference

## H4 · W2 · thin · home `narrative:bank.why-here`

**Interviewer question:** How do you operate at senior or staff scope: ambiguity, ownership, influence?

**A strong answer contains (all points):**
- Define the problem before the solution; own outcomes end to end including on-call
- Posting pay band is labelled 'Staff level IC and above' for San Francisco; level is not being raised with the recruiter (Chi), but expect a staff-flavoured bar
- Use stories with decisions and numbers that survive follow-ups

**Points no card teaches yet (write these):**
- *absent*: Posting pay band is labelled 'Staff level IC and above' for San Francisco; level is not being raised with the recruiter (Chi), but expect a staff-flavoured bar
- *mentioned*: Use stories with decisions and numbers that survive follow-ups

**Existing cards to read first (do not duplicate):** `career:car-senior-to-staff-decide` `narrative:nr-amz-lp02` `narrative:nr-amz-s1-relp`

**Requires:** nothing · **Evidence:** JD pay note (read 2026-12-15)


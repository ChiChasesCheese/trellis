"""Leaves, part 1: F foundations, T tool calling and the loop, C context and skills, M MCP."""
from skillmap_lib import L

LEAVES = []
A = LEAVES.append

# ---------------------------------------------------------------- F
A(L("F1", "F", "You call an LLM API once. Walk me through what happens between your request and the tokens you get back, and what you are billed for.", 4, "covered", [],
    ["Text becomes tokens; the prompt (system, history, tool definitions, retrieved text) and the output share one context window",
     "Generation is autoregressive: prefill reads the whole prompt once, then decode emits one token at a time, each step conditioned on everything before it",
     "Stops on end-of-sequence, max_tokens or a stop sequence; a cut-off at max_tokens is a different failure from a natural stop",
     "Billing is per input token and per output token (output costs more); the model keeps no memory, so every call resends the history"],
    ["llm-inference:li-basics-generation-loop-autoregressive-loop", "llm-inference:li-basics-generation-loop-stop-conditions", "ai-literacy:ail-use-context-window-no-memory-resend", "ai-eng:aie-context-what-fills-window", "ai-eng:aie-cost-model-formula"],
    "Five cards teach loop, stop conditions, stateless resend, window contents and the price formula; no gap for this question.",
    "—", "Every agent question assumes it.", "JD B2 'LLM APIs (Anthropic, OpenAI, etc.)'"))

A(L("F2", "F", "The same prompt gives different answers on different runs. Is that a bug, and how do you make an agent as repeatable as it can be?", 3, "covered", ["F1"],
    ["Sampling (temperature, top-p) picks from a probability distribution; it is by design, not a bug",
     "Temperature 0 narrows but does not remove it: batching, floating-point order and silent provider model updates still change outputs",
     "Pin the model version, fix sampling settings, use a seed only where the API has one",
     "Consequence for the team: judge an agent on many trials (pass^k), not on one run"],
    ["ai-literacy:ail-quirks-nondeterminism-sampling", "ai-eng:aie-sampling-temperature", "ai-eng:aie-sampling-pin-down-output", "ai-dev:aid-non-determinism"],
    "Four cards cover sampling, pinning and why one run proves nothing.", "—", "Leads into evals (E3).", "inference: standard probe for agent reliability"))

A(L("F3", "F", "How do you get an LLM to return JSON your code can parse, and what still goes wrong?", 4, "covered", ["F1"],
    ["Three levels: ask in the prompt; JSON mode; schema-constrained decoding (the sampler masks tokens that would break the grammar); tool-call arguments are the same idea",
     "Constrained decoding guarantees syntax, not meaning: a valid enum value can still be the wrong one",
     "Still validate in code (pydantic) and on failure send the validation error back as feedback for one or two retries",
     "Truncation at max_tokens and refusals produce invalid or empty output; handle both explicitly"],
    ["ai-eng:aie-structured-outputs-four-layers", "ai-eng:aie-structured-outputs-json-mode", "ai-literacy:ail-use-structured-output-constrained-decoding", "python:craft-validated-construction-5-parse-dont-validate"],
    "Cards cover the layers, constrained decoding and parse-don't-validate.", "—", "Agents depend on it for tool arguments.", "JD B2 'prompt engineering'; inference"))

A(L("F4", "F", "What is an embedding, what is it good for in an agent product, and what can it not do?", 3, "covered", ["F1"],
    ["A model maps text to a vector so that similar meaning gives nearby vectors; search is nearest-neighbour by cosine or dot product",
     "Good for fuzzy matching of questions to docs, dedup of similar errors or tickets, clustering",
     "Bad at exact identifiers (error codes, request ids, version numbers) and at negation; pair with keyword search",
     "Index must be rebuilt or updated when the corpus changes, and the embedding model fixes the vector space"],
    ["ai-literacy:ail-use-vector-search-embedding-model", "ai-eng:aie-hybrid-search-why", "ai-eng:aie-index-freshness-update"],
    "Embedding, hybrid and freshness cards exist; the question is answered across them.", "—", "Backs R-area.", "JD B2 'retrieval augmented generation (RAG)'"))

A(L("F5", "F", "Why do models invent things, and which defences actually reduce it for an agent that reads logs and code?", 3, "covered", ["F1"],
    ["The model predicts plausible text, not verified facts; a missing fact is filled in",
     "Defences: ground in retrieved or tool-fetched evidence, require citations to specific lines or ids, verify claims by running a tool, let the model say 'not found'",
     "Temperature 0 is not a defence",
     "For incident work the output must point to evidence a human can open in one click (see I9)"],
    ["ai-literacy:ail-use-hallucination-why-models-make-things-up", "ai-literacy:ail-use-hallucination-four-defenses", "ai-eng:aie-rag-failure-seven-points"],
    "Why and the four defences are covered; the log-citation application is added in I9.", "—", "", "inference"))

A(L("F6", "F", "When do you turn on a reasoning model or a large thinking budget, and what does it cost?", 3, "covered", ["F1"],
    ["Reasoning models spend hidden output tokens thinking first; good for multi-step diagnosis and planning, wasteful for lookups and formatting",
     "Thinking tokens are billed as output and add latency before the first visible token",
     "Set effort per step (prepareStep-style): high for planning/root-cause, low for extraction",
     "Thinking text is not a faithful trace of the real computation; do not audit with it"],
    ["ai-eng:aie-reasoning-budget-tradeoff", "ai-literacy:ail-models-reasoning-overthink-unfaithful", "ai-literacy:ail-models-reasoning-challenge"],
    "Budget trade-off, overthinking and the effort challenge are all covered.", "—", "", "inference"))

# ---------------------------------------------------------------- T
A(L("T1", "T", "When do you build a fixed workflow and when an agent? What is the simplest thing that works?", 5, "covered", ["F1"],
    ["Workflow: code decides the path (chain, route, parallelise, orchestrator-workers, evaluator-optimiser); agent: the model decides the next step in a loop",
     "Start with one call, then a workflow, and only move to an agent when the path cannot be written down in advance",
     "Agents cost more latency, money and reliability (errors compound per step), so the reason must be flexibility the task really needs",
     "Vercel's own lesson: pick tasks with 'low cognitive load and high repetition' and keep a human on the consequential decision"],
    ["ai-literacy:ail-agents-loop-workflow-vs-agent", "ai-eng:aie-workflow-five-patterns", "ai-eng:aie-workflow-pattern-match", "bagu:bagu-loop-react-planning-1-agent-vs-workflow"],
    "Four cards cover the distinction and five patterns; Vercel's 'sweet spot' quote is added from its blog.", "—", "Opens most agent rounds.",
    "JD 'multi-step reasoning'; blog-learned 2026"))

A(L("T2", "T", "A model can only output text. How does tool calling let it act? Draw one full round trip.", 5, "covered", ["F1"],
    ["You send tool definitions (name, description, JSON-schema parameters); the model replies with a call request (tool name + arguments + call id), not the result",
     "Your code executes it, appends a tool-result message carrying the same call id, calls the model again; the model then answers or asks for another call",
     "Client-executed vs provider-executed tools; tool_choice (auto, required, a named tool, none) steers whether it must call",
     "Tool definitions cost tokens on every request"],
    ["ai-literacy:ail-use-tool-calling-round-trip", "ai-literacy:ail-use-tool-calling-client-server-tool-choice", "ai-eng:aie-tool-function-calling"],
    "Round trip, who executes, tool_choice and token cost are covered in three cards.", "—", "Foundation of everything in T.", "JD D2 'coordinate tools, APIs'"))

A(L("T3", "T", "Live coding: write the agent loop in Python against a model client, with two tools, a step limit and tests that need no real LLM.", 5, "thin", ["T2"],
    ["Skeleton: messages list; while step < max_steps: response = model(messages, tools); append the assistant message; if no tool calls: return the text",
     "For each tool call: look up by name, validate arguments against the schema, execute (with timeout), append a tool message with the matching call id; unknown tool or bad arguments become an error observation, not an exception",
     "Termination by no-more-calls, max steps, token or cost budget, or a dedicated 'finish' tool; on a limit return partial work and say it stopped",
     "Test with a scripted fake model that returns a fixed sequence of tool calls; assert on the message transcript, not on prose",
     "Keep model, tools and loop as separate seams so each can be faked (injected clock, injected model)"],
    ["ai-eng:aie-agent-loop-basics", "ai-eng:aie-agent-loop-stop-budget", "python:craft-seams-for-testing-4-inject-not-patch"],
    "Concept cards exist (loop, stop condition), but no card shows the code skeleton, tool-call-id pairing, error-as-observation inside the loop or the scripted-fake-model test; Chi has to assemble it live.",
    "ai-eng:t04.agent-loop-stop-condition-max-steps-budget", "Chi's scope: practical coding is the high-weight round; Python.", "JD D2; inference from agent-engineer interview banks (Section B pending)"))

A(L("T4", "T", "The model returns three tool calls in one turn. How do you run them, and when must you not run them in parallel?", 4, "missing", ["T3"],
    ["Independent read-only calls (three log queries) run concurrently with asyncio.gather or a TaskGroup under a semaphore; results go back matched by call id, in any order",
     "Calls that depend on each other cannot be in the same turn; calls with side effects on the same resource are serialised or rejected",
     "One failure must not cancel its siblings' results: return per-call errors (return_exceptions or catch inside each task)",
     "Each call needs its own timeout; a hung tool must not hold the turn"],
    [],
    "No card ties parallel tool calls to asyncio, call-id matching and partial failure; the asyncio mechanics exist (see P2) but not in the agent setting.",
    "ai-eng:t04.agent-loop-stop-condition-max-steps-budget", "", "inference: standard follow-up to T3"))

A(L("T5", "T", "How do you design a tool for an agent? What makes models call tools badly?", 5, "covered", ["T2"],
    ["Name and description are the documentation the model reads; state when to use it, preconditions, and what it returns",
     "Narrow, typed parameters with enums beat free text; a fat 'run_sql' invites over-reach",
     "Return concise, relevant, identifiable results (ids the next call can use), not raw dumps",
     "Failure types: invalid tool, invalid parameters (schema catches), valid call with wrong values (hardest)",
     "Fewer, well-separated tools beat many overlapping ones"],
    ["ai-eng:aie-tool-function-calling", "ai-eng:aie-tool-failure-modes", "ai-literacy:ail-use-tool-calling-failure-modes", "ai-literacy:ail-use-tool-calling-challenge"],
    "Mechanism, three failure types, four online failure modes and a worked challenge.", "—", "Maps to JD D3 'tool integrations'.", "JD D3"))

A(L("T6", "T", "A tool call fails or the model sends bad arguments. What does the loop do next?", 4, "covered", ["T3", "T5"],
    ["Return the error as the observation so the model can correct itself; keep messages specific ('field x must be one of …')",
     "Retry only transient errors (429, timeout, 5xx) with backoff and jitter; never retry 4xx or permission errors",
     "Detect repeated identical failing calls and break the loop or escalate; circuit-break a dead dependency",
     "Cap total retries per run so one bad tool cannot burn the budget"],
    ["ai-eng:aie-error-as-observation", "ai-eng:aie-error-retry-circuit", "ai-eng:aie-rate-limit-429-retry-fallback", "bagu:bagu-retry-1-what-to-retry"],
    "Observation pattern, retry classes, backoff and circuit breaking are covered.", "—", "", "inference"))

A(L("T7", "T", "Which tools may the agent run on its own and which need approval? How do side effects survive retries?", 5, "covered", ["T5"],
    ["Tier by reversibility: read (auto), reversible write (auto or one-click), irreversible or costly write (explicit approval showing exact target)",
     "Anything that can be retried or replayed (loop retry, workflow step retry) needs an idempotency key or a check-then-act guard",
     "Timeout means 'unknown', not 'failed': query the outcome before redoing",
     "Chi's payments background applies directly: idempotency keys, unknown outcome and reconciliation"],
    ["ai-eng:aie-tool-side-effect-tiers", "ai-eng:aie-tool-idempotency-retry", "ai-eng:aie-hitl-approval-points", "python:craft-idempotency-key-stores-result-1-claim-run-store"],
    "Side-effect tiers, idempotency key, approval points and the stored-result pattern.", "—", "", "JD D1 'taking real actions on your behalf'"))

A(L("T8", "T", "An agent run took 60 steps and cost far more than expected. What controls do you build in?", 4, "covered", ["T3"],
    ["Hard limits in code, not in the prompt: max steps, max tokens or dollars per run, wall-clock deadline",
     "Why: with per-step success p, a 20-step run succeeds with p^20 (0.95 gives about 36%)",
     "On limit: stop, return what was learned, name what is unfinished, never silently continue",
     "Detect loops (same call, same arguments) and goal drift; log every step for the trace"],
    ["ai-eng:aie-agent-loop-stop-budget", "ai-eng:aie-agent-compounding-errors", "ai-literacy:ail-agents-reliability-challenge", "ai-eng:aie-quota-budget-exercise"],
    "Stop conditions, compounding error arithmetic and budgets are covered.", "—", "", "JD B1 'difference between a demo and a system that works reliably at scale'"))

A(L("T9", "T", "Plan first or act step by step? When is reflection worth its cost?", 3, "covered", ["T3"],
    ["Separate planning from execution when steps are costly or irreversible: generate a plan, validate it (tools exist, order is sane, cost is bounded), then execute",
     "ReAct-style interleaving is cheaper to build and adapts to surprises but drifts on long tasks",
     "Reflection (critique the last result) helps when a verifier exists (tests, schema); without ground truth it mostly adds tokens"],
    ["ai-eng:aie-agent-planning-decouple", "bagu:bagu-loop-react-planning-1-agent-vs-workflow"],
    "Planning/execution split and ReAct are covered.", "—", "", "inference"))

A(L("T10", "T", "You have 17 specialised tools and the agent is slow and brittle. What would you try?", 4, "thin", ["T5"],
    ["Vercel's own data (d0 text-to-SQL agent): 17 tools replaced by one bash tool over a sandbox holding the semantic layer as files plus an ExecuteSQL tool",
     "Reported: 274.8s to 77.4s, success 80% (4 of 5) to 100% (5 of 5), tokens about 102k to 61k, steps about 12 to 7 (a five-query sample, small)",
     "Lesson stated: each tool is a decision made for the model; scaffolding that reimplements ls/grep/cat is a liability once the model is strong",
     "Condition: the files must be well documented; messy data layers produce faster wrong answers",
     "When custom tools still win: auth-gated or side-effecting operations, results too big to read, need for structured validation"],
    ["ai-eng:aie-mcp-token-bloat", "ai-eng:aie-tool-function-calling"],
    "Cards teach tool design and code-execution-over-MCP, but not 'one general tool over a filesystem' as a design choice, nor its limits; the Vercel numbers are only in the blog.",
    "ai-eng:t04.tool-design-agent-computer-interface", "Direct evidence of how the team thinks.", "blog-d0 (read 2026-12-15); JD D3"))

A(L("T11", "T", "When do you split work across subagents, and what do you pay for it?", 4, "covered", ["T8"],
    ["Orchestrator plans and merges; each subagent gets a clean context and only the tools it needs, returns a short summary",
     "Gains: parallel independent work, keeps the main window free of 50 tool calls of noise, tool isolation",
     "Costs: tokens multiply, hand-off loses detail, debugging is harder; Anthropic's research system reported large gains on breadth tasks at about 15x tokens",
     "Do not split tightly coupled work"],
    ["ai-eng:aie-subagent-context-isolation", "ai-eng:aie-multi-agent-when-split", "ai-literacy:ail-agents-multi-agent-orchestrator-workers", "ai-literacy:ail-agents-multi-agent-handoff-loss", "ai-dev:aid-subagents-cost"],
    "Five cards: isolation, when to split, orchestrator-workers, hand-off loss and cost.", "—", "eve (Vercel) models subagents as tools with their own sandbox.", "blog-eve (2026-12-15); JD 'multi-step'"))

A(L("T12", "T", "The user says 'stop' while the agent is mid-run, or the user changes the goal. What should happen?", 3, "missing", ["T3", "T7"],
    ["Cancellation must be cooperative and fast: stop launching new tool calls, cancel in-flight calls where safe, never abandon a half-applied write",
     "Persist what was done so a follow-up ('continue', 'undo') has context",
     "Steering messages arriving mid-run are queued and read at the next step boundary",
     "Vercel's Slack surface: '@Vercel stop' interrupts; AI SDK has a steering-message stream part and a loop that can be extended by queued messages"],
    [],
    "No card covers interrupt and steering semantics for a running agent.",
    "ai-eng:t04.human-in-the-loop-approval-escalation", "", "agent-slack (2026-12-15); aisdk-loop; aisdk-stream"))

# ---------------------------------------------------------------- C
A(L("C1", "C", "The agent's context fills up during a long task. What do you put in the window and what do you do when it is nearly full?", 5, "covered", ["T3"],
    ["Goal: the smallest set of high-signal tokens; more is not better (context rot, lost-in-the-middle)",
     "Four levers: compaction (summarise and continue), clear old tool results, structured notes outside the window, subagents with fresh windows",
     "Compaction is lossy: FIFO drops the original goal; keep the task statement and constraints pinned",
     "Order matters for cost: stable prefix first (see C3)"],
    ["ai-eng:aie-context-engineering-budget", "ai-literacy:ail-use-context-engineering-four-techniques", "ai-literacy:ail-agents-context-memory-compaction", "ai-eng:aie-memory-compaction-loss", "ai-literacy:ail-use-context-engineering-agent-gets-dumber"],
    "Five cards cover budget, four levers, compaction loss and the 'agent got dumber' diagnosis.", "—", "Core of the role ('context engineering').", "JD D5 'loads each one only where it's needed'"))

A(L("C2", "C", "A tool returns 40 MB of logs. How do you let the agent use them without blowing the window?", 5, "thin", ["C1", "T5"],
    ["Never return raw: tools take filters (time range, deployment id, route, status, level, text query) and return counts and a bounded sample first",
     "Aggregate before reading: group by error fingerprint, show top N with counts, first/last seen, one example each",
     "Return a handle plus a summary; a second tool pages or greps the handle on demand; hard byte cap with an explicit 'truncated, N more' marker",
     "Redact secrets before the text reaches the model (G6)",
     "Alternative: write the data into a sandbox file and let the agent grep it, so it never enters the window (d0 pattern)"],
    ["ai-literacy:ail-use-context-engineering-four-techniques", "ai-literacy:ail-use-tool-calling-failure-modes"],
    "Cards say 'clear old tool results' and 'result too big' but nothing teaches how to design a log tool's output (filters, aggregate-first, handles, truncation markers).",
    "ai-eng:t04.context-engineering", "The role's central data problem.", "JD D1/D3 'answers … with the authority of someone who has read the logs'"))

A(L("C3", "C", "What does prompt caching cache, why does the order of the prompt matter, and what breaks it in an agent loop?", 4, "covered", ["C1"],
    ["Providers cache the KV state of an exact prefix; a hit needs an identical prefix, so put stable content (system prompt, tool definitions, skills index) first and volatile content (timestamps, per-user text) last",
     "In a loop the history only grows at the end, so caching works naturally if you append and never rewrite earlier turns",
     "Breakers: editing earlier messages, reordering tool definitions, injecting a timestamp at the top, changing the tool list mid-run (inference: also swapping skills in the middle)",
     "Cache hits are billed at a reduced read rate; writes can cost more; TTL is short"],
    ["ai-eng:aie-prompt-caching-prefix", "ai-eng:aie-prompt-caching-ordering", "ai-literacy:ail-use-prompt-caching-kv-prefix", "ai-literacy:ail-use-prompt-caching-vs-batch"],
    "Four cards cover mechanism, ordering and caching vs batch; the agent-loop and dynamic-skill implications are inferred, not in a card.", "—", "Ties to C6/Y6.", "AI Gateway docs list caching: 'auto'"))

A(L("C4", "C", "What is a skill, how does an agent load it, and how is it different from a tool, an MCP server and a context file?", 5, "thin", ["C1", "T2"],
    ["Open Agent Skills format: a directory with SKILL.md (YAML frontmatter: name up to 64 chars, lowercase-hyphen; description up to 1024 chars saying what it does and when to use it) plus optional scripts/, references/, assets/",
     "Progressive disclosure: about 100 tokens of name+description per skill loaded at startup; the SKILL.md body (recommended under 5,000 tokens, under 500 lines) loads only when the agent activates it; references and scripts load on demand",
     "The description is the routing signal: the model decides from it, so vague descriptions mean a skill is never used",
     "Skill = instructions and procedures (how); tool = executable capability (do); MCP = standard plug for tools and data; context file = always-on rules",
     "A skill can carry scripts the agent runs, which makes third-party skills a supply-chain risk"],
    ["ai-dev:aid-skills", "ai-literacy:ail-agents-context-memory-four-levers", "ai-literacy:ail-agents-mcp-vs-neighbours"],
    "Three cards give the idea and the comparison, but not the format limits, the three loading levels or description-writing rules; those come from agentskills.io.",
    "ai-dev:t03.skills-slash-commands", "JD names skills three times.", "skills-spec (read 2026-12-15); JD D3, D5"))

A(L("C5", "C", "Skills or an always-loaded AGENTS.md: which gets the agent to use framework knowledge it was not trained on, and why?", 5, "missing", ["C4"],
    ["Vercel's eval (Next.js 16 APIs not in training data): no docs 53%; skill with default behaviour 53% (never invoked in 56% of cases); skill plus explicit instructions 79%; AGENTS.md with a compressed docs index 100% (index cut from about 40 KB to 8 KB)",
     "Their explanation (a working theory, not tested): with a skill the agent must decide to look something up and when; an always-present index removes the decision and the sequencing problem",
     "Wording matters: 'explore the project first, then invoke the skill' beat 'you MUST invoke the skill'",
     "Costs: the index sits in context every turn; results are from one suite and one vendor, model unnamed",
     "Takeaway for a skill runtime: make activation reliable (clear descriptions, explicit triggers, or force-load by surface/task) rather than assuming the model will pull"],
    [],
    "The comparison of always-on versus on-demand context is not in any card; only the generic 'when does it enter the window' table exists.",
    "ai-dev:t03.skills-slash-commands", "Directly relevant to the JD's dynamic skill injection.", "blog-agentsmd (read 2026-12-15)"))

A(L("C6", "C", "What goes in a context file like AGENTS.md, and what should you delete?", 3, "covered", ["C1"],
    ["Only what the agent cannot discover by reading the repo: test and build commands, non-obvious conventions, traps; every line is paid for on every task",
     "Delete what the code already shows, vague exhortations, and stale instructions",
     "Cross-tool: AGENTS.md is the shared name; Claude Code reads CLAUDE.md and can import AGENTS.md",
     "Vercel Code Review reads AGENTS.md, CLAUDE.md and CONTRIBUTING.md for affected areas and treats them as context, not instructions"],
    ["ai-dev:aid-ctxfile-what", "ai-dev:aid-ctxfile-prune", "ai-dev:aid-ctxfile-cross-tool"],
    "Three cards.", "—", "", "agent-pr (2026-12-15)"))

A(L("C7", "C", "What state should live outside the context window, and how does a long task survive a context reset?", 3, "covered", ["C1"],
    ["Three memories: weights, context (short-term), external stores (retrieved on demand)",
     "Long tasks: progress file, feature list, git history; a new session reads them and continues, instead of trusting a fuzzy summary",
     "Do not let a later session declare the job done because it sees partial progress"],
    ["ai-eng:aie-memory-three-kinds", "ai-dev:aid-long-task-files"],
    "Two cards.", "—", "", "inference"))

# ---------------------------------------------------------------- M
A(L("M1", "M", "What is MCP, what problem does it solve, and how does it relate to plain tool calling?", 4, "covered", ["T2"],
    ["Open protocol: write an MCP server once, any MCP client uses it, so N apps times M tools becomes N plus M",
     "Server exposes tools (and resources, prompts); the client lists them and the model calls them via normal tool calling",
     "Tool calling is the message format; MCP is the plug standard; skills are instructions; A2A is agent to agent"],
    ["ai-literacy:ail-agents-mcp-what-and-why", "ai-literacy:ail-agents-mcp-vs-neighbours", "ai-dev:aid-mcp-cli"],
    "Three cards cover purpose, neighbours and CLI-versus-MCP; transports (stdio, streamable HTTP) are not in them.", "—",
    "Vercel supports MCP (Observability MCP exists; eve uses MCP connections).", "JD D3; docs observability 'MCP'"))

A(L("M2", "M", "You connect 20 MCP servers. What breaks, and what is the security posture?", 4, "covered", ["M1", "C1"],
    ["Every tool definition occupies the window (about 300 tokens each is a rule of thumb) and more tools mean more mis-selection; load only what the task needs or let code execution discover tools lazily",
     "Tool descriptions and tool results come from third parties: treat them as untrusted input (tool poisoning, indirect injection)",
     "Remote servers need real auth with per-user scoped tokens; the model must never see credentials (eve brokers connections so it does not)",
     "Intermediate results should not round-trip through the model when code can move them"],
    ["ai-literacy:ail-agents-mcp-cost-and-trust", "ai-eng:aie-mcp-token-bloat", "ai-dev:aid-supply-chain"],
    "Cost and trust cards plus token-bloat; credential brokering is added from eve docs.", "—", "", "blog-eve (2026-12-15)"))

A(L("M3", "M", "Live coding: write a small MCP server in Python that exposes two tools. What must it get right?", 4, "missing", ["M1", "T5"],
    ["Declare tools with names, descriptions and JSON-schema input; return structured content and mark errors as errors rather than throwing transport faults",
     "Choose transport: stdio for a local subprocess, streamable HTTP for remote; remote needs authentication and rate limits",
     "Keep tool output bounded; paginate; make write tools idempotent and clearly labelled",
     "Test by calling the server with a client in-process, not through a model"],
    [],
    "No card shows the server side or the transports.", "ai-eng:t04.mcp", "Likely practical task for an agent-platform role.",
    "inference; Vercel docs mention MCP support (Observability MCP)"))

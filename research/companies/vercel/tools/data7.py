"""Homes after verification (2026-12-15, orchestrator): where the cards for each leaf still to fill are written.

A leaf's general points go to HOMES[leaf]. Points that are facts about Vercel's own products go to the vercel node of
VERCEL_TOPICS instead, whatever the leaf's home. NEW_NODES are created in the skeletons before any card is written.
Corrections to the first map: incident method lives in sr-craft t05 (Reliability & incidents), not t04 (Technical
decisions); agent design problems get one leaf each in a new ml-system-design branch instead of all sharing
genai.chat-assistant; sandbox and AI-interface knowledge get their own children in ai-eng.
"""

HOMES = {
    # F foundations
    "F3": "ai-eng:t06.structured-outputs-constrained-decoding-guardrai",
    "F4": "ai-eng:t01.embedding",
    "F5": "agentic-system-design:agents.investigation",
    # T tool calling and the loop
    "T1": "ai-eng:t04.workflow-patterns-prompt-chaining-routing-parall",
    "T3": "low-level-design:ai.agent-loop",
    "T4": "ai-eng:t04.agent-loop-stop-condition-max-steps-budget",
    "T5": "ai-eng:t04.tool-design-agent-computer-interface",
    "T7": "ai-eng:t04.tool-idempotency-permissions-side-effect",
    "T9": "ai-eng:t04.agent-planning-planning-execution-reflection-too",
    "T10": "ai-eng:t04.tool-design-agent-computer-interface",
    "T12": "ai-eng:t04.human-in-the-loop-approval-escalation",
    # C context and skills, M MCP
    "C2": "ai-eng:t04.context-engineering",
    "C4": "ai-dev:t03.skills-slash-commands",
    "C5": "ai-dev:t03.skills-slash-commands",
    "C6": "ai-dev:t03.context-file",
    "M2": "ai-eng:t04.mcp",
    "M3": "ai-eng:t04.mcp",
    # S sandbox: new children of the sandbox leaf
    "S1": "ai-eng:t04.agent-sandbox-execution-environment.threat-model",
    "S2": "ai-eng:t04.agent-sandbox-execution-environment.isolation",
    "S3": "ai-eng:t04.agent-sandbox-execution-environment.egress",
    "S4": "ai-eng:t04.agent-sandbox-execution-environment.credentials",
    "S5": "ai-eng:t04.agent-sandbox-execution-environment.limits",
    "S6": "ai-eng:t04.agent-sandbox-execution-environment.state",
    "S7": "ai-eng:t11.multi-tenant-quota-budget-cost-attribution",
    "S8": "ai-eng:t04.agent-sandbox-execution-environment.code-vs-tools",
    # D durable execution
    "D2": "ai-eng:t04.durable-execution-checkpoint",
    "D3": "ai-eng:t04.durable-execution-checkpoint",
    "D5": "ai-eng:t04.human-in-the-loop-approval-escalation",
    "D6": "ai-eng:t04.durable-execution-checkpoint",
    "D7": "ai-eng:t04.durable-execution-checkpoint",
    "D8": "ai-eng:t11.orchestration-pipelines-queue-workflow-engine-as",
    "D9": "ai-eng:t04.durable-execution-checkpoint",
    # R retrieval
    "R3": "ai-eng:t03.agentic-retrieval-graphrag",
    "R4": "ai-eng:t03.retrieval-logs-metrics",
    "R5": "agentic-system-design:agents.support",
    # E evals
    "E1": "ai-eng:t05.evals-evaluate-debug-change",
    "E2": "ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec",
    "E3": "ai-eng:t05.eval-statistical-power-sample-size-confidence-in",
    "E4": "ai-eng:t05.eval-code-review-agent",
    "E5": "ai-eng:t05.eval-investigation-agent",
    "E8": "ai-eng:t05.regression-tests-ci-gate",
    # G guardrails
    "G2": "ai-eng:t06.direct-indirect-prompt-injection",
    "G3": "ai-eng:t06.excessive-agency-least-privilege",
    "G4": "ai-eng:t04.human-in-the-loop-approval-escalation",
    "G5": "ai-eng:t06.system-prompt-leakage-data-exfiltration",
    # O observability, cost, latency, gateway
    "O1": "ai-eng:t08.trace-span",
    "O2": "ai-eng:t07.cost-model-input-output-cache-read-write",
    "O3": "ai-eng:t07.latency-ttft-tpot-end-to-end",
    "O4": "ai-eng:t11.llm-gateway-api-routing-key-rate-limit-audit",
    # I incident investigation (the human method; the agent design is Y1)
    "I1": "sr-craft:t05.effective-troubleshooting",
    "I2": "sr-craft:t05.tie-regression-to-change",
    "I3": "sr-craft:t05.alert-quality",
    "I5": "cdn-content:runtimes",
    "I6": "test-release:triage.build-failures",
    "I8": "sr-craft:t05.effective-troubleshooting",
    "I9": "sr-craft:t05.investigation-report",
    "I10": "cdn-content:security-cost.abuse",
    # K code review agents
    "K1": "ai-dev:t04.reviewer-session",
    "K2": "ai-dev:t04.small-diff-review",
    "K3": "agentic-system-design:agents.code-review",
    "K4": "ai-dev:t04.end-to-end-verification",
    "K5": "ai-dev:t02.small-commits",
    # B builds, N web runtime
    "B1": "vercel:platform.deployments",
    "B2": "vercel:platform.deployments",
    "B3": "vercel:platform.deployments",
    "N2": "vercel:platform.functions",
    "N4": "cdn-content:networking.dns-tcp-tls",
    "N5": "cdn-content:runtimes",
    # U surfaces and Q product sense: a new ai-eng branch t12
    "U1": "ai-eng:t12.streaming",
    "U2": "ai-eng:t12.progress-and-approvals",
    "U3": "ai-eng:t12.generative-ui",
    "U4": "ai-eng:t12.slack",
    "U5": "ai-eng:t12.cli",
    "U6": "ai-eng:t12.one-agent-many-surfaces",
    "Q1": "ai-eng:t12.good-ai-interaction",
    "Q3": "ai-eng:t08.quality-metrics-business-metrics",
    "Q5": "sr-craft:t03.prioritization-frameworks",
    "Q6": "narrative:round.formats",
    # P Python practical coding (the runnable versions live in the kit's practice/)
    "P1": "python:asyncio.gather-wait-timeout",
    "P3": "python:asyncio.streams-protocols",
    "P4": "code-core:input.structured",
    "P5": "python:craft.patterns.append-only-log-derived-state",
    "P7": "python:craft.idioms.validated-construction",
    "P8": "python:craft.architecture.seams-for-testing",
    "P9": "python:craft.patterns.dependency-graph-cycle-detection",
    "P10": "python:craft.patterns.bounded-containers-every-dict-has-an-exit",
    # TS, V Vercel facts
    "TS1": "vercel:stack.reading-typescript",
    "TS2": "vercel:stack.reading-typescript",
    "V1": "vercel:agent.product",
    "V2": "vercel:stack.sandbox",
    "V3": "vercel:stack.workflow",
    "V4": "vercel:stack.ai-sdk",
    "V5": "vercel:stack.eve-skills",
    "V6": "vercel:platform.observability",
    # Y design problems: one leaf each
    "Y1": "agentic-system-design:agents.investigation",
    "Y2": "agentic-system-design:agents.code-review",
    "Y3": "agentic-system-design:agents.sandbox-service",
    "Y4": "agentic-system-design:agents.durable-workflow",
    "Y5": "agentic-system-design:agents.multi-surface",
    "Y6": "agentic-system-design:agents.skill-runtime",
    "Y7": "ml-system-design:llm-platform.eval-platform",
    "Y9": "agentic-system-design:agents.support",
    "Y10": "agentic-system-design:agents.platform-toolset",
    "Y11": "agentic-system-design:agents.background-coding",
    "Y12": "system-design:qb.sd.github-cicd-workflow",
    # H behavioural (private narrative domain)
    "H1": "narrative:bank.why-here",
    "H2": "narrative:bank.why-here",
    "H3": "narrative:bank.why-here",
    "H4": "narrative:bank.why-here",
}

# Facts about Vercel's own products go here, whatever the leaf.
VERCEL_TOPICS = {
    "Workflow SDK / Workflow DevKit, Vercel Queues": "vercel:stack.workflow",
    "Vercel Sandbox, Run SDK": "vercel:stack.sandbox",
    "AI SDK (agents, tools, streaming, UI hooks)": "vercel:stack.ai-sdk",
    "eve, skills, Agent Plugins, MCP on Vercel": "vercel:stack.eve-skills",
    "AI Gateway": "vercel:platform.ai-gateway",
    "Functions, Fluid compute, Daemons, Services": "vercel:platform.functions",
    "builds, deployments, rollback, env vars, domains, CDN/ISR on Vercel": "vercel:platform.deployments",
    "logs, metrics, traces, anomaly alerts, retention": "vercel:platform.observability",
    "Vercel Agent product, pricing, surfaces": "vercel:agent.product",
    "how Vercel Agent accesses production (plans, scoped tokens)": "vercel:agent.access",
    "Vercel Code Review and Security Review": "vercel:agent.code-review",
    "Vercel Agent Investigations": "vercel:agent.investigations",
    "Vercel's lessons from its own agents (d0, lead agent, support agent, evals)": "vercel:agent.lessons",
}

---
id: aid-sdd-delta-spec
node: t09.openspec-change-delta-spec
type: qa
step: 3
tags: [摘要]
---
## Q
**OpenSpec · delta spec｜摘要 · 必会**

change 里的 spec 只描述这一次的增量，叫 delta spec。它的格式是什么？archive 之后它去哪儿了？

## A
**delta spec**（增量规范）只写本次变化，本例放在 `ADDED Requirements` 段。每条 Requirement 用 SHALL 写成义务，下挂可判定的 Scenario（WHEN … THEN …）：

```markdown
  ## ADDED Requirements
### Requirement: Retry transient LLM API failures
The system SHALL retry LLM API calls that fail
due to transient errors, using exponential
backoff with jitter.

#### Scenario: Timeout triggers retry
- **WHEN** chat() raises APITimeoutError
- **THEN** the call is retried with delays 1s, 2s, 4s
```

**反例也写成 Scenario：** JSON 解析失败 → 不重试，立即标 degraded。这样"不该做的事"也能被测试。

```mermaid
flowchart TD
  A["change 里的增量"] -->|archive| B["主规范"]
```

**归宿：** archive 时增量合进 `openspec/specs/<capability>/spec.md`，也就是主规范，文件开头多一段 Purpose。每个 capability（一个能力单元，如 `analyzer-retry-policy`）一份。

成本也要写进去：每次 API 调用都记账，失败的 tokens 记 0，成功的按 `response.usage` 记。

<details class="pt" markdown="1"><summary>出处</summary>

week2/code/openspec/changes/archive/2026-04-20-add-analyzer-retry-policy/specs/analyzer-retry-policy/spec.md；week2/code/openspec/specs/analyzer-retry-policy/spec.md

</details>

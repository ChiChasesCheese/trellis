---
id: aid-sdd-change-proposal
node: t09.openspec-change-delta-spec
type: qa
step: 2
tags: [实践]
---
## Q
**OpenSpec · change 的 proposal｜实践 · 必会**

change 里的 `proposal.md` 和整个项目的需求规范有什么不同？以"LLM 调用加重试"为例，它长什么样？

## A
change 的 proposal 只讲**这一次改动**，开头用真实事故当动机：

```markdown
# add-analyzer-retry-policy
### Why     // 采集到第 23 条 timeout，前 22 条成本沉没
### What    // 给 chat() 套 with_retry 装饰器
### Out of scope  // 每条带理由
### Capabilities  // New: analyzer-retry-policy
### Impact  // 受影响文件、依赖、API 变更
```

**What 里写成可判定的规则：**

| 项 | 内容 |
|---|---|
| 该重试 | 超时、连接错误、限流、5xx |
| 不该重试 | `JSONDecodeError`、`KeyError`、`ValueError`（内容错，重试无效） |
| 退避 | 1s → 2s → 4s，上限 20s，抖动只加不减（1.0–1.5 倍），防雪崩 |
| 用尽后 | 该条标 `degraded`，其余继续跑 |

**Out of scope 要写理由：** 不做 circuit breaker（ROI 不够）；不吃 `Retry-After` 头（统一指数退避，实现简单）；不改 collect、organize、save 三步。

`Capabilities` 分 New 和 Modified 两类：这次只新增了 `analyzer-retry-policy`，没有改旧能力。

<details class="pt" markdown="1"><summary>出处</summary>

week2/code/openspec/changes/archive/2026-04-20-add-analyzer-retry-policy/proposal.md；design.md

</details>

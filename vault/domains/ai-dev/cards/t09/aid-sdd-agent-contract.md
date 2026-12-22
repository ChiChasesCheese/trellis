---
id: aid-sdd-agent-contract
node: t09.sdd-agent-design-patterns
type: qa
step: 1
tags: [摘要]
---
## Q
**SDD × agent 模式 · 协作契约｜摘要 · 必会**

三个 agent（collector → analyzer → organizer）串成流水线。除了每个 agent 一份 spec，还缺哪一层？

## A
单 agent 的 spec 管自己的行为；多 agent 还要管 **agent 之间的契约**。结构是一份高阶 PRD 加一组带 `depends_on` 的 issue 票，缺了 `depends_on` 就只是三个脚本被串在一起。

**契约要回答五问：**

| 问 | 例 |
|---|---|
| 数据形状 | 用 JSON Schema 写，代码能直接 validate |
| 时序 | B 轮询还是 A 通知？B 先起来怎么办？ |
| 失败传播 | A 失败，B 跟着失败、跳过还是走 fallback？ |
| 可观测性 | 每次传递暴露哪个 trace span |
| 变更流程 | 改 A 的输出格式，B 怎么知道？ |

**一张 issue 票：**

```markdown
# Issue #02 · Analyzer
### Depends on   // #01：产出 raw/{date}.json + .collector.done
### Trigger      // 监听 .collector.done，或手动运行
### Acceptance
- [ ] 输出符合 schemas/analyzer-output.json
- [ ] 写完 touch ….analyzer.done
- [ ] LLM 失败重试 1 次，仍失败写 .failed，今日 skip
- [ ] 执行前查 .done，存在则跳过；--force 先删再跑
```

```mermaid
flowchart TD
  A["collector"] -->|.done| B["analyzer"]
  B -->|.done| C["organizer"]
```

`.done` 文件当完成标记：下游监听它触发；重跑时已有 `.done` 就跳过。

<details class="pt" markdown="1"><summary>出处</summary>

week1/specs/agents-prd.md；week1/specs/issues/02-analyzer.md；week3/advance/02-多Agent和单Agent的spec区别.md

</details>

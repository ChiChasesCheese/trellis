---
id: aid-sdd-vibe-five-traps
node: t09.vibe-coding-sdd
type: qa
step: 1
tags: [摘要]
---
## Q
**SDD · Vibe coding 的陷阱｜摘要 · 必会**

三个月前你靠一路对话让 agent 做完一个项目。现在要改一处，却找不到为什么选这个库、模块之间谁说了算。这是 vibe coding（凭感觉对话写代码，不留文档）的哪些毛病？怎么自查？

## A
**SDD**（spec-driven development，规范驱动开发）的主张：**规范是第一手工件，代码是它的衍生物。** 它要治的是 vibe coding 的五个毛病：

| 毛病 | 自查问题（答"否"就是中招） |
|---|---|
| 需求蒸发 | 有正式需求文档（不是对话记录）吗？"为什么选 X 不选 Y"，30 秒内能找到答案吗？ |
| 上下文漂移 | 各模块的代码风格、错误处理、数据模型定义一致吗？ |
| 不可审查 | reviewer 能看到每段代码的设计意图吗？PR 描述写了决策背景吗？ |
| 不可复现 | 只靠现有文档，能从零重建这个项目吗？ |
| 不可维护 | 三个月后改这段代码，你有信心不引入新 bug 吗？ |

```mermaid
flowchart TD
  A["需求"] --> B["spec"]
  B --> C["代码"]
  A -.-> D["对话里蒸发"]
```

**计分：** 完整清单共 12 题（上表列了 7 题），答"是"0–3 个为重度 vibe coding，4–7 中度，8–11 轻度，12 个说明你已经在做 SDD。

<details class="pt" markdown="1"><summary>出处</summary>

book-code/examples/ch01-vibe-coding-audit/README.md；README.md

</details>

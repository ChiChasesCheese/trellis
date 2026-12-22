---
id: aid-sdd-four-layers
node: t09.sdd-toolchain-openspec-spec-kit-bmad-kiro-superp
type: qa
step: 1
tags: [摘要]
---
## Q
**SDD 工具链 · 四层｜摘要 · 必会**

OpenSpec、Spec-Kit、BMAD、Superpowers 到底该装哪个？一个常见的错是什么？

## A
它们解决的不是同一个问题，按痛点分四层：

| 层 | 最痛的是 | 代表 |
|---|---|---|
| L1 原子技能 | AI 不问就开写 | grill-me、tdd skill（一个 `SKILL.md` 约六行） |
| L2 上下文持久化 | 上次教的规矩，这次又忘 | `AGENTS.md` |
| L3 规范框架 | 设计、任务、验收每次都乱 | OpenSpec、Spec-Kit |
| L4 完整方法论 | 从想法到合入要规范、可审计 | Superpowers、BMAD |

```mermaid
flowchart TD
  A["L1 技能"] --> B["L2 上下文"]
  B --> C["L3 规范框架"]
  C --> D["L4 方法论"]
```

**常见的错：在 L1 的需求上选了 L4。** 想要的只是"先问我几个问题"，却装了 BMAD（十二个角色、十二份配置，学习成本一整天），结论变成"SDD 好累"。

**Spec-Kit 的命令**：`/speckit.specify`、`/speckit.plan`、`/speckit.tasks`、`/speckit.implement`；特点是正式，带跨文档一致性检查。

**节奏：** 新项目第一周只装 grill-me；两周后加 OpenSpec；一个月后看痛点再加 BMAD 或 Superpowers。grill-me 来自 mattpocock/skills，安装是交互式的：`npx skills@latest add mattpocock/skills`（2026-07）。

<details class="pt" markdown="1"><summary>出处</summary>

week1/advance/02-四层金字塔.md；week4/advance/02-从grill-me到Superpowers的演化路径.md；book-code/examples/ch03-framework-comparison/README.md；week1/README.md

</details>

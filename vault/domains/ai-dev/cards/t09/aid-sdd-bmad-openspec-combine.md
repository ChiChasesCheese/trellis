---
id: aid-sdd-bmad-openspec-combine
node: t09.sdd-toolchain-openspec-spec-kit-bmad-kiro-superp
type: qa
step: 2
tags: [追问]
---
## Q
**SDD 工具链 · BMAD 配 OpenSpec｜追问 · 必会**

装了 OpenSpec，又要装 BMAD。它们是替代关系吗？BMAD 的十二个角色要全上吗？

## A
**不是替代，是两个维度：**

| 工具 | 管什么 | 性质 |
|---|---|---|
| OpenSpec | 一个变更的生命周期（时间维度） | 流程工具 |
| BMAD | 一个问题的多角色 review（视角维度） | 思考工具 |

**配合：** BMAD 的 Party Mode（多个角色围着一个问题讨论）吵出共识，写成会议纪要；再 `/opsx:new` 开 change，共识进 `specs/` 和 `proposal.md`，悬而未决的进 `tasks.md` 当"需要决策的任务"。半年后 archive 告诉你"是什么"，讨论纪要告诉你"为什么"。

**角色同时在线不超过三个**，否则委员会瘫痪。挑法：问"这个决定出问题，我最怕谁来问"。

| 阶段 | 组合 |
|---|---|
| 需求 | PM + UX |
| 架构 | Architect + DevOps |
| 编码 | Developer + QA |
| 部署前 | QA + DevOps + Tech Writer |

**还要避开：** 目录分开放（`openspec/`、`.bmad-core/`、Superpowers 的 `.plans/`）；一个会话不同时跑两个 L4；单人项目 grill-me 加 OpenSpec 就够，团队视角同质化高才需要 BMAD。

<details class="pt" markdown="1"><summary>出处</summary>

week3/advance/01-BMAD的12角色怎么挑.md；week3/advance/03-BMAD和OpenSpec怎么配合.md；week4/advance/04-四个工具一起装会打架吗.md

</details>

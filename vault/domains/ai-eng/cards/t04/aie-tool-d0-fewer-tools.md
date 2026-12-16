---
id: aie-tool-d0-fewer-tools
node: t04.tool-design-agent-computer-interface
type: qa
step: 4
tags: [案例]
---
## Q
**Tool design · 17 个专用工具换成一个 bash 工具：一个公开的案例和它的边界**｜案例 · 必会

Vercel 公开了内部 text-to-SQL agent（d0）的重构：删掉 80% 的工具后更快、更准。具体改了什么？数据能说明什么、不能说明什么？

## A
**Vercel 的 d0 把约 17 个专用工具换成沙箱里的 bash 加 ExecuteSQL，5 个查询上更快更省，但样本太小，只能说明"对这个数据层和这个模型，去掉脚手架没有变差"，不是"工具越少越好"的通则。** 根因：每个 tool 都是替模型做的一个决定。

**改动：**
- **v1：** 约 17 个专用工具（查实体 join、加载目录、搜 schema、生成分析计划、SQL 语法校验、找 join 路径、格式化结果等），大量提示工程，人工写的检索逻辑挑"相关"schema；
- **v2：** Cube 语义层（维度定义、度量计算、join 关系）原样放进沙箱目录（YAML、Markdown、JSON）。只有两个工具：能执行任意 bash 的 `ExecuteCommand`（`grep`、`cat`、`ls`、`find`）和执行 SQL 的 `ExecuteSQL`；模型像分析师一样自己读文件。

**他们报告的数字（5 个有代表性的查询）：**

| 指标 | v1 | v2 | 变化 |
|---|---|---|---|
| 平均耗时 | 274.8 s | 77.4 s | 274.8 / 77.4 ≈ 3.55 倍，文中写 3.5x |
| 成功率 | 4/5（80%） | 5/5（100%） | 多成功 1 个 |
| 平均 token | 约 102k | 约 61k | 文中写少 37%；用取整后的数算是 40%，差在取整 |
| 平均步数 | 约 12 | 约 7 | 少约 42% |

最差例子：v1 在同一查询上跑了 724 s、100 步、145,463 token 后失败；v2 用 141 s、19 步、67,483 token 完成。

**怎么读：** 只有 5 个查询，成功率差在"多对一个"：真实成功率即便 80%，连对 5 个的概率也是 0.8^5 ≈ 0.33，所以 5/5 不能证明提高。耗时、步数的差更有分量（每个查询都有，最差例子差距大），但仍是小样本，且只有一个模型（Opus 4.5）。

**他们写下的教训：**
- **每个 tool 都是替模型做的一个决定。** 担心模型迷路、乱 join、编表名，就预先过滤上下文、限制选项、套校验，等于替模型思考；模型变强后成了负担；
- **`grep` 已经 50 年了**，文件系统是模型熟悉的抽象；重新实现 `ls`/`grep`/`cat` 的脚手架要维护，每次模型升级还要重新校准；
- **前提：语义层本来就是好文档**（命名一致、定义清晰、join 写明）；数据层混乱时，给原始文件只得到更快的错误查询；
- **为"几个月后的模型"构建**，不只迁就今天的模型。

**代价：** 不受限的 bash 必须放进沙箱（隔离、限出口、限额）；数据库查询和 API 调用留在沙箱外，凭据不进沙箱。

```mermaid
flowchart TD
  subgraph v1["v1：17 个工具"]
    direction TB
    A1["schema 搜索"] --> A2["join 路径"] --> A3["计划生成"] --> A4["语法校验"] --> A5["执行 SQL"]
  end
  subgraph v2["v2：2 个工具"]
    direction TB
    B1["沙箱里 bash"] --> B2["ExecuteSQL"]
  end
  A5 ~~~ B1
```

<details class="pt" markdown="1"><summary>出处</summary>

Vercel《We removed 80% of our agent's tools》（2025-12-22，Andrew Qu）vercel.com/blog/we-removed-80-percent-of-our-agents-tools（2026-12-15 读）。表中"变化"一列里的倍数与百分比由本卡按原表数字重新计算

</details>

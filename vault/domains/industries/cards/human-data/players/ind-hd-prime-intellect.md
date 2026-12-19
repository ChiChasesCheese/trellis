---
id: ind-hd-prime-intellect
node: human-data.players.prime-intellect
type: qa
step: 1
---
## Q
Prime Intellect：它卖什么？为什么说它和 Mercor、Surge 这类公司押的不是同一件事？

## A
**把 RL 环境做成开放的公共仓库（Environments Hub），再卖算力和 RL 训练；开源立场是公开的，供给来自社区而不是雇来的专家，是由此做的推理。**

```mermaid
flowchart TD
  A[社区写环境] --> B[Environments Hub]
  B --> C[实验室和创业公司取用]
  C --> D[算力和 RL 训练服务]
```

| 方面 | 内容 |
|---|---|
| 业务 | Environments Hub（外界称它是 RL 环境的 Hugging Face）、算力、RL 训练 |
| 融资 | 2026-07-08 A 轮 1.3 亿美元，估值 10 亿美元；Radical Ventures 领投，NVIDIA、Intel、Dell 参与 |
| 规模 | TechCrunch 经 Digg 的搜索结果：年化收入 1 亿美元、客户 6,000 多家（中可信） |
| 投资人 | Andrej Karpathy 是投资人之一 |

**两个数字冲突，不要合并：** Dealroom 的表格把这轮 A 轮估值写成 5.2 亿美元，其他来源写 10 亿美元。没有一手来源能裁决，引用时说「多数来源写 10 亿，Dealroom 写 5.2 亿」。

**押注的差别：** 专家市场卖的是人的时间（以 Mercor 为例，毛收入里 60% 到 70% 付给专家）；开放的环境库卖的是软件和算力，边际成本低；环境质量由谁保证，公开资料没写它的审核做法（推理）。这是一个取舍，不是优劣。

**Staff 层：**
- 环境库要解决的是有效性：任何开放来源的环境都要回答：高奖励是不是真的做成了事，谁来验证；这是它和专家市场之间的核心差别（推理，它的做法未读到）。
- 另有一批同类小公司，SemiAnalysis 点名了 Habitat、Fleet、Vmax、Preference Model、Bespoke Labs、Veris.ai、HUD、The LLM Data Company、RunRL、Osmosis、Applied Compute、Adaptive ML；它的判断是多数是种子期、不到 20 人、只有 1 到 3 个客户。名单只是名单，这里没有逐家核实。

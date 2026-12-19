---
id: cc-round-formats-ai-take-home-scoring
node: round.formats
type: qa
step: 8
---
## Q
What does the README of an AI take-home hold, and what is the submission scored on?

## A
**The README is where the reviewer reads your judgement.**

| Section | Content |
|---|---|
| Run | one command to install, test, eval |
| Scope | what is in; what is out and why |
| Decisions | each choice, the alternative, the trade-off |
| Numbers | eval scores, cost, latency |
| Next | what breaks at 10x load; what you would change |

**Scored on** (patterns across public assignment repos):
- functional correctness, including edge cases
- code quality and architecture
- evaluation methodology: a harness, defined metrics, systematic measurement
- production readiness: caching, monitoring, cost, PII, rate limits
- performance targets such as p95 under 2 s or a cache hit rate above 40%
- tests, and documentation

```mermaid
flowchart TD
  A["rubric"] --> B["correctness"]
  A --> C["architecture"]
  A --> D["evaluation"]
  A --> E["production"]
```

Some assignments publish weights, for example 30% functionality, 30% challenge completion, 25% context engineering, 15% code quality.

**Staff level.** Tie each technical metric to an outcome: "cache hit rate 42% means 42% fewer provider calls". Making the config file switch models or chunking strategy is a cheap way to show you thought about trade-offs; one reported PDF-summarizer CLI that did so drew two offers.

## Q zh
AI take-home 的 README 里写什么，提交按什么打分？

## A zh
**README 是评审读到你判断力的地方。**

| 部分 | 内容 |
|---|---|
| 运行 | 一条命令安装、测试、评测 |
| 范围 | 做了什么；没做什么及原因 |
| 决策 | 每个选择、备选、取舍 |
| 数字 | 评测分数、成本、延迟 |
| 下一步 | 10 倍负载下什么会坏；你会改什么 |

**按什么打分**（公开作业仓库里的规律）：
- 功能正确，包括边界情况
- 代码质量与架构
- 评测方法：有 harness、定义好的指标、系统地测量
- 生产就绪：缓存、监控、成本、PII、限速
- 性能目标，如 p95 低于 2 秒或缓存命中率高于 40%
- 测试与文档

```mermaid
flowchart TD
  A["rubric"] --> B["correctness"]
  A --> C["architecture"]
  A --> D["evaluation"]
  A --> E["production"]
```

有的作业公布权重，例如功能 30%、挑战完成 30%、context engineering 25%、代码质量 15%。

**Staff 层。** 把每个技术指标和结果连起来："缓存命中率 42% 意味着供应商调用少 42%"。让配置文件能切换模型或分块策略，是展示你想过取舍的便宜办法；有报告说一个这样做的 PDF 摘要 CLI 带来了两个 offer。

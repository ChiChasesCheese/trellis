---
id: ind-hd-mercor-apex
node: human-data.players.mercor.products
type: qa
step: 2
---
## Q
APEX 是什么？它测什么、有哪些公开数字？有哪些开源？

## A
**一句话：** APEX 是 Mercor 发布的一组基准：先测四类职业的知识工作，再测 agent 在长任务里的表现，再测软件工程；配套开放数据和开源 harness。

```mermaid
flowchart TD
  A[APEX v1 四类职业] --> B[APEX-Agents 长任务]
  B --> C[APEX-SWE 软件工程]
  B --> D[CoworkerBench]
  C --> E[开源 harness]
```

| 基准 | 公开的内容 |
|---|---|
| APEX-v1-extended | 四类职业，400 个留出任务；扩展版论文中 GPT-5 最高 67.0% |
| APEX-Agents | 24 位作者；论文 v3：480 个任务、33 个「世界」，最好的 Pass@1 是 24.0%（Gemini 3 Flash，高思考），测了 8 个 agent，30,720 条轨迹；开放数据 `apex-agents` 下载 34,976 次，`apex-agents-pro` 有 100 个 Harbor 任务 |
| APEX-SWE | 13 位作者；成功的 agent 会拿系统状态验证假设 |
| CoworkerBench | 2026-11-26 论文：100 个任务、566 个检查、模拟时钟、同事 agent |
| OpenWorldEngineer | 26 个长任务：内核、CAD、预测、ETL |

任务数有版本差：另一个榜单页写 240 个任务、31 个世界，是旧版；引用论文 v3 的 480 和 33。

**APEX-SWE 的发现：** 集成类任务失败里 52% 是「验证不足」（开环执行），22% 对环境理解错，14% 不符合规格，12% 执行失败；可观测类任务失败里 38% 是上下文处理差，28% 验证不足，18% 基础设施，16% 执行失败。

**训练有效吗：** Foody 在 Sequoia 的演讲（2026-12-18）说公司法类从 4.7% 涨到 26.6%，是 GLM 4.7 在「APEX Agents（1,800 个任务）」上的后训练；另一个转述说约 2,000 个案例；ZenML 说 1,928 个专家做的训练任务，在留出的 480 任务基准上从 16.11% 涨到 27.29%。**三个版本数字不同**，没有一个是同一实验的完整记录；用的时候三个都说。

**开源（GitHub 组织 Mercor-Intelligence，2025-09-19 建，12 个公开仓库；星数截至 2026-12-18）：** `archipelago`（313 星，Apache-2.0）；`apex-swe`（MIT，85 星）；`ApexAgents-SkyRL-Recipe`（230 星）；`coworker-bench`；`OpenWorldEngineer`；`apex-evals`（CC-BY-4.0）等。

**Staff 层：**
- 一次 Pass@1 的单次波动约 1 到 3 个点，APEX-Agents 的裁判说差别小于 1 个点要谨慎读；两个模型差 2 分，不能说谁更强。
- 基准同时是产品和营销：榜单让客户相信公司懂评测，训练数据卖给实验室，两者是同一批专家做的（推理）。

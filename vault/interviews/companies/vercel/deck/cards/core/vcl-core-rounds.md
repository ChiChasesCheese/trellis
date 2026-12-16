---
id: vcl-core-rounds
node: core
type: qa
step: 5
---
## Q
这份工作的面试要准备哪四类？每类在考什么、开口先说什么？

## A
**已知和未知：** Vercel 没有公开面试流程，Agent 团队的面试经历一份都没有。别的团队公开过的有：招聘方初筛；一道"小型有状态工具"编码题（限流器；统计访问次数，再按时间窗口求和）；价值观或行为谈话；技术深挖；资深岗位有系统设计。

| 类别 | 考什么 | 开口先说 |
|---|---|---|
| 现场编码 | 状态、边界、失败路径、可测 | 问清"一次命中"指什么、要不要并发安全；说出数据结构和内存怎么增长；先写最简单能跑的版本 |
| 系统设计（如排查 agent、审查 bot） | 五个硬约束是否都处理了 | 问触发、成功标准（多快、多准）、谁批准写操作；5 分钟内给出整体方案，再逐个深入 |
| 产品感 | 什么时候该用 agent，怎么让人信它 | 用户在哪、等多久、错了代价多大；没把握时它该说什么 |
| 项目深挖与行为 | 主导、在模糊里推进、学得快 | 一个带数字的系统，和你否掉的方案 |

**唯一已知的失败模式：** 设计环节在最初的思路上花了太多时间。

**语言：** 岗位要求 strong TypeScript；Python "也合适，前提是愿意在 TypeScript 里工作"。现场能不能用 Python，在招聘电话里问。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://www.glassdoor.com/Interview/Vercel-Interview-E6510369-RVW98947095.htm；https://www.aced.io/companies/vercel；https://job-boards.greenhouse.io/vercel/jobs/6264524004（2026-12-15 读）

</details>

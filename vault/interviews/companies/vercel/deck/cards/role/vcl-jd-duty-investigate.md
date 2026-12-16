---
id: vcl-jd-duty-investigate
node: role.jd
type: qa
step: 2
---
## Q
岗位职责第一条"investigate, diagnose, and fix production issues on their own"，具体指哪几类问题？分别对应哪些已公开的能力，需要准备什么？

## A
**原文：** "Design and build agentic systems that investigate, diagnose, and fix production issues on their own, including 500 errors, build failures, performance regressions, and security anomalies"

| 问题类别 | Vercel 已公开的对应能力 | 要准备的知识 |
|---|---|---|
| 500 错误 | Investigations（对 5xx 错误异常告警自动调查，查告警前后的日志和指标，找相关变更） | 函数错误码：超过最长时长是 504 `FUNCTION_INVOCATION_TIMEOUT`；日志留存与行数上限；怎么把错误归到"最近一次部署" |
| 构建失败 | Code Review 设置里的"Review PRs and build failures automatically"；Chat 里"修复失败的构建"：读日志、找到出错的配置、请求权限去改、在沙箱里测试构建 | 构建流水线、和上一次成功部署对比（"最后一个 Error 往往不是原因"是排查经验，不是 Vercel 的说法） |
| 性能回归 | Chat（含 Slack）：用函数时长、外部 API 延迟、Core Web Vitals 诊断慢路由，再开一个经过测试的 PR | 函数区域和数据库区域、冷启动、缓存命中；怎么验证修复真的变快 |
| 安全异常 | Security Review（每次 push 审 diff 找漏洞）；另外文档里有防火墙异常和用量异常两类告警，但公开资料没说 Investigations 会不会对防火墙异常告警自动调查 | 注入与授权缺失的典型形态；告警阈值的含义（用量高于 24 小时和 7 天均值 4 个标准差） |

**"on their own"的边界：** Vercel 的设计是调查自动、处置经批准：读自动通过；改 Vercel 资源要先出计划；PR 不需要计划批准，但只在用户要求时才开。所以岗位里的"fix"是"产出经过验证的修复，由人放行"，不是无人值守地改生产。

**公开资料没有的：** 调查循环的工具、怎么给根因排序、准确率、成本上限。准备时自己设计一个循环（假设、验证、再假设），并说明失败时怎么表述"不确定"。

**面试里的用法：** 选一类问题（比如构建失败），讲清楚"信号 → 假设 → 用只读工具验证 → 在沙箱里复现 → 提出修复 → 验证 → 要写的动作走审批"这一整条链，每一步说明数据从哪来、什么会出错。

```mermaid
flowchart TD
  A["告警或用户提问"] --> B["只读收集：日志 指标 部署"]
  B --> C["形成假设"]
  C --> D["验证：对比 复现"]
  D --> E{"确认根因？"}
  E -- "否" --> C
  E -- "是" --> F["沙箱里验证修复"]
  F --> G["计划：等审批"]
```

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://vercel.com/docs/agent；https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/functions/limitations（2026-12-15 读）

</details>

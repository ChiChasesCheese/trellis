---
id: vcl-core-investigation
node: core
type: qa
step: 3
---
## Q
一次自动调查从告警到止血是怎么走完的？每一步在防哪个风险？

## A
**Vercel 公开的例子：** 晚上 11 点一次坏部署上线，结账接口开始返回 500。值班工程师登录时，agent 已经把错误追到四分钟前上线的那次部署，建议回滚；工程师批准，agent 回滚到上一个生产部署，再开始写修复 PR。文章说从告警到止血不到三分钟。

**每一步在防什么（我的分析）：**

| 步骤 | 防的是 |
|---|---|
| 告警触发一次持久的运行 | 进程中途死掉，从头再来 |
| 只读收集部署历史、日志、指标 | 读到注入指令也只有读权限 |
| 错误开始的时间对上部署时间，怀疑缩到一次部署 | 海量日志撑爆上下文 |
| 结论附证据：错误率曲线、那次部署、相关日志 | 模型编造根因 |
| 回滚是写：出计划，人批准，发短期令牌，做完回到只读 | agent 失控 |
| 修复 PR 在用户要求或接受后才开，合并前有评审和 CI | 没经评审的改动上线 |

**为什么先回滚：** 每次部署都保留，回滚是把生产域名指回上一个已经构建好的部署，不重建，秒级生效，还能再撤回；修复可以慢慢写。先止血，再找根因。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/vercel-agent；https://vercel.com/blog/how-vercel-agent-accesses-production-safely；https://vercel.com/docs/agent/chat/github（2026-12-15 读）

</details>

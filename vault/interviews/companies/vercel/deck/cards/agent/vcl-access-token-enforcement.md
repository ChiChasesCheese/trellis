---
id: vcl-access-token-enforcement
node: agent.access
type: qa
step: 2
---
## Q
批准之后，令牌是怎么发的、怎么检查的？"停止"和"批准"同时到达会怎样？scope 太粗会有什么问题？

## A
**批准只换来更短命、带具体 scope 的令牌，Vercel API 在每个请求上检查它；恢复执行前还要再确认计划仍是 active，所以停止总能压过迟到的批准。scope 比计划文字粗，是 Vercel 自己承认的缺口。**

**令牌：** Vercel Agent 是用户授权的 Vercel App，授权受用户已有权限限制，批准给不出用户本来没有的权限。Vercel OAuth 服务把授权换成**更短命、带具体 scope 的令牌**（读部署、改项目设置等）。

| 工作 | 凭据 |
|---|---|
| 只读调查 | 只读基线令牌 |
| 已批准的 Vercel 变更 | 基线 scope 加批准的额外 scope |
| 外部动作 | 该服务商专有凭据和权限 |

GitHub 权限独立：开 PR 的权限绑定 owner 加 repo；批准在 `acme/storefront` 开 PR，不覆盖同一用户也能访问的 `acme/payments`，要另批。

**恢复执行（批准可能在原请求结束后才到，执行时也可能断线）：** 存储的计划记录状态、谁何时批准、任务和请求的权限。恢复前运行时重新加载计划，**检查仍是 active**，才选出已批准凭据。已停止的计划即使令牌未过期也过不了这关。

**竞态：** 批准和停止同时到达，计划只有在"停止还没改变状态"时才能从 waiting 变 active；运行时随后再查一次 active。

**一份权限定义：** 最初 Agent 自有一份权限清单，与签发令牌的 OAuth 服务脱节（计划请求了已改名或删除的权限）。后改用同一份 scope 定义，会话开始时从注册表载入内存目录，用于计划校验（规范化 scope，未知或格式错的在存储和展示前就拒绝，并返回有效 scope 让模型修正，**而不是退回更宽权限**）、批准（是否在只读基线内）、令牌准备。代价：缓存目录可能落后于注册表，直到刷新。

**scope 比计划文字粗：** 计划写"重新部署 deployment X"，令牌并不只限于 X，部署写权限比一次重新部署宽得多。能收紧的靠运行时检查"计划仍 active"，不靠 scope 细度。

**怎么改进：** 让 scope 带资源范围；让计划文字与令牌实际限制显式对应。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/how-vercel-agent-accesses-production-safely（2026-12-15 读）

</details>

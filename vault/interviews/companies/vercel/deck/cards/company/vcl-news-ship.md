---
id: vcl-news-ship
node: company.news
type: qa
step: 1
---
## Q
Vercel Ship 2026（2026 年）宣布了什么？每个宣布和 Agent 团队的工作有什么关系？

## A
**Agent 要的原料几乎都在这里，但 Vercel 没公布 Vercel Agent 的内部结构：只是"原料对得上"，不是它的实现。**

Ship 2026 在旧金山、伦敦、柏林、纽约、悉尼举办（总结发布于 2026-10-15）。

**旧金山：**
- **Agentic infrastructure 三部分**（CEO 开场）：在 Vercel 上造和部署自己的应用与 agent；编码 agent 把软件部署到 Vercel（200 多个 CLI 命令供 agent 操作整个平台）；Vercel 自己被 agent 自动运维。过去 12 个月开发者 3 倍，新项目翻倍，agent 触发的部署增长 28 倍。
- **Python GA：** 标准 CPython、PyPI、`uv`、`pyproject.toml` 跑 FastAPI、Flask、Django；Vercel Services 让前后端一起部署和预览。
- **Vercel Daemons（公开 beta）：** 持续运行的后台 worker，部署代码或容器镜像，指定实例数，失败自动替换；可跑 Celery、Dramatiq、Temporal worker。
- **Agent Stack 更新：** Vercel Drives 对 Sandbox GA（持久工作区，代码、数据、记忆跨运行保留）；eve 增加跨会话持久记忆；Vercel Connect GA（超过 1,000 个连接器），MCP Events 公开 beta；AI Gateway 预算（密钥、项目、个人、团队）、仅美国推理、零数据保留（ZDR）；Token Pass（早期访问，每月 $30 得 $80 的 GLM 5.3 和 Kimi K3 额度）。
- **企业：** Bring Your Own Cloud on AWS GA（函数跑在自己的 AWS 账号）；Connect 企业托管授权（beta）。
- **演讲：** Vertex（客服 agent）自动处理 91% 的支持工单，每月省 5,000 工程师小时（Vercel 自述）；d0 的 45% 提问来自别的 agent；Notion；Anthropic（Claude Managed Agents 在 Vercel：循环由 Anthropic 托管，命令在你的 Vercel Sandbox 执行）；Auth0（agent 身份）；Cursor。

**伦敦：** Agent Stack 发布；Vercel Connect 公开预览（agent 拿限定范围的外部工具访问，不在环境变量存长期凭据）；eve 演示；Vercel Passport 公开 beta（用你的身份提供商保护内部应用）。

**柏林：** AI SDK 7（周下载超 1,600 万）。**纽约（3,000 多人注册）：** Brex 给支出审计 agent 一个只有 `bash` 的 shell 自己管上下文，工具调用和 token 用量降 75%（与 d0 同思路）；Auth0 给 agent 限定范围、可撤销的权限；Shopify 把 Hydrogen 里难的部分（分析、乐观购物车 UI、变体）做成可配任何框架的原语，开放 Catalog API；Stripe 讲 agent 支付协议；Flora 把 18 个定制工具收成 2 个，agent 在 Sandbox 里写代码；Notion CEO 压轴。


<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/blog/vercel-ship-2026-recap（2026-10-15，2026-12-15 读）

</details>

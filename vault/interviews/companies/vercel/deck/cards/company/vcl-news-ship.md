---
id: vcl-news-ship
node: company.news
type: qa
step: 1
---
## Q
Vercel Ship 2026（2026 年）宣布了什么？每个宣布和 Agent 团队的工作有什么关系？

## A
Ship 2026 在旧金山、伦敦、柏林、纽约、悉尼多地举办（总结发布于 2026-10-15）。

**旧金山：**
- **Agentic infrastructure 三部分**（CEO 开场）：在 Vercel 上造和部署自己的应用与 agent；编码 agent 把软件部署到 Vercel（有 200 多个 CLI 命令供 agent 操作整个平台）；Vercel 自己被 agent 自动运维。数字：过去 12 个月开发者 3 倍，新项目翻倍，agent 触发的部署增长 28 倍。
- **Python 正式可用（GA）：** 用标准 CPython、PyPI 依赖、`uv`、`pyproject.toml` 跑 FastAPI、Flask、Django；Vercel Services 让前后端一起部署，一起预览。对写 Python 的人意味着后端可以直接放在平台上。
- **Vercel Daemons（公开 beta）：** 持续运行的后台 worker，部署代码或容器镜像，指定实例数，失败后 Vercel 替换；可跑 Celery、Dramatiq、Temporal worker。
- **Agent Stack 更新：** Vercel Drives 对 Sandbox GA（持久工作区，代码、数据和记忆跨运行保留）；eve 增加跨会话的持久记忆；Vercel Connect GA（超过 1,000 个连接器），MCP Events 公开 beta；AI Gateway 的预算（密钥、项目、个人、团队）、仅美国推理、零数据保留（ZDR）；Token Pass（早期访问，每月 $30 得到 $80 的 GLM 5.3 和 Kimi K3 额度）。
- **企业：** Bring Your Own Cloud on AWS GA（应用函数跑在你自己的 AWS 账号里）；Vercel Connect 的企业托管授权（beta）。
- **会议内容：** Vertex（Vercel 的客服 agent）自动处理 91% 的支持工单，每月节省 5,000 工程师小时（Vercel 自述）；d0 数据 agent 的 45% 提问来自别的 agent；Notion、Anthropic（Claude Managed Agents 在 Vercel：agent 循环由 Anthropic 托管，命令在你拥有的 Vercel Sandbox 里执行）、Auth0（agent 身份）、Cursor 的演讲。

**伦敦：** Agent Stack 发布（模型接入、持久执行、沙箱计算、消息）；Vercel Connect 公开预览（agent 拿到限定范围的外部工具访问，不在环境变量里存长期凭据）；eve 演示；Vercel Passport 公开 beta（用你的身份提供商保护内部应用）。

**柏林：** AI SDK 7（周下载超 1,600 万）。**纽约（3,000 多人注册）：** Brex 给支出审计 agent 一个只有 `bash` 的 shell，让它自己管理上下文，工具调用和 token 用量降了 75%（和 Vercel 的 d0 把工具砍到一个 bash 是同一个思路）；Auth0 演示给 agent 限定范围、可撤销的权限，而不是一把万能钥匙；Shopify 把 Hydrogen 里真正难的部分（分析、乐观购物车 UI、变体）做成可配任何框架的原语，并开放 Catalog API；Stripe 讲 agent 的支付协议；Flora 把 18 个定制工具收成 2 个，让 agent 在 Vercel Sandbox 里自己写代码；Notion CEO 压轴对谈。

**和 Agent 团队的关系：** Agent 要的原料几乎都在这里：Sandbox 和 Drives 是代码执行和状态，Connect 和 Passport 是安全地接外部系统和身份，Gateway 的预算是成本控制，Workflow 是持久执行，Python GA 说明团队里的后端可以用 Python。Vercel 没有给出 Vercel Agent 的内部结构，所以这只是"原料对得上"，不是它的实现。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/blog/vercel-ship-2026-recap（2026-10-15，2026-12-15 读）

</details>

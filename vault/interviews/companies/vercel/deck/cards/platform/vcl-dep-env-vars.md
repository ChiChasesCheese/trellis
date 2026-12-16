---
id: vcl-dep-env-vars
node: platform.deployments
type: qa
step: 6
---
## Q
Vercel 上的环境变量怎么按环境生效？构建期和运行期、客户端和服务端各自能看到什么？日志和 agent 会怎样泄露或误读它们？

## A
**作用域与生效时机：**
- 每个变量选一个或多个环境：Production、Preview、自定义环境（Pro 和 Enterprise）、Development（本地 `vercel env pull` 写进 `.env.local`）。Preview 变量可以限定到某个分支，分支变量覆盖同名的通用 Preview 变量。
- **改了变量只对之后的新部署生效**，已运行的部署保留构建时的值。"我在控制台改了没效果"的第一反应是没有重新部署。
- 可在团队级声明再链接到项目；所有变量合计每个部署最多 64 KB（edge 运行时每个变量 5 KB）。
- 自定义环境里 `VERCEL_ENV` 的值是 `preview`，要区分用 `VERCEL_TARGET_ENV`。

**构建期与运行期：** 同一份变量在构建（安装、构建命令）和 Function 运行时都能读到。差别在框架：Next.js 会在构建时把 `NEXT_PUBLIC_` 前缀的变量**内联进客户端 JS**，所以它们是公开的，别放密钥；`process.env[name]` 这种动态读取不会被内联，浏览器里得到 `undefined`。改了这类变量必须重新构建，不是重启。

**Config 与 Secret：** Config 值保存后成员仍可读；Secret 值保存后只写不读。构建日志里出现 32 个字符及以上的 Secret 值会被换成 `[REDACTED]`，`VERCEL_AUTOMATION_BYPASS_SECRET` 和 `VERCEL_OIDC_TOKEN` 不论长度总被遮盖，并且遮盖时会在 Activity Log 记一条事件（只含变量名、项目和部署，不含值）。这只是兜底：少于 32 个字符的值、被拆开或编码后输出的值都不会被识别，所以遮盖不是安全边界。

**构建失败的常见原因：** 构建时缺变量（被框架读成 `undefined` 才在运行时炸），或 `NODE_ENV=production` 让包管理器跳过 devDependencies。

**对 agent 的含义：**
- Vercel Agent 读环境变量属于"读取 Vercel 数据"，权限文档里是自动批准的；修改环境变量要先给出计划再批准。该产品的 FAQ 却写"读环境变量这类敏感资源前会要求批准"，两处不一致，以权限文档的授权表为准并向产品确认。
- 模型能读到值，所以规则是只引用变量名，不在回复里重复值；任何出现在日志里的值都可能被提示注入利用，也可能被原样写进报告。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/environment-variables；https://vercel.com/docs/environment-variables/sensitive-environment-variables；https://vercel.com/docs/builds；https://vercel.com/docs/agent/chat/permissions；https://vercel.com/kb/guide/vercel-agent（2026-12-15 读）

</details>

---
id: vcl-dep-env-vars
node: platform.deployments
type: qa
step: 6
---
## Q
Vercel 上的环境变量怎么按环境生效？构建期和运行期、客户端和服务端各自能看到什么？日志和 agent 会怎样泄露或误读它们？

## A
**改变量只对之后的新部署生效；`NEXT_PUBLIC_` 在构建时被内联进客户端 JS，等于公开；遮盖日志里的密钥只是兜底，不是安全边界。**

**作用域：**
- 每个变量选一个或多个环境：Production、Preview、自定义环境（Pro 和 Enterprise）、Development（本地 `vercel env pull` 写入 `.env.local`）。Preview 变量可限定到某分支，覆盖同名通用变量。
- **已运行的部署保留构建时的值**；"控制台改了没效果"先想到没重新部署。
- 可团队级声明再链接到项目；所有变量合计每部署最多 64 KB（edge 运行时每变量 5 KB）。
- 自定义环境里 `VERCEL_ENV` 是 `preview`，要区分用 `VERCEL_TARGET_ENV`。

**构建期与运行期：** 同一份变量在构建和 Function 运行时都能读。Next.js 构建时把 `NEXT_PUBLIC_` 变量**内联进客户端 JS**，别放密钥；`process.env[name]` 动态读取不会被内联，浏览器里是 `undefined`。改这类变量要重新构建，不是重启。

**Config 与 Secret：** Config 保存后成员仍可读；Secret 只写不读。构建日志里 32 字符及以上的 Secret 值被换成 `[REDACTED]`，`VERCEL_AUTOMATION_BYPASS_SECRET` 和 `VERCEL_OIDC_TOKEN` 不论长度都遮盖，并在 Activity Log 记一条事件（只含变量名、项目、部署）。短于 32 字符、被拆开或编码输出的值识别不到。

**构建失败常见原因：** 构建时缺变量（框架读成 `undefined`，到运行时才炸）；`NODE_ENV=production` 让包管理器跳过 devDependencies。

**对 agent：**
- 读环境变量属"读取 Vercel 数据"，权限文档里自动批准；修改要先出计划再批准。该产品 FAQ 却写"读环境变量这类敏感资源前会要求批准"，两处不一致，以权限文档授权表为准并向产品确认。
- 模型能读到值，所以规则是只引用变量名，回复里不重复值；日志里出现的值可被提示注入利用，也可能被原样写进报告。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/environment-variables；https://vercel.com/docs/environment-variables/sensitive-environment-variables；https://vercel.com/docs/builds；https://vercel.com/docs/agent/chat/permissions；https://vercel.com/kb/guide/vercel-agent（2026-12-15 读）

</details>

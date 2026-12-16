---
id: vcl-access-secrets-data
node: agent.access
type: qa
step: 4
---
## Q
怎么让密钥和客户数据不进 prompt、日志和模型输出？Vercel Agent 和 Vercel 平台各做了什么，哪里是软约束？

## A
**读环境变量是自动批准的读，模型能看到值，所以"不复述密钥"只是对输出的软约束，要靠提示、输出检查和上游脱敏一起兜住。**

**Vercel Agent：**
- **不复述：** "must not repeat secrets in its response, even when it can read them"，只按变量名或资源名引用。这是行为约束，不是读取的技术限制。
- **不要贴密钥：** 令牌、密码、私钥、替换的凭据都别贴进提示词或 Slack 线程。
- **私有依赖：** 装私有 npm 包用 `NPM_TOKEN` 或 `NPM_RC` 团队共享环境变量（Development 优先于 Preview，忽略 Production 与项目级变量）；凭据在请求离开沙箱时才加上，agent 和沙箱进程读不到；只覆盖下载。
- **GitHub：** 克隆不用复制来的凭据；写操作经 GitHub App。

**平台脱敏（构建日志）：** Secret 类型环境变量值长度 **32 字符及以上**出现在构建日志里被替换为 `[REDACTED]`；`VERCEL_AUTOMATION_BYPASS_SECRET` 和 `VERCEL_OIDC_TOKEN` 不论长度总脱敏。**短的密钥值不会被脱敏**，agent 读构建日志不能假设它干净。

**数据与隐私（Code Review）：**
- 建议可能含带机密或个人信息的源码片段；控制台里谁能看按团队角色，GitHub 上能访问仓库的人都能看评论（公开仓库评论公开），范围可能比控制台更宽。
- **从不用客户代码训练：** 团队数据偏好为"关"，或团队是 Enterprise 时。
- Chat 请求可含对话上下文、项目和团队数据、你附加的文件；控制台对话可带当前页面上下文；Slack 请求可带线程里的相关消息。

```mermaid
flowchart TD
  A["环境变量读取"] --> B["模型可见值"]
  B --> C["软约束：回答不复述"]
  C ~~~ D
  D["构建日志"] --> E{"Secret 值够长？"}
  E -- "是" --> F["替换为 REDACTED"]
  E -- "否" --> G["可能原样出现"]
  F ~~~ H
  H["注册表令牌"] --> I["防火墙出站时才加"]
```

**通用做法：** 工具输出先脱敏再给模型（环境变量值、令牌、邮箱）；日志完整记录但分层、遮蔽、设保留期；查服务商数据条款（是否训练、保留多久）。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/permissions；https://vercel.com/docs/builds；https://vercel.com/docs/agent/pr-review；https://vercel.com/docs/agent/private-dependencies（2026-12-15 读）

</details>

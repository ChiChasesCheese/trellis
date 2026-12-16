---
id: aie-sandbox-cred-brokering
node: t04.agent-sandbox-execution-environment.credentials
type: qa
step: 1
tags: [原理]
---
## Q
**Credential brokering · 让代码能用密钥，却读不到它**｜原理 · 必会

agent 在沙箱里要调用 GitHub 和模型 API，都需要 token。放进环境变量最省事，为什么不行？有什么办法让它能调用却拿不到？

## A
**让 token 永远不进沙箱：在沙箱的网络出口处替请求加凭据（credential brokering，凭据代理）。** 根因：环境变量或文件里的 token 是"可转移的持有人凭据"（bearer credential，谁拿到谁就能用），agent、每个依赖包、被注入的指令生成的脚本都读得到；恶意代码复制走后，沙箱停止仍然有效。

做法：沙箱里的代码正常发请求，**不带** `Authorization` 头；请求经宿主上的防火墙，对配置过的域名终止 TLS，**加上或替换认证头**，再向上游另开一条 TLS 连接。

```mermaid
sequenceDiagram
  participant C as 沙箱里的代码
  participant P as 宿主上的出口代理
  participant G as api.github.com
  C->>P: GET /repos（无认证头）
  P->>P: 匹配规则，注入 token
  P->>G: GET /repos + 认证头
  G-->>C: 响应经代理原路返回
```

- **读不到就外传不了：** 工具要求"有个 key 变量"时放占位符（Vercel 的 `AI_GATEWAY_API_KEY` 就是占位符）；
- **用途被限定：** 代理只对配置的目的地发凭据；整个文件和环境上传到别的服务，拿不到这份授权；
- **加解密不泄露：** 凭据以加密连接发出；解密用的 CA 是为这个沙箱临时生成的，沙箱停止后销毁；
- **别家同款：** Anthropic 的 Claude Code 云端沙箱里，git 凭据不在沙箱中，沙箱的 git 客户端连代理，代理校验操作（如只许推到指定分支）后才附真实 token。

**Vercel Sandbox 的内置用法：** 创建时声明 `credentials: { aiGateway: true }` 或 `npm: true`，平台配好注入规则；也可在自定义策略里自写，如给 `ai-gateway.vercel.sh` 注入 `Authorization: Bearer ...`。策略不允许 `ai-gateway.vercel.sh` 时，要求 AI Gateway 凭据的沙箱创建失败（400）。凭据留在宿主上仍是有权限的 token，要最小权限、短期、按会话签发。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Credentials vercel.com/docs/sandbox/concepts/credentials、Firewall 的 Credentials brokering 一节；Vercel 博客《A sandbox without a network boundary is only half a sandbox》的"Keep credentials outside untrusted compute"；Anthropic《Making Claude Code more secure and autonomous with sandboxing》；Vercel 文档与博客均 2026-12-15 读，Anthropic 文章 2026-11-21 读

</details>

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
**环境变量或文件里的 token 是"可转移的持有人凭据"（bearer credential，谁拿到谁就能用）。** 沙箱里每个程序都能读：agent 自己、它装的每个依赖包、被注入的指令生成的脚本。恶意代码把它复制到第三方服务器，沙箱停止之后这个 token 还能继续用。

**做法：在沙箱的网络出口处替请求加凭据（credential brokering，凭据代理）。**
1. 沙箱里的代码正常发请求，**不带** `Authorization` 头；
2. 请求出站时经过宿主上的防火墙。对配置过的域名，防火墙终止 TLS，**加上或替换认证头**，再向上游另开一条 TLS 连接；
3. 上游收到带凭据的请求；响应原路返回。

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

**为什么这样安全：**
- **token 从未进入沙箱：** 代码读不到，也就没法外传。沙箱里要求"有个 key 变量"的工具，变量里放占位符（Vercel 的 `AI_GATEWAY_API_KEY` 就是占位符）；
- **用途被限定：** 代理只对配置的目的地发这个凭据。把沙箱的文件和环境整个上传到别的服务，拿不到这份授权；
- **加解密不泄露：** 凭据在宿主上以加密连接发出，不明文出宿主。用于解密的 CA 是临时为这个沙箱生成的，沙箱停止后销毁；
- **同样的模式出现在别家：** Anthropic 的 Claude Code 云端沙箱里，git 凭据和签名密钥不在沙箱中，沙箱里的 git 客户端连一个代理，代理校验操作（如只允许推到指定分支）后才附上真实 token。

**Vercel Sandbox 的两种内置用法：** 创建沙箱时声明 `credentials: { aiGateway: true }` 或 `npm: true`，由平台配置好注入规则；也可以在自定义策略里自己写，如给 `ai-gateway.vercel.sh` 注入 `Authorization: Bearer ...`。若策略不允许 `ai-gateway.vercel.sh`，要求 AI Gateway 凭据的沙箱会创建失败（400）。

**注意不能代替的东西：** 凭据留在宿主上也是一份有权限的 token；它仍然应按最小权限发放：用匹配条件限定范围，令牌短期、按会话签发。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Credentials vercel.com/docs/sandbox/concepts/credentials、Firewall 的 Credentials brokering 一节；Vercel 博客《A sandbox without a network boundary is only half a sandbox》的"Keep credentials outside untrusted compute"；Anthropic《Making Claude Code more secure and autonomous with sandboxing》；Vercel 文档与博客均 2026-12-15 读，Anthropic 文章 2026-11-21 读

</details>

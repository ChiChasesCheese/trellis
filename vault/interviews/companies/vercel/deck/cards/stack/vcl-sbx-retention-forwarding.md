---
id: vcl-sbx-retention-forwarding
node: stack.sandbox
type: qa
step: 11
---
## Q
Vercel Sandbox 的快照保留策略、空闲成本、请求转发的 OIDC 令牌和挑战里两个漏洞的修复，具体是什么？

## A
**快照默认最后一次使用后 30 天过期，删 sandbox 也不停计存储费；空闲成本几乎全是内存；转发给你代理的请求带 OIDC 令牌，代理必须校验 `aud` 与项目。**

**快照保留：**
- 每次 persistent 会话停止都生成快照。`snapshotExpiration` 设默认过期；`keepLastSnapshots` 是 `{ count: 1 到 10, expiration, deleteEvicted }`：只留最近 N 个，被挤出的立刻删除或自然过期。
- 过期必须是 0（不过期）或 1 天到 10 年；不设是最后一次使用后 30 天，每次用它创建 sandbox 重置计时。
- 删 sandbox 不删快照，快照继续计存储费（$0.08/GB-月）。

**空闲成本（默认超时 5 分钟，1 vCPU、2 GB）：** 内存 2 × (5/60) × $0.0212 = $0.00353，CPU 按 1% 利用率 1 × (5/60) × 1% × $0.128 = $0.00011，约 $0.0036。内存占绝大部分，超时别设太长。定价页例子：30 分钟、4 vCPU、10% CPU 利用率 = $0.1104，其中内存 $0.0848（77%）。

**AI Gateway 凭据：** 请求 `aiGateway` 凭据时，沙箱里的 `AI_GATEWAY_API_KEY` 只是占位符，防火墙出站时加真凭据（每会话一个短期凭据，停止即失效）；网络策略没放行 `ai-gateway.vercel.sh` 则创建以 `400` 失败。

**请求转发（`forwardURL`）：** 防火墙规则可把选中的 HTTPS 请求转给你控制的代理。代理收到原始请求，外加头：`vercel-forwarded-host`（原始 SNI）、`-scheme`、`-port`、`-path`，以及 `vercel-sandbox-oidc-token`。该令牌的 `aud` 是配置的 `forwardURL`，带 `team_id`、`project_id`、`sandbox_id`、`sandbox_name`（持久 sandbox 时）。代理要校验签名、签发者、过期时间，并要求 `aud` 与预期的 `forwardURL` 完全一致，防止接受别处签发的令牌。TypeScript 的 `defineSandboxProxy`（`@vercel/sandbox/proxy`）帮你校验并提取元数据；`@vercel/sandbox` 5.0.0 起默认只允许代理自己项目的 sandbox（比较 `VERCEL_PROJECT_ID` 与令牌的 `project_id`），可用 `allow` 回调覆盖；代理不在 Vercel 上或关了系统环境变量时默认全拒。

```mermaid
sequenceDiagram
  participant B as 沙箱内代码
  participant F as 宿主防火墙
  participant P as 你的代理
  B->>F: HTTPS 请求
  F->>P: 转发加 OIDC 令牌
  P->>P: 校验 aud 与项目
  P-->>B: 经策略后的响应
```

**挑战里快照对象被调换的漏洞，一周内修好：** 每个快照对象绑定到创建它的项目，其余一律拒绝；快照创建从客体可触达的环境移到宿主侧服务；存储路径限定到项目并严格校验 URL。另一个漏洞（device-mapper 层读到回收的磁盘块）文章只写了发现，没写修复。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox/concepts/snapshots；https://vercel.com/docs/sandbox/pricing；https://vercel.com/docs/sandbox/lifecycle-webhooks；https://vercel.com/docs/sandbox/concepts/credentials；https://vercel.com/docs/sandbox/concepts/firewall；https://vercel.com/blog/findings-from-the-1-million-dollar-vercel-sandbox-challenge（2026-12-15 读）

</details>

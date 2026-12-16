---
id: vcl-sbx-retention-forwarding
node: stack.sandbox
type: qa
step: 11
---
## Q
Vercel Sandbox 的快照保留策略、空闲成本、请求转发的 OIDC 令牌和挑战里两个漏洞的修复，具体是什么？

## A
**快照保留（retention）：**
- 每次 persistent 会话停止都会生成快照。`snapshotExpiration` 设快照的默认过期；`keepLastSnapshots` 是保留策略 `{ count: 1 到 10, expiration, deleteEvicted }`：只保留最近 N 个，被挤出的要么立刻删除，要么留着自然过期。
- 过期时间必须是 0（不过期）或 1 天到 10 年；不设置时是最后一次使用后 30 天，每次用它创建 sandbox 就重置计时。
- 删除 sandbox 不删快照，快照继续计存储费（$0.08/GB-月）。

**空闲暴露的成本（默认超时 5 分钟，1 vCPU、2 GB）：** 内存 2 × (5/60) × $0.0212 = $0.00353，CPU 按 1% 利用率 1 × (5/60) × 1% × $0.128 = $0.00011，合计约 $0.0036。内存占绝大部分，所以超时不要设得比任务需要长太多。定价页的例子行：30 分钟、4 vCPU、10% CPU 利用率 = $0.1104，其中内存 $0.0848，占 77%。

**生命周期事件：** `sandbox.session.expiring` 默认在超时前 1 分钟发出，用来在会话超时前延长它；另外还有 `started` 和 `stopped`（带停止原因和用量）。

**AI Gateway 凭据：** 创建时请求 `aiGateway` 凭据，沙箱里的 `AI_GATEWAY_API_KEY` 只是占位符，真凭据由防火墙在出站时加上，每个会话签发一个短期凭据，会话停止即失效。如果网络策略没有放行 `ai-gateway.vercel.sh`，创建 sandbox 会以 `400` 失败。

**请求转发（`forwardURL`）：** 防火墙规则可以把选中的 HTTPS 请求转给你控制的代理。代理收到原始请求，外加头：`vercel-forwarded-host`（原始 SNI）、`-scheme`、`-port`、`-path`，以及 `vercel-sandbox-oidc-token`。这个 OIDC 令牌的 `aud` 是配置的 `forwardURL`，并带 `team_id`、`project_id`、`sandbox_id`、`sandbox_name`（用持久 sandbox 时）。代理要校验签名、签发者、过期时间，并要求 `aud` 与自己预期的 `forwardURL` 完全一致，防止接受别处签发的令牌。TypeScript 的 `defineSandboxProxy`（来自 `@vercel/sandbox/proxy`）帮你做这些校验并提取元数据；从 `@vercel/sandbox` 5.0.0 起它默认只允许来自代理自己项目的 sandbox（比较环境变量 `VERCEL_PROJECT_ID` 与令牌的 `project_id`），可用 `allow` 回调覆盖；代理不在 Vercel 上或关闭了系统环境变量时，默认拒绝所有请求。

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

**挑战里一个漏洞的修复（快照对象被调换）：** 一周内修好：控制面把每个快照对象绑定到创建它的项目，其余一律拒绝；快照创建从客体可触达的环境移到宿主侧服务；存储路径限定到项目，并严格校验 URL。另一个漏洞（device-mapper 层让 sandbox 读到已删除 sandbox 回收的磁盘块）的文章只描述了发现，没有写出具体修复。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox/concepts/snapshots；https://vercel.com/docs/sandbox/pricing；https://vercel.com/docs/sandbox/lifecycle-webhooks；https://vercel.com/docs/sandbox/concepts/credentials；https://vercel.com/docs/sandbox/concepts/firewall；https://vercel.com/blog/findings-from-the-1-million-dollar-vercel-sandbox-challenge（2026-12-15 读）

</details>

---
id: vcl-gw-budgets-byok
node: platform.ai-gateway
type: qa
step: 2
---
## Q
AI Gateway 的预算有哪几个范围，一次请求怎么扣？超了返回什么？自带密钥（BYOK）算不算预算，回退到 Vercel 的密钥会怎样？

## A
**四个预算范围：** 团队（所有项目和密钥）；项目（该项目部署用 OIDC 令牌花的，加上限定到该项目的 API 密钥花的）；API 密钥；成员（该成员名下的 API 密钥、个人访问令牌、Sign in with Vercel 令牌）。每个范围都可选，没有预算的范围花费不限。

**怎么扣：** 每次请求先检查范围内的所有预算，任何一个超了就拒绝，即使其他还有余量；一次请求的成本同时加到范围内每一个预算。算例：团队预算 $500 已用 $110，项目 `storefront` 预算 $100 已用 $100，某密钥预算 $50 已用 $10。`storefront` 的部署用 OIDC 令牌发请求，范围是团队和项目，项目已满，被拒；任何用那个未限定项目的密钥发的请求，范围是团队、密钥和成员，都有余量，成功。注意总数互相重叠：团队的 $110 包含项目的 $100 和密钥的 $10。

**超限后的响应：** HTTP `402`，直到预算重置或调高。可选邮件通知在 50%、75%、100%。这与 Vercel Spend Management 是两套东西：后者按计费周期控制整个平台的花费，可以暂停生产部署，但**从不阻断 AI Gateway 调用**；只有 AI Gateway 预算会硬性拒绝。

**三个反直觉点：**
1. **自带密钥的花费不计入预算**，单独计量，所以预算不能用来限制 BYOK 花费。例外：关闭回退后每请求收取的"BYOK without fallback"费用会计入预算。
2. **但预算超限后，该范围内所有请求都被拒绝，包括 BYOK 请求，返回 402。**
3. BYOK 请求失败时，默认会用 Vercel 自己的供应商密钥重试以提高可用性，这部分用量算你的 Credits 余额；可以在设置里关闭"Fallback to Vercel Keys"，关了之后失败不回退，且 Gateway 按请求收取固定费用。使用 BYOK 要求团队买过 AI Gateway Credits 且余额为正，余额不足时 BYOK 请求返回 402。

**成员预算的归属：** 密钥归属到团队则只计入团队预算；归属到某成员则同时计入团队和该成员的预算。个人访问令牌和 Sign in with Vercel 令牌始终以该用户身份计；OIDC 令牌没有用户，不计入成员预算。限定项目的密钥只能通过 REST API 创建（控制台和 CLI 不提供）。

**设计价值：** 一个失控的 agent 循环会按 token 烧钱，硬预算是最后一道保险；按项目的预算配合 OIDC 令牌，让每个项目的上限天然隔离。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/ai-gateway/observability-and-spend/budgets；https://vercel.com/docs/ai-gateway/authentication-and-byok/byok；https://vercel.com/docs/ai-gateway（2026-12-15 读）

</details>

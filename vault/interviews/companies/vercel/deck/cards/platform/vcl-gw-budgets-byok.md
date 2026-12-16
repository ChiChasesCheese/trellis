---
id: vcl-gw-budgets-byok
node: platform.ai-gateway
type: qa
step: 2
---
## Q
AI Gateway 的预算有哪几个范围，一次请求怎么扣？超了返回什么？自带密钥（BYOK）算不算预算，回退到 Vercel 的密钥会怎样？

## A
**硬预算是失控 agent 循环（按 token 烧钱）的最后一道保险：每次请求检查范围内所有预算，任一超了就返回 `402`。**

**四个范围：** 团队（所有项目和密钥）；项目（该项目部署用 OIDC 令牌花的，加限定到该项目的 API 密钥花的）；API 密钥；成员（其名下 API 密钥、个人访问令牌、Sign in with Vercel 令牌）。每个可选，没预算的范围不限。

**怎么扣：** 请求成本同时加到范围内每个预算，任一超了即拒绝，即使别的还有余量。算例：团队预算 $500 已用 $110，项目 `storefront` 预算 $100 已用 $100，某密钥预算 $50 已用 $10。`storefront` 的部署用 OIDC 令牌，范围是团队和项目，项目已满，被拒；用那个未限定项目的密钥发的请求，范围是团队、密钥和成员，都有余量，成功。总数重叠：团队的 $110 含项目的 $100 和密钥的 $10。

**超限：** HTTP `402`，直到重置或调高；可选邮件通知在 50%、75%、100%。与 Vercel Spend Management 是两套：后者按计费周期控制整个平台花费、可暂停生产部署，但**从不阻断 AI Gateway 调用**；只有 AI Gateway 预算硬拒绝。

**三个反直觉点：**
1. **BYOK 花费不计入预算**，单独计量，所以预算限不住它。例外：关闭回退后每请求收的"BYOK without fallback"费用计入。
2. **预算超限后，该范围内所有请求包括 BYOK 都被拒绝，402。**
3. BYOK 请求失败时默认用 Vercel 自己的供应商密钥重试，用量算你的 Credits 余额；设置里可关"Fallback to Vercel Keys"，关了失败不回退，Gateway 按请求收固定费用。用 BYOK 要求团队买过 AI Gateway Credits 且余额为正，不足则 BYOK 请求返回 402。

**成员预算归属：** 密钥归团队只计团队预算；归某成员则同时计团队和该成员。个人访问令牌和 Sign in with Vercel 令牌始终以该用户计；OIDC 令牌没有用户，不计成员预算。限定项目的密钥只能经 REST API 创建。按项目预算配 OIDC 令牌，让每个项目上限天然隔离。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/ai-gateway/observability-and-spend/budgets；https://vercel.com/docs/ai-gateway/authentication-and-byok/byok；https://vercel.com/docs/ai-gateway（2026-12-15 读）

</details>

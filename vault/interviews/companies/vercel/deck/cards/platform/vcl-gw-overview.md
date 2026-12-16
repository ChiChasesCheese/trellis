---
id: vcl-gw-overview
node: platform.ai-gateway
type: qa
step: 1
---
## Q
Vercel AI Gateway 提供什么？怎么认证、怎么计价？它本身是怎么跑在 Fluid compute 上的？

## A
**它是什么：** 托管 API，地址 `https://ai-gateway.vercel.sh`，在任何云或本地都能调用，不要求跑在 Vercel 上（需要 Vercel 账号来创建密钥和付费，但不需要项目或部署）。兼容 OpenAI Chat Completions、OpenAI Responses 和 Anthropic Messages 格式，AI SDK 里用 `provider/model` 字符串（如 `anthropic/claude-sonnet-5`）。支持文本、图像、视频、语音、嵌入等多种模态；Python 通过 OpenAI 或 Anthropic SDK、AI SDK for Python、LangChain、LiteLLM、Pydantic AI 接入。

**它替你做的事：**
- 集中凭据：一个密钥访问多家供应商。
- 路由与故障转移：默认按供应商近期的可用性和延迟动态选择；可用 `order`、`only`、`sort` 指定供应商顺序，用 `models` 数组指定模型回退。
- 请求日志：每个请求的模型、供应商尝试、延迟、token 用量、状态和成本。
- 预算：团队、项目、API 密钥、成员四个范围。
- 缓存：`caching: 'auto'` 做跨供应商的提示缓存，缓存命中的输入 token 按供应商更低的读价计。

**认证：**
- **API 密钥：** 团队范围的密钥，放在 `Authorization: Bearer`。
- **OIDC（OpenID Connect，平台签发的身份令牌）：** 在 Vercel 上，平台把项目的 OIDC 令牌放进每次 Function 调用的 `x-vercel-oidc-token` 请求头，Gateway 接受它代替密钥。AI SDK 的优先级是 `createGateway()` 的 `apiKey` > 环境变量 `AI_GATEWAY_API_KEY` > OIDC，非空密钥永远优先，即使它是无效的，所以部署上想用 OIDC 要删掉环境变量里的 `AI_GATEWAY_API_KEY`。
- 令牌不会自动刷新给 OpenAI 或 Anthropic SDK 客户端：同一个 Function 的令牌复用不到 1 小时就轮换，所以要在每次请求处理函数里调 `getVercelOidcToken()`，不能启动时取一次。

**计价：** 令牌不加价、不收平台费，按供应商标价付费，预付 AI Gateway Credits；付费层级里自带密钥（BYOK）也零加价。免费层有每个模型更低的速率限制，买了额度进入付费层，限制取消，但上游供应商的限制仍适用；`429` 可能来自 Gateway，也可能来自供应商，有 `retry-after` 头就遵守，同样的请求之后可以成功，应该重试而不是改请求。

**它自己是 Fluid 上的应用：** Vercel 自述，AI Gateway 本身是一个普通的 Vercel 项目（Next.js），运行在 Fluid compute 上：首月约 16,000 运行小时里只有约 1,200 小时是 CPU 工作，其余在等供应商，所以 CPU 价只占不到 8% 的运行时间；它在区域内的 Redis 里检查配额。这是 Vercel 的自述（2025-11-06 的博文）。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/ai-gateway；https://vercel.com/docs/ai-gateway/authentication-and-byok/oidc；https://vercel.com/docs/ai-gateway/pricing；https://vercel.com/docs/ai-gateway/rate-limits；https://vercel.com/docs/ai-gateway/models-and-providers/provider-filtering-and-ordering（2026-12-15 读）。最后一段数字来自 https://vercel.com/blog/how-ai-gateway-runs-on-fluid-compute（2025-11-06，2026-12-15 读），是 Vercel 自述。

</details>

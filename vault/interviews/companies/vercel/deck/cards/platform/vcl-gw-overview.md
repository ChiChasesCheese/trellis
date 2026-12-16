---
id: vcl-gw-overview
node: platform.ai-gateway
type: qa
step: 1
---
## Q
Vercel AI Gateway 提供什么？怎么认证、怎么计价？它本身是怎么跑在 Fluid compute 上的？

## A
**一个密钥、一个地址调多家模型供应商，令牌不加价，请求日志、预算、故障转移由平台代管。** 托管 API `https://ai-gateway.vercel.sh`，任何云或本地都能调（要 Vercel 账号建密钥和付费，不要项目或部署）。兼容 OpenAI Chat Completions、OpenAI Responses 和 Anthropic Messages 格式；AI SDK 里用 `provider/model` 字符串（如 `anthropic/claude-sonnet-5`）。多模态（文本、图像、视频、语音、嵌入）；Python 可经 OpenAI 或 Anthropic SDK、AI SDK for Python、LangChain、LiteLLM、Pydantic AI 接入。

**平台代管：**
- **路由与故障转移：** 默认按供应商近期可用性和延迟选；`order`、`only`、`sort` 指定供应商顺序，`models` 数组指定模型回退。
- **请求日志：** 模型、供应商尝试、延迟、token 用量、状态、成本。
- **预算：** 团队、项目、API 密钥、成员四个范围。
- **缓存：** `caching: 'auto'` 做跨供应商提示缓存，命中的输入 token 按供应商更低的读价计。

**认证：**
- **API 密钥：** 团队范围，放 `Authorization: Bearer`。
- **OIDC（OpenID Connect，平台签发的身份令牌）：** 在 Vercel 上，平台把项目的 OIDC 令牌放进每次 Function 调用的 `x-vercel-oidc-token` 头，Gateway 接受它代替密钥。AI SDK 优先级：`createGateway()` 的 `apiKey` > 环境变量 `AI_GATEWAY_API_KEY` > OIDC；非空密钥永远优先，哪怕无效，所以部署上想用 OIDC 要删掉该环境变量。
- 给 OpenAI 或 Anthropic SDK 客户端时令牌不会自动刷新：同一 Function 的令牌复用不到 1 小时就轮换，要在每次请求处理函数里调 `getVercelOidcToken()`，不能启动时取一次。

**计价：** 按供应商标价付费，无平台费，预付 AI Gateway Credits；付费层里自带密钥（BYOK）也零加价。免费层每个模型速率限制更低，买额度进付费层后取消，但上游供应商的限制仍适用。`429` 可能来自 Gateway 或供应商；有 `retry-after` 头就遵守，该重试而不是改请求。

**它自己是 Fluid 上的应用：** 据 Vercel 自述（2025-11-06 博文），Gateway 是普通 Vercel 项目（Next.js）：首月约 16,000 运行小时里只有约 1,200 小时是 CPU 工作，其余在等供应商，所以 CPU 价只占不到 8% 的运行时间；配额在区域内的 Redis 里检查。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/ai-gateway；https://vercel.com/docs/ai-gateway/authentication-and-byok/oidc；https://vercel.com/docs/ai-gateway/pricing；https://vercel.com/docs/ai-gateway/rate-limits；https://vercel.com/docs/ai-gateway/models-and-providers/provider-filtering-and-ordering（2026-12-15 读）。最后一段数字来自 https://vercel.com/blog/how-ai-gateway-runs-on-fluid-compute（2025-11-06，2026-12-15 读），是 Vercel 自述。

</details>

---
id: vcl-gw-fallback-logs
node: platform.ai-gateway
type: qa
step: 3
---
## Q
AI Gateway 的回退顺序怎么配置、怎么执行？请求日志里怎么看到每一次尝试？面试里"LLM 网关做什么、回退该怎么表现"怎么答？

## A
**两层回退：**
- **供应商层：** 同一模型可由多家供应商提供（如 Bedrock 和 Anthropic 都能服务 `anthropic/claude-sonnet-5`）。默认 Gateway 按近期可用性和延迟动态选；`providerOptions.gateway.order: ['bedrock', 'anthropic']` 指定尝试顺序，`only` 限定范围，`sort` 排序。
- **模型层：** `providerOptions.gateway.models: [备选 1, 备选 2]`。执行顺序：先试主模型，其供应商按路由规则依次试；这个模型的所有供应商都失败后，才进入 `models` 数组里的下一个模型；第一个成功的组合给出响应。`models` 和 `order` 可以组合：每个备选模型内部再按供应商顺序试。
- **BYOK 层：** 自带密钥失败时，默认回退到 Vercel 的供应商密钥。

```mermaid
flowchart TB
  A["请求主模型"] --> B{"供应商 1 成功？"}
  B -- "否" --> C{"供应商 2 成功？"}
  C -- "否" --> D["下一个备选模型"]
  B -- "是" --> E["返回响应"]
  C -- "是" --> E
  D --> F["同样按供应商顺序"]
```

**日志里看什么：** 每个请求的日志行有状态码、模型、供应商、用量、成本、持续时间和认证方式；点开能看到路由的每一次尝试。响应的 provider metadata 里有 `modelAttempts`，每个模型一项，里面 `providerAttempts` 逐个供应商记录 `provider`、`credentialType`（`system` 即 Vercel 的密钥）、`success`、`error`、`statusCode`、`startTime`、`endTime`。例：Gemini 通过 `vertex` 返回 503 用了约 15.7 秒，再试 `google` 又 503 用了约 0.3 秒，然后 `anthropic/claude-opus-5` 成功。看日志能直接回答"哪家在慢、回退花了多久"。以编程方式：`GET /v1/generation` 查一次生成（供应商、延迟、token、成本、结束原因）；`vercel ai-gateway requests` 按模型、供应商、状态、项目等过滤，最多回看 32 天，`vercel ai-gateway sessions` 按会话归组；Trace Drains 把每次尝试的追踪发到你的观测后端。

**面试口述（网关做什么、回退怎么表现）：**
1. 一个入口和一把密钥，路由到多家模型供应商，集中速率限制、预算、请求日志和成本追踪。
2. **设计建议（通用做法，不是 Vercel 文档）：只在可重试的错误上回退**，请求本身有问题的 4xx 换模型也没用。Vercel 文档只说 `models` 里的条目"对执行失败作出反应"，没有列出哪些状态码触发回退。`429` 可能来自供应商，有 `retry-after` 就按它等待重试。另有 Decision Fallbacks：只对 decision 请求，可加一个条件条目，在"请求成功但结果不确定"时回退到另一个模型。
3. **备选模型必须评估过：** 能力对等（工具调用、结构化输出、上下文长度），提示词可能要为备选模型调整；否则回退"成功"但质量悄悄变差。
4. **回退要可见：** 日志里每一次尝试都记录，监控回退率，回退率高说明主供应商有问题。
5. Vercel 的特点：令牌零加价；BYOK；预算超限返回 402；在 Vercel 上用 OIDC 认证不用密钥；请求日志逐次记录路由尝试。

**追问：** 回退次数有没有上限？这几页没有写；日志里每次尝试都有记录，可以用 `modelAttempts` 数出实际尝试了几次。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/ai-gateway/models-and-providers/model-fallbacks；https://vercel.com/docs/ai-gateway/models-and-providers/provider-filtering-and-ordering；https://vercel.com/docs/ai-gateway/observability-and-spend/logs；https://vercel.com/docs/ai-gateway/observability-and-spend/budgets；https://vercel.com/docs/ai-gateway/rate-limits（2026-12-15 读）

</details>

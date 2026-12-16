---
id: vcl-gw-fallback-logs
node: platform.ai-gateway
type: qa
step: 3
---
## Q
AI Gateway 的回退顺序怎么配置、怎么执行？请求日志里怎么看到每一次尝试？面试里"LLM 网关做什么、回退该怎么表现"怎么答？

## A
**供应商会挂、会限流，所以网关按"先换供应商、再换模型"的顺序回退，并把每一次尝试记下来。**

- **供应商层：** 同一模型可由多家提供（Bedrock 和 Anthropic 都能服务 `anthropic/claude-sonnet-5`）。默认按近期可用性和延迟动态选；`providerOptions.gateway.order: ['bedrock', 'anthropic']` 指定顺序，`only` 限定范围，`sort` 排序。
- **模型层：** `providerOptions.gateway.models: [备选 1, 备选 2]`。先试主模型并按规则试遍它的供应商，全失败才进下一个模型；第一个成功的组合出响应。`models` 和 `order` 可组合，每个备选模型内部再按供应商顺序。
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

**日志：** 每个请求一行：状态码、模型、供应商、用量、成本、持续时间、认证方式；点开看路由的每次尝试。响应 provider metadata 的 `modelAttempts` 每个模型一项，其 `providerAttempts` 逐供应商记 `provider`、`credentialType`（`system` 即 Vercel 的密钥）、`success`、`error`、`statusCode`、`startTime`、`endTime`。例：Gemini 经 `vertex` 返回 503 用了约 15.7 秒，再试 `google` 又 503 约 0.3 秒，然后 `anthropic/claude-opus-5` 成功，可直接回答"哪家慢、回退花多久"。编程方式：`GET /v1/generation` 查一次生成；`vercel ai-gateway requests` 按模型、供应商、状态、项目过滤，最多回看 32 天，`sessions` 按会话归组；Trace Drains 把每次尝试发到你的观测后端。

**面试口述：**
1. 一个入口一把密钥，路由到多家供应商，集中限流、预算、日志和成本追踪。
2. **设计建议（通用做法，非 Vercel 文档）：只在可重试的错误上回退**，请求本身有问题的 4xx 换模型无用。文档只说 `models` 条目"对执行失败作出反应"，没列触发回退的状态码。供应商的 `429` 有 `retry-after` 就按它等待。另有 Decision Fallbacks：只对 decision 请求，"请求成功但结果不确定"时回退到另一模型。
3. **备选模型必须评估过：** 工具调用、结构化输出、上下文长度对等，提示词可能要调；否则回退"成功"但质量悄悄变差。
4. **回退要可见：** 监控回退率，高说明主供应商有问题。
5. Vercel 特点：令牌零加价；BYOK；预算超限返回 402；Vercel 上用 OIDC 认证不用密钥。

**追问：** 回退次数上限？这几页没写；可用 `modelAttempts` 数实际尝试次数。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/ai-gateway/models-and-providers/model-fallbacks；https://vercel.com/docs/ai-gateway/models-and-providers/provider-filtering-and-ordering；https://vercel.com/docs/ai-gateway/observability-and-spend/logs；https://vercel.com/docs/ai-gateway/observability-and-spend/budgets；https://vercel.com/docs/ai-gateway/rate-limits（2026-12-15 读）

</details>

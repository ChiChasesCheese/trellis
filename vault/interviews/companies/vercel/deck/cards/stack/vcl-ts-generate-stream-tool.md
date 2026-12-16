---
id: vcl-ts-generate-stream-tool
node: stack.reading-typescript
type: qa
step: 1
---
## Q
读 AI SDK 的 TypeScript 代码：`generateText`、`streamText`、带 zod 的 `tool` 各是什么？怎么对应到 Python？

## A
**`generateText` 要 `await`、全部步骤做完才返回；`streamText` 立即返回流；`tool` 用 zod 同时给模型发参数 schema 并校验返回的参数，没有 `execute` 就把调用交还调用方。**

- `generateText`（适合非交互和 agent）：结果对象有 `text`（最后一步的文本）、`steps`、`toolCalls`、`toolResults`、`usage`（所有步骤总用量）、`finishReason`。
- `streamText` **不用 `await`**；`result.textStream` 既是 `ReadableStream` 也是异步可迭代对象，`for await (const t of result.textStream)` 消费。它压住错误以免服务端崩溃，要自己传 `onError` 才看得到。
- 两者默认只跑一步；多步工具循环必须设 `stopWhen`。

**`tool({ description, inputSchema, execute })`：**
- `description`：给模型看，影响选不选这个工具。
- `inputSchema`：zod（或 JSON schema）；把参数的 JSON schema 发给模型，并校验模型返回的参数。
- `execute`：可选 async 函数，参数已是校验过的类型；省略它表示调用不在这里执行（转给前端或队列），循环在此停下。

```ts
import { z } from 'zod';
import { generateText, tool, isStepCount } from 'ai';

const result = await generateText({
  model: 'anthropic/claude-sonnet-5.5',
  tools: {
    weather: tool({
      description: 'Get the weather in a location',
      inputSchema: z.object({
        location: z.string().describe('The location'),
      }),
      execute: async ({ location }) => ({ location, temperature: 72 }),
    }),
  },
  stopWhen: isStepCount(5),
  prompt: 'What is the weather in San Francisco?',
});
```

**要点：** `tools: { name: tool(...) }` 的键是工具名。只要求读懂并能在白板上讲；现场编码能否用 Python 要问招聘方。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/ai-sdk-core/generating-text；https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling；https://ai-sdk.dev/docs/agents/overview；https://job-boards.greenhouse.io/vercel/jobs/6264524004（2026-12-15 读）

</details>

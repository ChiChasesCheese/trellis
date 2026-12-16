---
id: vcl-ts-generate-stream-tool
node: stack.reading-typescript
type: qa
step: 1
---
## Q
读 AI SDK 的 TypeScript 代码：`generateText`、`streamText`、带 zod 的 `tool` 各是什么？怎么对应到 Python？

## A
**`generateText` 与 `streamText`：**
- `generateText` 是 `await` 的：全部步骤做完才返回，结果对象里有 `text`（最后一步的文本）、`steps`、`toolCalls`、`toolResults`、`usage`（所有步骤的总用量）、`finishReason`。适合非交互场景和 agent。
- `streamText` **立即返回**，不用 `await`；`result.textStream` 既是 `ReadableStream` 也是异步可迭代对象，用 `for await (const t of result.textStream)` 消费。它会压住错误以免服务端崩溃，要自己传 `onError` 才看得到。
- 两者默认只跑一步；要多步工具循环必须设 `stopWhen`。

**工具 `tool({ description, inputSchema, execute })`：**
- `description`：给模型看，影响选不选这个工具。
- `inputSchema`：zod schema（或 JSON schema）。它做两件事：把参数的 JSON schema 发给模型，并校验模型返回的参数。
- `execute`：可选的 async 函数，参数已经是校验过的类型；省略它意味着调用不在这里执行（转给前端或队列），循环会在这里停下。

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

**要点：** 看到 `tools: { name: tool(...) }` 就知道对象的键是工具名；看到没有 `execute` 的 tool 就知道循环会交还给调用方。岗位描述原文是"strong TypeScript skills. Deep Python experience is a great fit too if you're excited to work in TypeScript"：Python 是加分，前提是愿意在 TypeScript 里工作，不是免费的替代。这里只要求读懂和能在白板上讲；真正的编码环节能不能用 Python，要在和招聘方的沟通里问清楚，公开资料没有说。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/ai-sdk-core/generating-text；https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling；https://ai-sdk.dev/docs/agents/overview；https://job-boards.greenhouse.io/vercel/jobs/6264524004（2026-12-15 读）

</details>

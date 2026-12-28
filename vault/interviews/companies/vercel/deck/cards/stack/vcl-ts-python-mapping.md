---
id: vcl-ts-python-mapping
node: stack.reading-typescript
type: qa
step: 2
---
## Q
用 Python 的眼睛读 AI SDK 的 TypeScript：zod、async、类型标注和常见语法各对应 Python 的什么？

## A
**读得懂就够：zod 对 pydantic（既给模型发参数 schema，又校验模型返回的参数），`Promise.all` 对 `asyncio.gather`，类型标注运行时不存在。**

| TypeScript | Python 里对应 |
|---|---|
| zod `z.object({...})` | pydantic `BaseModel`；`.describe()` 对应 `Field(description=...)` |
| `await` / `async` | `await` / `async def` |
| `Promise.all([a(), b()])` | `asyncio.gather(a(), b())` |
| `for await (x of stream)` | `async for x in stream` |
| `try { } catch (e) { }`，用 `e instanceof X` 收窄类型 | `try / except X` |
| `a?.b ?? c` | `a.b if a is not None and a.b is not None else c`（可选链加空值合并；只看空值，0 和空串不算） |
| 解构 `const { text } = r` | `text = r.text` |
| 类型标注 `x: string`、泛型 `Foo<T>`（如 `StopCondition<typeof tools>`、`defineHook<{...}>`） | 类型提示 `x: str`、`Foo[T]`；只在编译期，运行时不存在 |
| `import { a } from 'x'` | `from x import a` |
| 箭头函数 `(x) => x + 1`、`async ({ a }) => {...}` | `lambda x: x + 1`、`async def` |
| 模板字符串 `` `Hi ${name}` `` | `f"Hi {name}"` |
| `as T`、`satisfies T`、`z.infer<typeof s>` | 类型断言；`satisfies` 只检查不改类型；`z.infer` 从 zod schema 推出类型，对应 pydantic 的模型类型 |


**读代码的顺序：** 先看 `import`，再看对象的键（工具名、选项名），最后看类型标注；类型标注不影响运行行为。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling；https://job-boards.greenhouse.io/vercel/jobs/6264524004（2026-12-15 读）

</details>

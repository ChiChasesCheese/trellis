---
id: vcl-skills-agentsmd-eval
node: stack.eve-skills
type: qa
step: 4
---
## Q
要让 agent 用上训练数据里没有的框架知识，Vercel 的评测说 skill 和常驻的 AGENTS.md 谁更可靠？数字和原因是什么？

## A
**实验：** 评测集针对 Next.js 16 里不在模型训练数据中的 API（`'use cache'`、`connection()`、`forbidden()`、`cacheLife()`、`cacheTag()`、async `cookies()` 等）。先把评测清理过：去掉泄露答案的提示，改成断言行为而不是实现细节。

| 配置 | 通过率 | Build / Lint / Test |
|---|---|---|
| 无文档 | 53% | 84 / 95 / 63 |
| skill，默认行为 | 53% | 84 / 89 / 58 |
| skill + 明确指令 | 79% | 95 / 100 / 84 |
| AGENTS.md 里放压缩文档索引 | 100% | 100 / 100 / 100 |

**关键发现：**
- **skill 默认根本没被调用：** 56% 的用例里 agent 从未调用 skill，结果和没文档一样，而且 Test 通过率（58%）还比无文档（63%）低，说明闲置的 skill 可能反而是干扰。
- **指令有效但措辞很脆：** 在 AGENTS.md 里写"先探索项目结构，再调用 nextjs-doc skill"，触发率到 95% 以上，通过率 79%。写成"必须调用 skill"则会让 agent 先读文档、被文档模式锚定、忽略项目上下文：`'use cache'` 用例里写对了 `page.tsx`，却漏改 `next.config.ts`；"先探索再调用"两处都对。
- **常驻索引最好：** 索引不是全文，只是告诉 agent 去哪个文件找（目录到文件名的管道分隔格式），并写一句"优先用检索得到的信息，而不是训练记忆"。体积从约 40 KB 压到 8 KB（减少 80%），通过率不变。生成命令：`npx @next/codemod@canary agents-md`。

```mermaid
flowchart TD
  A["任务来了"] --> B{"知识怎么提供"}
  B -- "AGENTS.md 索引" --> C["每轮都在上下文"]
  C --> D["按索引读对应文档"]
  B -- "skill" --> E{"agent 决定调用？"}
  E -- "否，56%" --> F["靠训练记忆"]
  E -- "是" --> D
```

**他们的解释（工作假说，没有单独验证）：** 常驻内容没有"要不要去查"的决策点；每一轮都可用；没有"先读文档还是先探索项目"的顺序问题。

**限度：** 这是一套评测、一家厂商、模型没写名字；常驻索引每一轮都占上下文；作者自己说 skill 更适合用户显式触发的垂直工作流（例如"升级 Next.js 版本""迁移到 App Router"），两者互补，不是 skill 无用。

**对 skill 运行时的启示：** 不能假设模型会主动去拉 skill。要让触发可靠：写清楚的描述、明确的触发规则，或者按入口和任务类型强制预加载；关键知识用常驻索引；用评测测触发率，而不只是测加载后的效果。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals（2026-12-15 读）

</details>

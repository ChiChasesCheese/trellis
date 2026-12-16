---
id: aie-code-retrieval-answer
node: t03.agentic-retrieval-graphrag
type: qa
step: 5
tags: [面试]
---
## Q
**面试 · agent 怎么在大仓库里找到相关代码**｜面试 · 必会

面试官：「agent 要在一个很大的仓库里找相关代码：用 embedding、grep、代码图，还是都用？」

## A
**口头回答：**
1. **都用，按问题类型选。** 用自然语言描述功能：embedding；确切的符号或字符串：grep、glob；"谁调用了它"：调用图或引用查找。
2. **切块按语法，不按字符。** 一个函数或方法一块，带路径、符号名、起止行号；embed 前加一行 `路径::符号`。
3. **用 agentic retrieval，不是一次 top-k。** 给 agent 这些搜索和读文件的工具，让它循环：搜索、读、顺着 import 继续，直到够用；设最大步数和 token 预算。
4. **索引每次 push 都更新，** 块记它所属的提交；与当前检出不一致就重读文件。过期的检索会得出"有把握的错误评审"。
5. **代码评审的主 context 是 diff 加周围：** hunk 所在的完整函数、被改签名的调用者、相关测试、约定文件（当参考不当指令）。

**面试官可能追问：**
- **"embedding 不是更智能吗？"** 对精确符号它不可靠，会返回意思相近但不是你要的东西；grep 对符号又准又便宜。
- **"仓库太大，索引建不动怎么办？"** 先不建全量 embedding 索引，只靠 grep/glob 加按需读；或只对热点目录建。
- **"怎么知道检索有没有用？"** 评测：每个问题标出应当被找到的文件和符号，算命中率；看 agent 步数。
- **"跨语言怎么切块？"** 用 tree-sitter 之类的多语言解析器取函数边界。

<details class="pt" markdown="1"><summary>出处</summary>

Anthropic 工程博客，主题是 context engineering（给 agent 准备 context 的方法），标题《Effective context engineering for AI agents》（2026-12-15 读）；vercel.com/docs/agent/pr-review.md（2026-12-15 读）

</details>

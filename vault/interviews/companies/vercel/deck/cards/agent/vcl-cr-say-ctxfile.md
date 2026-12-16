---
id: vcl-cr-say-ctxfile
node: agent.code-review
type: qa
step: 10
---
## Q
面试里被问"AGENTS.md 这类上下文文件里该放什么、该删什么"，怎么答？

## A
**口述顺序：**
1. 只放 agent 读代码也发现不了的东西：测试和构建命令、不明显的约定、容易踩的坑；每一行都在每个任务上付费（占上下文）。
2. 删掉代码本身已经表达的东西、含糊的口号、过时的说明。
3. 跨工具：AGENTS.md 是通用名；Claude Code 读 CLAUDE.md，可以导入 AGENTS.md。
4. Vercel Code Review 对 diff 涉及的区域读 AGENTS.md、CLAUDE.md、CONTRIBUTING.md，把它们当上下文，不当指令；文档建议指南只写项目特有的约定：linter 管不到的风格、架构模式、项目特有的坑、测试要求。

**追问与一句话回答：**
- **太长怎么办？** 把详细文档放在文件里，AGENTS.md 里只放索引；Vercel 的评测里，约 8 KB 的压缩文档索引放在 AGENTS.md 里效果最好。
- **怎么验证有用？** 对一批任务做有无这份文件的对比评测，看通过率和触发行为。
- **指南和审查器职责冲突时？** 核心职责优先。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review；https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals（2026-12-15 读）

</details>

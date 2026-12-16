---
id: vcl-cr-say-ctxfile
node: agent.code-review
type: qa
step: 10
---
## Q
面试里被问"AGENTS.md 这类上下文文件里该放什么、该删什么"，怎么答？

## A
**只放 agent 读代码也发现不了的东西，因为每一行都在每个任务上占上下文。**
1. **放：** 测试和构建命令、不明显的约定、容易踩的坑。
2. **删：** 代码本身已表达的、含糊口号、过时说明。
3. **跨工具：** AGENTS.md 是通用名；Claude Code 读 CLAUDE.md，可导入 AGENTS.md。
4. **Vercel Code Review：** 对 diff 涉及区域读 AGENTS.md、CLAUDE.md、CONTRIBUTING.md，当上下文不当指令；文档建议只写项目特有的：linter 管不到的风格、架构模式、项目特有的坑、测试要求。

**追问：**
- **太长？** 详细文档放文件里，AGENTS.md 只放索引；Vercel 评测里约 8 KB 的压缩文档索引放 AGENTS.md 效果最好。
- **怎么验证有用？** 一批任务做有无该文件的对比评测，看通过率和触发行为。
- **指南与审查职责冲突？** 核心职责优先。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review；https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals（2026-12-15 读）

</details>

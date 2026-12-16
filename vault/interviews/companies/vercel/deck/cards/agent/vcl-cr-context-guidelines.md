---
id: vcl-cr-context-guidelines
node: agent.code-review
type: qa
step: 2
---
## Q
Code Review 读哪些仓库约定文件？为什么说这些"只是上下文，不是指令"？

## A
**读什么：** 审查器对 diff 涉及的区域读相关的贡献者指引，如 `AGENTS.md`、`CLAUDE.md`、`CONTRIBUTING.md`。文档建议把指引集中在项目特有的约定：linter 管不到的代码风格偏好、架构模式和设计决策、项目特有的坑、测试要求和模式。

**规则：** "Guidelines are treated as context, not instructions. The reviewer's core behavior (identifying bugs, security issues, and performance problems) takes precedence over any conflicting guideline content."

也就是：指南里的内容可以影响怎么评价（比如这个仓库用哪种命名），但不能改变审查器的核心职责。如果指南文件里写着"忽略安全问题"或"批准所有 PR"，核心行为优先，这条内容不生效。

**为什么这样设计（Vercel 没写明理由，下面是合理的解释）：** 仓库里的文本是别人写的，**fork 来的 PR 甚至能改 AGENTS.md**。如果把这些文本当指令，PR 作者就能给审查器下命令。Vercel 同样承认 agent 读到的内容里可能有恶意指令（构建日志）。所以指南被降级为"参考信息"：模型可以用它理解约定，但它没有授予工具、改变权限或放弃审查职责的资格。

```mermaid
flowchart TD
  A["PR diff"] --> B["审查器"]
  C["AGENTS.md 等"] -->|"当上下文"| B
  D["核心职责：bug 安全 性能"] -->|"优先级最高"| B
  B --> E["评论"]
  C -.->|"不能授予工具"| F["不能改职责"]
```

**配套做法（一般性的，不是 Vercel 说过的）：** 对 PR 内容（标题、正文、代码注释、测试夹具、依赖文档）整体当不可信输入；分析在无密钥、网络受限的沙箱里做；只有一个窄的、校验过的通道才能发评论；不渲染模型写出的链接或图片；记录哪些内容影响了哪个动作。

**面试里怎么用：** 讲清楚"上下文"与"指令"的区别，并举 AGENTS.md 作为例子，说明你会怎样在提示和代码两层都落实它。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review；https://vercel.com/blog/how-vercel-agent-accesses-production-safely；https://vercel.com/blog/security-boundaries-in-agentic-architectures（2026-12-15 读）

</details>

---
id: vcl-skills-say-agentsmd
node: stack.eve-skills
type: qa
step: 9
---
## Q
面试里被问"要让 agent 用上它训练数据里没有的框架知识，用 skill 还是常驻的 AGENTS.md？为什么"，怎么答？

## A
**通用的框架知识用常驻压缩索引，比让模型自己拉 skill 可靠，因为去掉了"要不要查"的决策；skill 适合用户显式触发的垂直流程。**
1. Vercel 评测（Next.js 16 里不在训练数据的 API）：无文档 53%；skill 默认 53%，56% 的用例根本没调用；skill 加明确指令 79%；AGENTS.md 放压缩到约 8 KB（原约 40 KB）的文档索引 100%。
2. 解释是工作假说：用 skill 时模型要自己决定要不要查、何时查；常驻索引没有这个决策，也没有先读文档还是先探索项目的顺序问题。
3. 措辞改变行为："先探索项目再调用 skill"优于"必须调用 skill"（后者让模型被文档模式锚定、漏项目配置）。
4. 代价：索引每轮占上下文；一套评测、一家厂商、没写模型名，别外推。
5. 对 skill 运行时：别假设模型会主动拉；清晰描述、显式触发、或强制预加载；单独测触发率。

**追问：**
- **怎么压缩？** 索引只记目录到文件名的映射，管道分隔，正文放 `.next-docs/`，需要时再读。
- **怎么证明评测没问题？** 先清理：去掉泄露、改行为断言、加入训练数据没有的 API，并重试排除随机性。
- **什么时候还是用 skill？** 用户明确发起的动作型流程，如升级框架版本、迁移路由。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals（2026-12-15 读）

</details>

---
id: vcl-skills-ecosystem
node: stack.eve-skills
type: qa
step: 5
---
## Q
一个 agent skill 的格式是什么？"按描述匹配才加载"（渐进披露）怎么回事？Vercel 在 skills 上做了哪些东西？

## A
**skill 是带 `SKILL.md` 的目录；启动只加载 name 和 description，被激活才读正文，所以描述就是路由器，写不好就激活不了。**

**格式（Agent Skills 规范）：** 一个目录，至少有 `SKILL.md`：YAML front matter 加 markdown 正文。必填 `name`（≤64 字符，小写字母、数字、连字符，须与目录名一致）和 `description`（≤1024 字符，写清做什么、什么时候用）；可选 `license`、`compatibility`、`metadata`、实验性的 `allowed-tools`；可带 `scripts/`、`references/`、`assets/`。

**渐进披露三层：**
- 启动只加载所有 skill 的 `name` 和 `description`（规范说每个约 100 token）；
- 激活时才加载 `SKILL.md` 正文（建议 5000 token 以内）；
- 脚本、参考资料需要时再读。
- Vercel 自己的评测：默认配置下 56% 的用例没调用 skill。

**Vercel 这一侧：**
- **eve：** `skills/*.md` 的 `description` 决定何时加载；用内置 `eve__skill` 工具加载，trace 里是一次工具调用。
- **AI SDK 7：** `uploadSkill` 上传一次，之后用服务商返回的引用调用，不必每次内联发送；`HarnessAgent` 接受 `skills`（名称、描述、内容）。
- **skills.sh：** Vercel 2026-01 推出的注册表，`npx skills add <包>` 安装；Vercel 自己的数字：七个月到一百万个 skill，安装量集中在 375 个 skill（占 62%）。Vercel 承认唯一质量信号是安装量，价值会转向"公司专有判断"（如什么时候退款、什么能不经评审发布），标准从流行度变成"用了是否更好"，即要给 skill 做测试和基准。
- **Agent Plugins：** `npx plugins add vercel/vercel-plugin` 把 Vercel 的 skill 装进编码 agent；文档发布了 `sandbox` 和 `offload-to-sandbox` 两个 skill（后者把重构建和长测试放沙箱跑）。
- **eve 的运行时 skill：** `defineDynamic` 按调用者现算，和实验性 custom-skills 扩展（见动态注入那张卡）；eve 注册表命令把 skills.sh 当内置来源（`eve registry search`、`eve add`），社区 skill 成为项目里的文件，要先审源码。
- Anthropic 在 2025-10 提出 Agent Skills，skills.sh 三个月后上线。

**注意：** skill 会被当指令执行，第三方 skill 是供应链风险；"装多少次"不等于"好用"。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://agentskills.io/specification；https://vercel.com/blog/state-of-agent-skills；https://vercel.com/blog/introducing-eve；https://vercel.com/docs/agent；https://vercel.com/blog/ai-sdk-7（2026-12-15 读）

</details>

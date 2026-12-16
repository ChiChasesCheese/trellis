---
id: vcl-skills-ecosystem
node: stack.eve-skills
type: qa
step: 5
---
## Q
一个 agent skill 的格式是什么？"按描述匹配才加载"（渐进披露）怎么回事？Vercel 在 skills 上做了哪些东西？

## A
**格式（Agent Skills 规范）：** 一个 skill 是一个目录，至少有 `SKILL.md`：YAML front matter 加 markdown 正文。必填：`name`（≤64 字符，小写字母、数字、连字符，必须与目录名一致）和 `description`（≤1024 字符，写清楚做什么、什么时候用）；可选 `license`、`compatibility`、`metadata`、实验性的 `allowed-tools`；还可以带 `scripts/`、`references/`、`assets/`。

**渐进披露（progressive disclosure）三层：**
- 启动时只加载所有 skill 的 `name` 和 `description`（规范说每个约 100 token）；
- 被激活时才加载 `SKILL.md` 正文（建议 5000 token 以内）；
- 脚本、参考资料等文件在需要时再读。
- 所以描述就是"路由器"：描述写不好，skill 就激活不了。Vercel 自己的评测里，默认配置下 56% 的用例没有调用 skill。

**Vercel 这一侧的事实：**
- **eve：** `skills/*.md` 的 `description` 决定何时加载；加载用内置的 `eve__skill` 工具，trace 里是一次工具调用。
- **AI SDK 7：** `uploadSkill` 把 skill 上传一次，之后用服务商返回的引用对象调用，不必每次随请求内联发送；`HarnessAgent` 接受 `skills`（名称、描述、内容）。
- **skills.sh：** Vercel 2026 年 1 月推出的注册表，`npx skills add <包>` 安装；Vercel 自己的数字是七个月到一百万个 skill，安装量集中在 375 个 skill（占 62%）。Vercel 承认唯一的质量信号是安装量，并预测价值会转向"公司专有判断"（比如什么时候退款、什么能不经评审发布），衡量标准会从流行度变成"用了是否更好"，即要给 skill 做测试和基准。
- **Agent Plugins：** `npx plugins add vercel/vercel-plugin` 把 Vercel 的 skill 装进编码 agent；文档里发布了 `sandbox` 和 `offload-to-sandbox` 两个 skill（后者把重的构建和长测试放到沙箱跑）。
- **eve 的运行时 skill：** 除了 `skills/` 里的静态文件，还有 `defineDynamic` 按调用者现算的 skill，和让用户自己存带版本 skill 的实验性 custom-skills 扩展（详见动态注入那张卡）；eve 的注册表命令还把 skills.sh 当内置来源（`eve registry search`、`eve add`），社区 skill 变成项目里的文件，要先审源码。
- Anthropic 在 2025 年 10 月提出 Agent Skills，skills.sh 三个月后上线。

**注意：** skill 是"给 agent 的说明书"，会被当成指令执行，所以第三方 skill 是供应链风险；"装多少次"不等于"好用"。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://agentskills.io/specification；https://vercel.com/blog/state-of-agent-skills；https://vercel.com/blog/introducing-eve；https://vercel.com/docs/agent；https://vercel.com/blog/ai-sdk-7（2026-12-15 读）

</details>

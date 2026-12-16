---
id: vcl-skills-dynamic-injection
node: stack.eve-skills
type: qa
step: 6
---
## Q
岗位描述写"动态 skill 注入：agent 在运行时获得新能力、不用重新部署、每个只在需要的地方加载"。eve 已经公开了哪些运行时机制，哪些仍是空白？

## A
**eve 已公开运行时 skill 机制；Vercel Agent 自己怎么存、选、加载、评测 skill 没公开；Vercel 评测里默认 56% 的用例没调用 skill。**

**eve 的机制（最接近的参照，不是 Vercel Agent 团队的实现）：**
- **`defineDynamic(fn)`：** 按调用者、对话或外部数据现算一个模型、子 agent、连接、工具、skill 或指令；返回定义，返回 `null` 就不提供。eve 在**每次普通模型调用之前**运行它（含审批、登录、引导之后继续的那次），20 次模型调用的回合跑 20 次。网络请求、数据库查询、沙箱读取要包进 `ctx.memo(key, fn)`：key 决定结果保留多久（每次运行、每回合、每会话、每个租户），部署变更会清掉缓存，回调拿到稳定的 `idempotencyKey`。
- **动态 skill：** `defineSkill` 包进 `defineDynamic`，就能给不同用户、租户、频道不同的 skill；静态的只在构建时跑一次，动态的运行时也跑。部署改了静态 skill 的指令，eve 会让模型重载它（动态 skill 除外）。
- **custom-skills 扩展（实验性，`eve/experimental/extensions/custom-skills`）：** 对话的人自己教 agent 技能，说一句保存，下一条消息生效。
  - **版本：** 每次保存是不可变版本；一个 skill 的第一个干净版本直接生效，之后的保存是草稿，要发布才生效；发布更早的版本就是回滚。
  - **应用模式：** `always`（每回合在系统提示里，如人设）、`on-demand`（列名字，模型相关时加载）、`deferred`（不进提示，搜索到才出现）。
  - **作用域：** 默认每个登录的人有 `personal`，Slack、Discord、Teams 频道或群聊里还有全员共享的 `channel`；匿名调用者和以应用身份运行的计划任务没有作用域，所以一次运行不能给以后所有运行留 skill。可传 `scopes` 函数自定义（如加只读的公司级 skill），每次模型调用和工具调用前运行。
  - **审批：** 发布、回滚、删除、任何在共享作用域生效的改动都要批准；批准卡显示将生效的内容，只对卡上那个 skill 的 `id` 有效，同名重建被拒绝。
  - **存储：** Vercel Blob（需 Blob 令牌或 OIDC 配好的 store）；多个 agent 共用一个 store 要各设 `namespace`，否则共享所有人的 skill。
  - agent 的工具：`create`、`list`、`publish`、`read`、`set_mode`、`remove`、`manage`（带生命周期规则的 skill）；后几个是 deferred，每次请求只多三个工具。
- **其他零件：** 渐进披露的 `SKILL.md`；AI SDK 7 的 `uploadSkill`；Workflow SDK 的实验性动态 workflow（源码最大 128 KiB，运行执行上下文 2,048 字节，约 30 个 step 别名）；`prepareStep` 改 `activeTools`。

**仍没公开：** Vercel Agent 怎么存 skill、怎么选控制台、Slack、CLI 三个入口各加载哪些、在 workflow step、沙箱还是 harness 里加载、评测门槛和灰度、是否用 eve 的机制。别把 eve 的机制说成他们的实现。

**要问对方：** 统一 skill 层是扩展 custom-skills 的版本、模式、作用域、审批，还是另一套？对提示缓存怎么办？新 skill 上线过什么评测门槛？

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://eve.dev/docs/skills；https://eve.dev/docs/guides/dynamic-capabilities；https://eve.dev/docs/experimental/custom-skills；https://vercel.com/docs/workflows/pricing；https://vercel.com/blog/ai-sdk-7（2026-12-15 读）

</details>

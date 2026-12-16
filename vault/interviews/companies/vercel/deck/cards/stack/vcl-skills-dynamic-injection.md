---
id: vcl-skills-dynamic-injection
node: stack.eve-skills
type: qa
step: 6
---
## Q
岗位描述写"动态 skill 注入：agent 在运行时获得新能力、不用重新部署、每个只在需要的地方加载"。eve 已经公开了哪些运行时机制，哪些仍是空白？

## A
**岗位描述的原话：** "Develop the infrastructure for dynamic skill injection, so the agent picks up new capabilities at runtime without a redeploy and loads each one only where it's needed."

**eve 已经公开的运行时机制（最接近的公开参照，仍不是 Vercel Agent 团队的实现）：**
- **`defineDynamic(fn)`：** 根据调用者、对话或外部数据，现算一个模型、子 agent、连接、工具、skill 或指令；函数返回定义，返回 `null` 就是不提供。eve 在**每次普通模型调用之前**运行它（包括审批、登录、引导之后继续的那次），所以一个 20 次模型调用的回合会跑 20 次。网络请求、数据库查询、沙箱读取都要包进 `ctx.memo(key, fn)`：key 决定结果保留多久（每次运行、每回合、每会话、每个租户），memo 结果是缓存，部署变更会清掉，memo 的回调拿到稳定的 `idempotencyKey`。函数能读到会话、认证的调用者、频道、对话空间和已有消息。
- **动态 skill：** 把 `defineSkill` 包进 `defineDynamic`，就能给不同用户、租户或频道不同的 skill；静态的 `defineSkill` 只在构建时跑一次，动态的运行时也跑。部署改了静态 skill 的指令时，eve 会让模型重载它，动态 skill 除外。
- **custom-skills 扩展（实验性，`eve/experimental/extensions/custom-skills`）：** 让和 agent 对话的人自己教它技能，说一句保存，下一条消息就生效。
  - **版本：** 每次保存是一个不可变的版本；一个 skill 的第一个干净版本直接生效，之后的保存是草稿，要发布才生效；发布更早的版本就是回滚。
  - **应用模式：** `always`（每回合都在系统提示里，如人设）、`on-demand`（列出名字，模型相关时加载）、`deferred`（不进提示，模型搜索到才出现）。
  - **作用域：** 默认每个登录的人有 `personal`，在 Slack、Discord、Teams 频道或群聊里还有全员共享的 `channel`；匿名调用者和以应用身份运行的计划任务没有作用域，所以一次运行不能给以后所有运行留下 skill。可传 `scopes` 函数自定义（例如加只读的公司级 skill），它在每次模型调用和工具调用前运行。
  - **审批：** 发布、回滚、删除，以及任何在共享作用域生效的改动都要等批准；批准卡片显示将要生效的内容，批准只对卡片上那个 skill 的 `id` 有效，同名重建会被拒绝。
  - **存储：** Vercel Blob（需要 Blob 令牌或 OIDC 配好的 store），多个 agent 共用一个 store 时要各设 `namespace`，否则共享所有人的 skill。
  - 给 agent 的工具：`create`、`list`、`publish`、`read`、`set_mode`、`remove`、`manage`（带生命周期规则的 skill）；后几个是 deferred，所以每次请求只多三个工具。
- **其他零件：** 渐进披露的 `SKILL.md` 格式；AI SDK 7 的 `uploadSkill`（服务商侧上传一次、之后引用）；Workflow SDK 的实验性动态 workflow（源码最大 128 KiB，运行执行上下文 2,048 字节，约 30 个 step 别名）；AI SDK 的 `prepareStep` 可以每步改 `activeTools`。
- Vercel 自己的评测：skill 默认调用不上（56% 未调用），可靠性要靠明确指令或常驻索引。

**仍然没有公开的：** Vercel Agent 在控制台、Slack、CLI 三个入口、这个规模下怎么存 skill、怎么选哪个入口加载哪些、在 workflow step、沙箱还是 harness 里加载、怎么做评测门槛和灰度、skill 是不是由 eve 的机制提供。不要把 eve 的机制说成他们的实现。

**怎么问对方：** "eve 的 custom-skills 已经有版本、模式、作用域和审批，Agent 这边的统一 skill 层是在这个模型上扩展，还是另一套？skill 变化对提示缓存的影响怎么处理？一个新 skill 上线要过什么评测门槛？"

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://eve.dev/docs/skills；https://eve.dev/docs/guides/dynamic-capabilities；https://eve.dev/docs/experimental/custom-skills；https://vercel.com/docs/workflows/pricing；https://vercel.com/blog/ai-sdk-7（2026-12-15 读）

</details>

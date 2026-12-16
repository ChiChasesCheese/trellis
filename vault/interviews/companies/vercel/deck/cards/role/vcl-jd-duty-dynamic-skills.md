---
id: vcl-jd-duty-dynamic-skills
node: role.jd
type: qa
step: 6
---
## Q
职责第五条"dynamic skill injection"拆开是哪三个要求？公开资料里有哪些现成的零件？

## A
**新 skill 发布不走部署，每个只在需要它的入口、任务、团队里加载；Vercel 自己的评测说光"可发现"不够，激活默认不可靠（默认 56% 的用例没调用）。**

原文："Develop the infrastructure for dynamic skill injection, so the agent picks up new capabilities at runtime without a redeploy and loads each one only where it's needed"

**三个要求：**
1. **运行时获得新能力、不重新部署：** skill 的发布路径和部署路径分开。
2. **只在需要的地方加载：** 按入口、任务类型、会话、团队权限限定范围。
3. **基础设施：** 存储、索引、版本、评测、回滚，不只是"读一个 markdown 文件"。

**公开的零件：**
- **渐进披露：** 启动只加载每个 skill 的名称和描述，被激活才读正文。
- **AI SDK 每步调整：** `prepareStep` 每一步可改 `activeTools` 和 `toolChoice`，按阶段限定工具；是"只在需要的地方加载"在工具层最直接的机制。
- **eve：** `skills/` 描述匹配才加载；`defineDynamic` 按调用者在运行时现算 skill；实验性 custom-skills 扩展让用户保存带版本的 skill（常驻、按需、搜索才出现三种模式，发布和回滚要审批）。最接近的公开参照。
- **动态 workflow（实验性）：** 在已部署的 step 之上，用部署之后才组装的源码启动 run。

**面试要决定的：** skill 存哪、怎么索引、在哪层加载（harness、workflow step 还是沙箱）、skill 带来的工具怎么走同一套权限检查、变更怎么影响 prompt 缓存、新 skill 怎么评测才能上线。Vercel 自己的实现没公开，当问题向面试官提。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://ai-sdk.dev/docs/agents/loop-control；https://vercel.com/blog/introducing-eve；https://eve.dev/docs/guides/dynamic-capabilities；https://eve.dev/docs/experimental/custom-skills（2026-12-15 读）

</details>

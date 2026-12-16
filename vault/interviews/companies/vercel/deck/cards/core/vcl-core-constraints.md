---
id: vcl-core-constraints
node: core
type: qa
step: 2
---
## Q
从第一性原理看，排查和审查这类生产 agent 有哪五个硬约束？每个约束逼出了什么设计？

## A
**每个约束直接决定一块设计；设计题把这五条各过一遍，骨架就出来了。**

1. **模型的输出不可信：** 会编造、会格式错，还会被读到的内容带偏（日志或 PR 里藏着指令，叫 prompt injection）。
   - **设计：** 结论必须指向证据（哪条日志、哪个指标）；结构化输出用 schema 校验；读到的内容只当数据；质量靠 eval（一组固定的真实任务，每次改动都重跑打分）来量。
2. **任务比进程活得久：** 一次调查要几分钟，等人批准可能几小时，中途会部署、会崩溃。
   - **设计：** 持久执行（durable execution）：每一步的结果记进事件日志，进程死后从日志重放（replay）接着跑；有副作用的步骤要幂等；等待时不占计算。零件是 Workflow SDK。
3. **动作有破坏力：** 要跑不可信的代码，要改生产资源。
   - **设计：** 代码进 Sandbox（Firecracker microVM：每个沙箱有自己的内核，比共享内核的容器隔离强）；权限默认只读，写操作先出计划，人批准后只发覆盖这份计划的短期令牌，由平台检查每次调用，不靠模型自觉。
4. **上下文有限且贵：** 日志海量，token 按量计费，用户在等。
   - **设计：** 先缩小范围再推理（时间窗、哪次部署、哪类错误）；工具输出截断并脱敏；每次运行设成本和步数上限；经 AI Gateway 选模型，出故障时切换。
5. **信任来自有用且可控：** 一条错误的审查评论、一个编造的根因，用户就会关掉它。
   - **设计：** 精确率优先，没把握就说"没有结论"；边做边流式展示进度和证据；在用户已经在的地方工作（PR、Slack、CLI、控制台）。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/how-vercel-agent-accesses-production-safely；https://vercel.com/docs/agent/chat/permissions；https://vercel.com/docs/sandbox/concepts；https://vercel.com/blog/making-every-harness-durable（2026-12-15 读）

</details>

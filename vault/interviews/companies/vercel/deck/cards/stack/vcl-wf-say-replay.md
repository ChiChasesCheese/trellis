---
id: vcl-wf-say-replay
node: stack.workflow
type: qa
step: 8
---
## Q
面试里被问"基于重放的持久执行怎么工作？workflow 代码绝对不能做什么"，怎么答？

## A
**恢复时 workflow 从头重放，已完成的 step 取记录的结果，所以 workflow 必须确定性：网络和其他副作用只能放进 step，时间和随机数要用重放时不变的值。**
1. 编排代码只串起副作用调用；每个副作用动作（调 LLM、调 API、写库）是一个 step，结果追加进事件日志。
2. 恢复时 workflow 函数从头重跑；已完成的 step 直接返回记录的结果，局部变量就这样重建。
3. 所以必须确定性：不能读墙钟时间、随机数、网络、遍历顺序不稳定的结构，除非放进 step，或由平台固定成重放不变的值。
4. Vercel：`"use workflow"` 函数跑在受限沙箱里，没有完整 Node，`Date` 和 `Math.random` 被固定、重放值不变；`"use step"` 函数有完整 Node，会重试、结果落日志。
5. 参数按值传递；令牌这类秘密放 step，固定的随机数不是秘密。
6. 代价：历史越长重放越慢，事件数有上限（默认 25,000）。

**追问：**
- **代码改了，在途 run 怎么办？** 日志步骤和新代码对不上会出错。Vercel 默认把 run 钉在创建它的 deployment 上；自己做要用版本号分支。
- **为什么不序列化整个进程状态？** 重放只存事件，代码升级和审计更容易；快照只是长 run 的优化（QuickJS）。
- **step 里没有确定性要求？** 对，但要幂等，因为至少执行一次。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/workflows/concepts；https://workflow-sdk.dev/docs/foundations/workflows-and-steps（2026-12-15 读）

</details>

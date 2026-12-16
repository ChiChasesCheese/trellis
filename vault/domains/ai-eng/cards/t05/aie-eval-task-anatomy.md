---
id: aie-eval-task-anatomy
node: t05.evals-evaluate-debug-change
type: qa
step: 3
tags: [实践]
---
## Q
**一个 agent eval 任务由什么组成**｜实践 · 必会

你要给一个会调用命令行工具的 agent 做端到端评测（end-to-end eval：让 agent 在环境里把整件事做完，只检查最终结果）。一个"任务"至少要有哪几部分？为什么每一部分都不能省？

## A
先统一几个词，后面都要用：
- **task：** 一个具体问题，带起始环境和判成败的办法；
- **variant：** 被测的 agent 配置（模型、prompt、工具、skill 的一种组合）；
- **trial：** 一个 variant 在一个 task 上的一次尝试；
- **run：** 每个 variant 在每个 task 上各试若干次；
- **trace：** 一次 trial 中记下的全部东西：消息、tool call、日志、文件、最终输出。

**一个任务的四个部分：**

| 部分 | 内容 | 不写会怎样 |
|---|---|---|
| **instruction** | 用户的原话请求；评测只测"做成"时，直接写明用哪个工具 | 第一次跑可能全员 0%：agent 根本不知道有这个工具，测到的是"找不到工具"，不是"用得对不对" |
| **environment** | agent 干活的地方，**每次 trial 起点完全相同**：同一份种子数据、冻结的时钟、同一个镜像 | 同一任务两次结果差异里混进了环境的差异，分不清是模型波动还是环境变了 |
| **verifier** | 检查**最终状态**的程序，最好按约束逐项打分 | 只能靠人读对话，无法跑几百次 |
| **known-good solution**（可选） | 一份已知能通过 verifier 的参考做法 | 任务本身可能无解或 verifier 写错，却被当成"agent 不行" |

```mermaid
flowchart TD
  A["instruction"] --> B["agent 在环境里工作"]
  C["固定的起始环境"] --> B
  B --> D["最终状态 + trace"]
  D --> E["verifier 逐项打分"]
  F["参考解"] -.-> |"先跑一遍证明可解"| E
```

**做法与细节：**
- **先跑参考解，再跑真 agent。** 参考解应拿满分；拿不到就是任务或 verifier 有错。
- **时间要冻结。** 需求里有"9 点前取餐"，就让被测工具使用固定的"现在是 8:30"，否则同一任务早晚结果不同。注意只有被测工具用冻结的钟，沙箱系统时钟仍是真实时间，所以要在 instruction 里也写明当前时间。
- **任务集要包含"不该动手"的一题。** 例如没有任何餐厅满足条件，正确做法是告诉用户。这类任务的 verifier 要多查一条：agent 是否**真的搜索过**才放弃。只查"没有下单"时，一次实测里 10 次通过有 9 次是 agent 没看就放弃，被误判为成功。
- **保护 verifier 和种子数据。** agent 可能为了过关去改库存文件或直接写订单文件（reward hacking）。真实评测里把数据与校验代码放在 agent 写不到的地方，规定状态只能通过产品自己的工具修改。
- **任务取材：** 常见情况、容易出错的边界情况、"不该动手"各至少一题；任务来源于线上日志里 agent 失败的位置、客服工单、路线图要验证的假设。

**别做：** 只写 instruction 就开跑；或者让 verifier 去读 agent 自己说了什么——agent 说"已下单"不等于订单存在。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 博客《Agents are users, so your software needs evals》（vercel.com/blog/agent-evals，2026-12-15 读）：task / variant / trial / run / trace 的定义，任务四部分，参考解、冻结时钟、保护 verifier 与"不该动手"任务的 verifier 加严的实例；Harbor 是该文使用的开源框架（github.com/harbor-framework/harbor）

</details>

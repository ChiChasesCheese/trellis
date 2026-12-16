---
id: aie-agent-react-plan-reflection
node: t04.agent-planning-planning-execution-reflection-too
type: qa
step: 2
tags: [考点]
---
## Q
**Agent planning · 先规划还是边做边看？reflection 什么时候值得付代价？**｜考点 · 必会

任务一是"修复一个失败的测试"，任务二是"把 200 个客户的数据迁到新系统"。分别用先规划再执行，还是 ReAct 边做边看？reflection 加不加？

## A
**步骤便宜可逆、结果决定下一步用 ReAct；昂贵或不可逆用先规划再执行；reflection 只在有 verifier 时值得。**

**ReAct（Thought、Act、Observation 交替）**：每一步根据上一步的观察决定下一步。
- 优点：实现最简单；遇到意外（接口返回意料之外的结构）能立刻调整；
- 缺点：每一步只看眼前，**长任务容易漂移（drift）**，忘记最初目标或重复同一动作；没有"整体计划"可审查，每步的代价和顺序事先不可知。

**先规划再执行：** 先生成完整计划，**验证后**再执行。
- 验证内容：计划里的工具都存在、顺序合理（先有 id 才能用 id）、总成本和步数有上限、写操作是否需要批准；
- 适用：步骤昂贵或**不可逆**（迁移、批量改动）、需要事先批准、需要给用户预览；
- 缺点：计划基于事先的信息，执行中遇到意外要**重新规划**，所以通常是"计划，执行一段，检查，必要时重规划"。

**选择：**
| 任务 | 选法 | 原因 |
|---|---|---|
| 修失败的测试 | ReAct | 每步结果（测试输出）决定下一步，探索性强，步骤便宜可逆 |
| 迁移 200 个客户 | 先规划再执行 | 昂贵、批量、不可逆，需要事先列出清单、预览并批准，再分批执行并核对 |

**reflection（让模型批评自己上一步的结果）值得不值得，取决于有没有 verifier（验证器）：**
- **有真值反馈：** 测试是否通过、schema 校验、编译器报错、对账是否平衡。reflection 把这些反馈当输入，模型据此修正，通常有效；
- **没有真值：** 只是让模型"再看看自己对不对"，它常常维持原判，甚至把对的改错，**多花 token 而没有信息增量**。常见的失败是：agent 只处理了 50 项里的 40 项，却自己宣布完成；让它"再检查一遍"，它往往维持原判（这类 reflection 出错的例子见 Huyen《AI Engineering》ch6 的 Planning failures 一节）。

```python
# 伪代码：model.write_patch / model.revise / run_tests 是示意的接口，不是某个库的 API
async def fix_until_green(task, model, run_tests, max_rounds=3):
    patch = await model.write_patch(task)
    for _ in range(max_rounds):
        ok, output = run_tests(patch)           # 真值：测试结果
        if ok:
            return patch
        patch = await model.revise(task, patch, feedback=output)  # reflection 用真实输出
    raise RuntimeError("tests still failing; hand to a human")
```

```mermaid
flowchart TD
  A["任务"] --> B{"步骤昂贵或不可逆？"}
  B -- "是" --> C["生成计划 + 验证 + 批准"]
  C --> D["分批执行并核对"]
  B -- "否" --> E["ReAct 逐步"]
  E --> F{"有 verifier？"}
  D --> F
  F -- "有" --> G["reflection 用真实反馈"]
  F -- "没有" --> H["不加 reflection"]
```

**成本算法：** reflection 每多一轮就多一次模型调用，且把上一轮的内容再读一遍；先问"这一轮能得到什么新信息"，答不出来就不加。

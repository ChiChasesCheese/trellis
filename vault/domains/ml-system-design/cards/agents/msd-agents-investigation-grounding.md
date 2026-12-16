---
id: msd-agents-investigation-grounding
node: agents.investigation
type: qa
step: 5
---
## Q
**深挖 · 为什么模型会编，哪些防御对读日志和代码的 agent 真正有效**｜事故排查 agent

面试官：「agent 说『错误是由 `auth_service` 的连接池耗尽引起的』，但你的系统里根本没有这个服务。模型为什么会编？你怎么让这种话发不出去？」

## A
**一句话。** 模型是在预测"最像样的下一段文字"，而不是在查证事实；事实缺了，它会补一个听起来合理的。对读日志和代码的 agent，有效的防御是让每条结论都落在工具取回的证据上，由程序核对引用，并允许它说"没找到"；温度调成 0 不是防御。

**为什么会编。** 训练目标是让文本连贯。日志里没有直接证据时，"连接池耗尽"这类常见根因的先验很高，模型会把它说成事实；上下文被压缩后，早先的证据丢了，结论却还留着。

**四道有效的防线。**
| 防线 | 做法 | 管不了 |
|---|---|---|
| 证据来自工具 | 结论只能引用本次运行里工具真实返回过的内容 | 工具返回的数据本身有误 |
| 引用到具体行或 ID | 日志行 ID、部署 ID、文件加行号，不接受"日志显示" | 引用的行存在但不支持结论 |
| 程序核对 | 代码检查引用是否存在、引文是否真的出现在那条数据里 | 语义上的曲解 |
| 允许"未找到" | 提示和报告结构都有"未找到证据"一栏，且比编一个结论得分高 | 模型对错误结论很有把握时 |

**核对器（发布前必过）。**
```python
from types import SimpleNamespace as NS

def verify(report: dict, run_log: dict) -> dict:
    for cause in report["causes"]:
        for ev in cause["evidence"]:
            rec = run_log.get(ev["ref"])                 # 本次运行取回过这条数据吗
            if rec is None or ev["quote"] not in rec.text:
                cause["confidence"] = "unsupported"      # 降级并标注，不放行
    return report

log = {"log:42": NS(text="ERROR pool exhausted at 12:03")}
ok = {"causes": [{"confidence": "high", "evidence": [{"ref": "log:42", "quote": "pool exhausted"}]}]}
bad = {"causes": [{"confidence": "high", "evidence": [{"ref": "log:99", "quote": "x"}]}]}
assert verify(ok, log)["causes"][0]["confidence"] == "high"
assert verify(bad, log)["causes"][0]["confidence"] == "unsupported"
```
已运行：引用存在且引文出现则保持，引用不存在被降级。
- 结论所有证据都核对不过：改写成"未找到足够证据"，而不是展示。
- 数字类断言（"错误率从 0.2% 升到 8%"）要求重新跑一次指标查询，由代码比较，而不是信模型转述。

**温度 0 为什么不算。** 它只让同一输入的输出更稳定，稳定地编同一个错误一样会发生。

**一键可查。** 事故场景里，工程师会在 3 分钟内决定是否回滚，没人会去重新手工搜日志。所以每条结论旁边是一个深链接，点开直接落在同一个查询、同一个时间窗上，能立刻看出"这条证据支不支持这个说法"。信任来自可核对，而不是措辞自信。

**故障与处理。**
- **证据存在但不支持结论：** 加第二次独立调用，只给结论和那条证据，问"这条证据是否支持该结论"，不支持的降级。
- **上下文压缩丢证据：** 账本里证据是引用 ID，不随压缩消失，核对时按 ID 取回原数据。
- **工具超时导致没证据：** 报告明确写"某数据源未能查询"，不当作"没问题"。

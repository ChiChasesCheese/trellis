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
**结论。** 模型预测的是"最像样的下一段文字"而不是查证事实，事实缺了就补一个听起来合理的；有效防御是让每条结论落在工具取回的证据上，由程序核对引用，并允许说"没找到"。温度 0 不算防御：它只让同一输入输出更稳定，稳定地编同一个错一样会发生。

- **为什么编。** 日志里没有直接证据时，"连接池耗尽"这类常见根因的先验很高，被说成事实；上下文压缩后早先证据丢了，结论却还在。

| 防线 | 做法 | 管不了 |
|---|---|---|
| 证据来自工具 | 结论只能引用本次运行里工具真实返回过的内容 | 工具数据本身有误 |
| 引用到具体行或 ID | 日志行 ID、部署 ID、文件加行号，不收"日志显示" | 行存在但不支持结论 |
| 程序核对 | 代码查引用是否存在、引文是否真在那条数据里 | 语义曲解 |
| 允许"未找到" | 报告有"未找到证据"一栏，且得分高于编一个结论 | 模型对错结论很有把握 |

- **核对器（发布前必过）。**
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
已运行：引用存在且引文出现则保持，引用不存在被降级。所有证据都核对不过：改写成"未找到足够证据"。数字类断言（"错误率从 0.2% 升到 8%"）重新跑一次指标查询由代码比较，不信模型转述。
- **一键可查。** 工程师 3 分钟内决定是否回滚，不会手工重搜日志；每条结论旁一个深链接，落在同一查询同一时间窗，信任来自可核对而不是措辞自信。
- **故障。** 证据存在但不支持结论：第二次独立调用只给结论和证据问"是否支持"，不支持就降级。压缩丢证据：账本里是引用 ID，核对时按 ID 取回原数据。工具超时：写"某数据源未能查询"，不当作"没问题"。

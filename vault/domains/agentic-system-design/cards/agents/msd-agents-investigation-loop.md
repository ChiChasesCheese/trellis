---
id: msd-agents-investigation-loop
node: agents.investigation
type: qa
step: 3
---
## Q
**深挖 · 排查循环：持久工作流、只读工具、假设与证据、先聚类再取样**｜事故排查 agent

面试官：「agent 要翻几十万行日志，上下文装不下，它也容易打转或者过早下结论。怎么设计这个循环？」

## A
**结论。** 模型装不下几十万行日志、又容易打转或过早下结论，所以：每次排查是一个持久工作流，工具调用是可重试的步骤；agent 的记忆不是聊天记录而是结构化账本（假设、证据、已排除项）；日志先按指纹聚类，只把"前 N 类加计数"给模型；循环有步数、token、时间三重预算和无进展检测。

```mermaid
flowchart TB
  A["告警 加 时间窗"] --> P["提出假设 写入账本"]
  P --> T["选工具 取证据"]
  T --> E["证据写入账本 判断假设"]
  E --> C{"收敛"}
  C -->|"已有结论 且排除一个替代"| OUT["结论 报告"]
  C -->|"预算耗尽 或无进展"| INC["不确定 报告已查内容"]
  C -->|"继续"| P
```

- **工具（全只读、限该团队）。** `query_logs(filter, window)`、`query_metrics(expr, window)`、`list_deployments(window)`、`diff_config(a, b)`、`read_file(repo, path, ref)`。凭据运行开始时签发：只读、只覆盖这个团队、15 分钟；服务端再校验，**不靠提示词**约束。
- **复现（异步步骤）。** 沙箱（无密钥、默认无网络）检出出错部署的提交，用脱敏的请求样本触发嫌疑路径，看是否复现同一错误指纹。沙箱快照启动约 1 秒，但装依赖和构建要几十秒，超出单步 8 秒预算，所以只在已有明确假设且代码路径独立时用。结果记成带引用的证据（沙箱运行 ID、命令、输出摘要）；未复现记"未复现"，不算排除。
- **持久执行。** 工具超时、限流自动重试；崩溃后重放日志，已完成的调用不再执行，不重复花 token；等待不占算力；每步结果先压成摘要再写账本。
- **指纹聚类。**
```python
import hashlib, re
from collections import Counter, namedtuple

Line = namedtuple("Line", "msg ts")

def fingerprint(msg: str) -> str:
    t = re.sub(r"0x[0-9a-f]+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\d+",
               "<N>", msg.lower())
    return hashlib.sha1(t.encode()).hexdigest()[:10]

def top_groups(lines, baseline=frozenset(), k=8):
    counts, sample, first = Counter(), {}, {}
    for l in lines:
        fp = fingerprint(l.msg)
        counts[fp] += 1
        sample.setdefault(fp, l.msg)
        first[fp] = min(first.get(fp, l.ts), l.ts)
    # fingerprints the baseline has not seen come first, then the most frequent
    order = sorted(counts, key=lambda fp: (fp in baseline, -counts[fp]))[:k]
    return [(fp, counts[fp], first[fp], sample[fp]) for fp in order]
```
已跑过：1,000 行"timeout after N ms on user N"归成一类（计数 1000），一行"pool exhausted"单独成类。先返回前 8 类（次数、首次时间、一条样本，约 600 token）而不是 10 万行原文，再对某一类取 3–5 条样本和上下文；错误突增窗内新出现、窗外基线没有的指纹排最前，最像根因。
- **账本。** `{id, claim, status: open|supported|ruled_out, evidence: [ref...]}`；每步只放账本和最近一步结果进上下文（上限约 1.5 万 token），崩溃恢复和续聊直接读账本。
- **停止。** 结论：至少一个假设被两类独立信号支持（如部署时间点加错误指纹首次出现）并排除一个替代假设，可信度高；预算耗尽时只有一类信号则输出"可能原因"（中），写明缺哪类证据；全无证据才"不确定"。预算：25 步、40 万输入 token、8 分钟，任一用完即停。无进展：连续两步无新证据或重复同工具同参数，停并列出已查未查，不硬编。日志已过保留期就直说"数据不存在"。
- **故障。** 过早收敛：结论必须排除一个替代假设；工具输出太大：服务端截断并告知"已截断"。

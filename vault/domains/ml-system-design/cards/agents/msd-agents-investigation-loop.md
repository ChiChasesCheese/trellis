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
**一句话。** 每次排查是一个持久工作流，每个工具调用是一个可重试的步骤；agent 的"记忆"不是聊天记录而是一份结构化账本（假设、证据、已排除项）；日志先按指纹聚类，只把"前 N 类加计数"交给模型，再对某一类取少量样本；循环有步数、token、时间三重预算和"无进展"检测。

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

**工具（全部只读、限定在该团队）。** `query_logs(filter, window)`、`query_metrics(expr, window)`、`list_deployments(window)`、`diff_config(a, b)`、`read_file(repo, path, ref)`。凭据在运行开始时签发：只读、只覆盖这个团队、15 分钟有效；工具调用在服务端再校验一次，**不靠提示词**约束。需要复现时开一个沙箱（无密钥、默认无网络）：把"出错部署对应的提交"检出到沙箱，用日志里取出并脱敏的请求样本去触发怀疑的路径，看是否复现同一个错误指纹。限制：沙箱从快照启动约 1 秒，但装依赖和构建可能要几十秒，超出单步 8 秒预算，所以复现作为一个异步步骤放进工作流，只在已有明确假设且代码路径独立时才用；复现结果和日志证据一样记成一条带引用的证据（沙箱运行 ID、命令、输出摘要），不能复现也记录为"未复现"，不算排除。

**持久执行。** 步骤失败重试（工具超时、限流）；进程崩溃后用事件日志重放，已完成的工具调用不再执行，所以不会重复花 token；工作流等待时不占算力。每步结果在写入账本前先压缩成摘要。

**先聚类再取样（指纹优先）。**
```python
import hashlib, re
from collections import Counter, namedtuple

Line = namedtuple("Line", "msg ts")

def fingerprint(msg: str) -> str:
    t = re.sub(r"0x[0-9a-f]+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\d+",
               "<N>", msg.lower())
    return hashlib.sha1(t.encode()).hexdigest()[:10]

def top_groups(lines, k=8):
    counts, sample, first = Counter(), {}, {}
    for l in lines:
        fp = fingerprint(l.msg)
        counts[fp] += 1
        sample.setdefault(fp, l.msg)
        first[fp] = min(first.get(fp, l.ts), l.ts)
    return [(fp, n, first[fp], sample[fp]) for fp, n in counts.most_common(k)]
```
这段已跑过：1,000 行"timeout after N ms on user N"归成一类（计数 1000），一行"pool exhausted"单独成类。
- 先返回"前 8 类指纹、各自次数、首尾出现时间、一条样本"，约 600 token，而不是 10 万行原文。
- 再对**某一类**取 3–5 条样本和周围上下文。把"错误突增时窗内新出现的指纹"（窗外基线里没有的）排在最前，它最像根因。

**账本（hypothesis ledger）。** `{id, claim, status: open|supported|ruled_out, evidence: [ref...]}`，每步只把账本和最近一步的结果放进上下文，旧的原始输出丢掉。好处：上下文有上限（约 1.5 万 token）；崩溃恢复和续聊直接读账本。

**停止条件。**
- **得出结论：** 至少一个假设被两类独立信号支持（比如部署时间点 + 错误指纹首次出现），并排除了一个替代假设，可信度记为高。预算耗尽时若只有一类信号支持某个假设，可以输出"可能原因"，可信度记为中，并写明缺哪类证据；没有任何证据支持才是"不确定"。
- **预算：** 最多 25 步、40 万输入 token、8 分钟，任一用完就停。
- **无进展：** 连续两步没有新增证据，或重复同一个工具同一组参数，就停并输出"不确定"，列出已查和未查的内容，而不是硬编一个结论。
- **自愈或无数据：** 日志已过保留期时直说"数据不存在"，不猜。

**故障与处理。** 过早收敛：要求结论必须排除一个替代假设；打转：重复检测；工具输出太大：服务端截断到固定大小并告知"已截断"。

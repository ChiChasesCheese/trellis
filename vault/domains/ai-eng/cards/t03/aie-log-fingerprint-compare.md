---
id: aie-log-fingerprint-compare
node: t03.retrieval-logs-metrics
type: qa
step: 2
tags: [实践]
---
## Q
**日志太多读不完 · 指纹归并，再和基线窗口比较**｜实践 · 必会

时间窗里有 5 万条错误日志。agent 全读不了。怎么压缩成几十行？怎么分出"新出现的问题"和"一直都有的噪声"？

## A
**指纹（fingerprint）：** 把消息里会变的部分（数字、ID、时间戳）替换成占位符，剩下的就是"模板"；模板相同的归成一组。

```python
import re

_RULES = [
    (re.compile(r"\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b"), "<uuid>"),
    (re.compile(r"\b[0-9a-f]{16,}\b"), "<hex>"),
    (re.compile(r"\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,15}\b"), "<sha>"),   # 7-15 位短哈希，要求同时含数字和字母
    (re.compile(r"\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(\.\d+)?Z?"), "<ts>"),
    (re.compile(r"(?<![A-Za-z_])\d+(?:\.\d+)?"), "<n>"),
]

def fingerprint(message: str) -> str:
    for pat, repl in _RULES:
        message = pat.sub(repl, message)
    return message
```

`req aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee failed at 2026-12-01T10:00:03Z in 120ms` 变成 `req <uuid> failed at <ts> in <n>ms`。顺序有讲究：先替换最长的（UUID、时间戳），再替换裸数字，否则数字规则会先把它们拆碎。

```mermaid
flowchart TD
  A["5 万条原始日志"] --> B["规范化为模板"]
  B --> C["按模板分组计数"]
  C --> D["和基线窗口比较"]
  D --> E["NEW 和 UP 排前面"]
  E --> F["agent 只读几条示例"]
```

**每组只给 agent 看：** 计数、第一次和最后一次出现的时间、**一条**原文示例。5 万条变成几十个模板；agent 据此挑几个去看原文。

**和基线窗口比较：** 异常 vs 噪声，要对照：
- **同一时间的前一天**（排除每天固定时间的任务）；
- **发布前 vs 发布后**（问题是不是随部署出现）。

```python
def compare(now: dict, before: dict) -> list:
    report = []
    for fp, g in now.items():
        old = before.get(fp, {"count": 0})["count"]
        if old == 0:
            report.append(("NEW", fp, g["count"]))            # 基线里没有
        elif g["count"] >= 3 * old:
            report.append(("UP", fp, f'{old}->{g["count"]}'))  # 数量至少涨到 3 倍
    return report
```

基线里 2 条的 `timeout after <n>ms for user <n>`，现在 7 条，标 `UP 2->7`；基线里没有的 `TypeError`，标 `NEW`。**阈值（3 倍）是要按业务调的**，流量本身变了要先按请求总数归一化再比较。

**注意：** 这组规则故意不动纯字母的词（`deadbeef` 一类会被当成单词保留），否则会把 `added`、`facade` 这样的普通词替换掉；所以仍可能漏掉全字母的短 ID。模板里仍有太多变化（用户输入嵌在消息里）时，指纹会碎成很多组；这时加规则，或退一步按错误类型加调用栈顶部归并。`NEW` 不等于根因，只是"值得先看"。

<details class="pt" markdown="1"><summary>出处</summary>

日志指纹归并与基线对比为通用的日志分析做法；代码已在本地运行验证；"发布前后对比"用到的 `vercel logs --deployment` 过滤见 vercel.com/docs/cli/logs.md（2026-12-15 读）

</details>

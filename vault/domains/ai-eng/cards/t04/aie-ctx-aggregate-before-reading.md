---
id: aie-ctx-aggregate-before-reading
node: t04.context-engineering
type: qa
step: 3
tags: [实践]
---
## Q
**Context engineering · 工具先聚合，再给模型读**｜实践 · 必会

日志查询工具一次能返回几万行。agent 想知道"部署后为什么报错变多"，直接把前 500 行塞进窗口，读到的全是同一条错误的重复。怎么让工具返回的内容既短又能定位问题？

## A
**问题：** 日志是"同一个事件重复很多次"。逐行塞给模型，窗口被重复占满，真正少见但关键的那条反而没被取到。模型读不了 4 万行，但读 5 个分组的摘要很轻松。

**做法：先在工具里聚合，再返回摘要。** 摘要里的每个分组带五样东西：

- **fingerprint（错误指纹）：** 把消息里会变的部分（数字、id、十六进制）替换成占位符，剩下的文字当 key。`timeout after 5000 ms calling db-17` 和 `... db-42` 得到同一个指纹，才能算成"同一个 bug"；
- **count：** 出现次数，决定先看哪个；
- **first / last seen：** 首次和最近出现时间，对照部署时间就能判断"是不是这次发布引入的"；
- **一条原文示例：** 指纹是抽象的，模型要看到一条真实消息才能定位到代码；
- **总数和被省略的组数：** 让模型知道摘要没有覆盖多少，该不该再下钻。

```python
import re
from collections import defaultdict

_VAR = re.compile(
    r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"   # UUID 必须排在最前面
    r"|0x[0-9a-f]+|\b[0-9a-f]{8,}\b|\d+"
)

def fingerprint(msg: str) -> str:
    return _VAR.sub("<n>", msg)[:200]

def summarize(rows: list[dict], top: int = 5) -> dict:
    groups = defaultdict(lambda: {"count": 0, "first": None, "last": None, "example": None})
    for r in rows:  # r = {"ts": ISO 字符串, "level": "error", "msg": "..."}
        g = groups[fingerprint(r["msg"])]
        g["count"] += 1
        g["first"] = min(g["first"] or r["ts"], r["ts"])
        g["last"] = max(g["last"] or r["ts"], r["ts"])
        g["example"] = g["example"] or r["msg"]
    ranked = sorted(groups.items(), key=lambda kv: -kv[1]["count"])
    return {"total_rows": len(rows), "distinct_errors": len(groups),
            "top": [{"fingerprint": k, **v} for k, v in ranked[:top]],
            "omitted_groups": max(0, len(groups) - top)}
```

用三行日志验证聚合：两条 `timeout ... db-17/db-42` 合成一组，`count == 2`，`first` 是较早那条的时间戳；另一条 `KeyError` 自成一组。UUID 也要合并：两条只有 UUID 不同的 `user <uuid> failed` 得到同一个指纹 `user <n> failed`（没有 UUID 这一条时，字母和数字混合的 4 位段会被拆成不同的 key，一个 bug 裂成上千组）。

```mermaid
flowchart TD
  A["4 万行日志"] --> B["按指纹分组"]
  B --> C["按次数排序取前 N"]
  C --> D["每组：次数、首末时间、一条示例"]
  D --> E["几百 token 的摘要给模型"]
```

**代价与陷阱：**
- 指纹规则太粗会把不同 bug 并成一组，太细则同一个 bug 裂成上千组；上线前用真实日志看分组数；
- 排序只按次数会漏掉"只出现 3 次但刚在部署后出现"的新错误，所以摘要里保留 `first`，并可加一个"部署后首次出现"的筛选；
- 聚合发生在工具里，不是让模型自己数：模型数几千行会数错。

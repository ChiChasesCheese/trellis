---
id: aie-ctx-filter-count-sample
node: t04.context-engineering
type: qa
step: 2
tags: [实践]
---
## Q
**Context engineering · 日志工具的第一步是过滤和计数，不是读**｜实践 · 必会

模型调用日志查询工具时只说"查一下最近的错误"。工具应该返回什么，才不会一上来就给出几万行？

## A
**工具的参数是过滤条件，返回值是"计数加一小段样本"。**

- **过滤参数：** 时间范围、级别、route、部署 id、状态码、文本关键字。这些由工具在服务端执行，模型不需要先把数据读进来再自己筛；
- **先给计数：** `matched`（命中多少条）和 `count_by_level`（按级别分布）。模型看到"命中 3 万条、其中 error 2.9 万"，才知道该继续缩小范围，还是转去做聚合；
- **样本取最近的 N 条，不取最早的：** 排查从"现在在出什么错"开始；样本条数固定（如 5），避免命中多时也返回多；
- **没有过滤参数的"返回全部"这种模式不提供。**

```python
from collections import defaultdict

def query_logs(rows, *, since=None, level=None, route=None, text=None, sample=5):
    hit = [r for r in rows
           if (since is None or r["ts"] >= since) and (level is None or r["level"] == level)
           and (route is None or r.get("route") == route) and (text is None or text in r["msg"])]
    by_level = defaultdict(int)
    for r in hit:
        by_level[r["level"]] += 1
    latest = sorted(hit, key=lambda r: r["ts"], reverse=True)[:sample]
    return {"matched": len(hit), "count_by_level": dict(by_level), "sample": latest}
```

验证：6 条日志里 3 条 error，`query_logs(rows, level="error", sample=2)` 返回 `matched == 3`、`count_by_level == {"error": 3}`，样本是时间最近的 2 条。

```mermaid
flowchart TD
  A["过滤参数"] --> B["服务端筛选"]
  B --> C["matched + 分级计数"]
  B --> D["最近 N 条样本"]
  C --> E["模型决定：缩小或聚合"]
```

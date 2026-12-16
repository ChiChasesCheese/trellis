---
id: craft-validated-construction-8-parse-model-json-collect-all-problems
node: craft.idioms.validated-construction
type: qa
step: 6
---
## Q
**构造即校验 · 把模型返回的 JSON 一次解析成冻结对象，并一次报全所有问题**｜写法

要求大模型只返回 JSON：`{"title": 字符串, "priority": 1 到 4 的整数, "labels": 字符串列表}`。它有时多加一个字段、`priority` 写成 9 或 `true`、或在 JSON 前加一句话。怎样把回复变成一个合法对象？为什么要一次列出所有问题，而不是遇到第一个就抛？

## A
**要点。** 在边界写一个解析函数：`json.loads` → 逐字段检查 → 构造冻结的 dataclass。不合法就抛一个带**全部问题清单**的异常，每条写明字段和规则。业务逻辑只接收 `Ticket`，不接收裸 `dict`。

```mermaid
flowchart TD
  A["模型文本"] --> B["json.loads"]
  B -->|"失败"| X["Invalid：不是 JSON"]
  B --> C["逐字段检查"]
  C --> D{"有问题？"}
  D -->|"有"| E["Invalid：全部问题"]
  D -->|"没有"| F["冻结的 Ticket"]
```

```python
import json
from dataclasses import dataclass, fields

class Invalid(ValueError):
    def __init__(self, problems): super().__init__("; ".join(problems)); self.problems = problems

@dataclass(frozen=True)
class Ticket:
    title: str
    priority: int
    labels: tuple[str, ...] = ()

def no_dups(pairs):                                                      # 重复的键：json 默认静默取最后一个
    if len({k for k, _ in pairs}) != len(pairs): raise ValueError("duplicate key")
    return dict(pairs)

def parse_ticket(text: str) -> Ticket:
    try: data = json.loads(text, object_pairs_hook=no_dups)
    except ValueError as e: raise Invalid([f"not valid JSON: {e}"])             # JSONDecodeError 是 ValueError 的子类
    if not isinstance(data, dict): raise Invalid(["top level must be an object"])
    known = {f.name for f in fields(Ticket)}
    bad = [f"unknown field {k!r}" for k in data if k not in known]      # 多余字段：拒绝
    if not isinstance(data.get("title"), str) or not data["title"].strip(): bad.append("title: non-empty string required")
    p = data.get("priority")
    if not isinstance(p, int) or isinstance(p, bool) or not 1 <= p <= 4:  # bool 是 int 的子类
        bad.append(f"priority: integer 1..4 required, got {p!r}")
    labels = data.get("labels", [])
    if not isinstance(labels, list) or not all(isinstance(x, str) for x in labels): bad.append("labels: list of strings required")
    if bad: raise Invalid(bad)                                           # 一次报全
    return Ticket(data["title"].strip(), p, tuple(labels))
```

实测：`{"title":"x","priority":9,"extra":1}` 抛出的清单同时有两条：`unknown field 'extra'; priority: integer 1..4 required, got 9`；`{"title":"a","priority":true}` 被拒绝，错误是 `priority: integer 1..4 required, got True`。

- **为什么一次报全**：错误清单之后要发给模型让它改。每轮只报一条，模型改一个字段就要多花一次调用；报全则一轮改完。
- **`bool` 是 `int` 的子类**：`isinstance(True, int)` 为真，不显式排除，`true` 会被当成优先级 1。
- **多余字段和重复的键都拒绝**：模型改了字段名，静默忽略会让你永远看不到；`{"title":"a","title":"b"}` 默认会悄悄变成 `b`。
- **值回显要截断**：`got {p!r}` 把模型给的值放进错误信息，值很长时先截断。

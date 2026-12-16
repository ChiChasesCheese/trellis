---
id: craft-validated-construction-6-retry-with-validation-feedback
node: craft.idioms.validated-construction
type: qa
step: 7
---
## Q
**构造即校验 · 模型输出不合法时，把校验错误当反馈发回去重试**｜写法

解析函数 `parse(text)` 在不合法时抛 `Invalid(problems)`，`problems` 是"字段：规则"的字符串列表。模型回复失败时，怎样让它自己改正，而且不会无限重试？怎么测？

## A
**要点。** 重试循环把模型的错误回复和问题清单作为新消息追加到对话里再调一次，最多重试固定次数；放弃时把最后一次的问题带出去。

```mermaid
flowchart TD
  A["model 返回文本"] --> B["parse"]
  B -->|"合法"| C["返回对象"]
  B -->|"Invalid"| D["追加回复与问题"]
  D --> E{"到重试上限？"}
  E -->|"否"| A
  E -->|"是"| F["抛 Invalid"]
```

```python
class Invalid(ValueError):
    def __init__(self, problems): super().__init__("; ".join(problems)); self.problems = problems

def structured_call(model, messages, parse, max_repairs=2):
    msgs, last = list(messages), []
    for attempt in range(max_repairs + 1):                          # 总调用次数有上限
        reply = model(msgs)
        try: return parse(reply), attempt
        except Invalid as e:
            last = e.problems
            msgs += [{"role": "assistant", "content": reply},       # 让模型看到自己错在哪
                     {"role": "user", "content": "Rejected: " + "; ".join(e.problems) + ". Reply with corrected JSON only."}]
    raise Invalid(last + [f"gave up after {max_repairs + 1} attempts"])
```

用按剧本回复的假模型测试，`parse` 换成一个只检查 `priority` 的小函数：

```python
import json

def parse(text):
    try: d = json.loads(text)
    except json.JSONDecodeError as e: raise Invalid([f"not valid JSON: {e.msg}"])
    if d.get("priority") not in (1, 2, 3, 4): raise Invalid([f"priority: 1..4 required, got {d.get('priority')!r}"])
    return d

class Scripted:
    def __init__(self, *replies): self.replies, self.seen = list(replies), []
    def __call__(self, msgs): self.seen.append(msgs[-1]["content"]); return self.replies.pop(0)

m = Scripted('{"priority": 9}', '{"priority": 2}')
print(structured_call(m, [{"role": "user", "content": "q"}], parse), m.seen[1])
m = Scripted("nope", "nope", "nope")
try: structured_call(m, [{"role": "user", "content": "q"}], parse)
except Invalid as e: print(e, len(m.seen))
```

实际输出：

```
({'priority': 2}, 1) Rejected: priority: 1..4 required, got 9. Reply with corrected JSON only.
not valid JSON: Expecting value; gave up after 3 attempts 3
```

- **把模型自己的错误回复放回对话**：模型看到"我说了这个、被拒绝的原因是那个"，比重新问同一个问题更容易改对；代价是对话每次重试变长。
- **重试有上限**：`max_repairs + 1` 次总调用，最坏 3 次调用的费用和延迟；放弃时带上最后一次的问题，排查时才知道卡在哪个字段。
- **测试**：一种失败一个用例；断言总调用次数不超过上限；断言第二次调用时最后一条消息就是问题清单。
- **能用提供方的结构化输出（受约束的解码）时先用**，但解析加重试要留着：格式合法不等于业务规则合法，输出也可能被截断。

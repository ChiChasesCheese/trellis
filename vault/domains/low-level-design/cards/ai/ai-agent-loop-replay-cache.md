---
id: ai-agent-loop-replay-cache
node: ai.agent-loop
type: qa
step: 4
---
## Q
模型在同一个回复里两次给出调用 ID `c1`，或者下一轮又发了一次 `c1`。要执行几次？如果 `c1` 第二次带的是不同的参数呢？

## A
**同 ID 同名同参：只执行一次，之后重放缓存；同 ID 不同内容：整个回复拒绝**

- **按调用 ID 缓存结果**：同一个 ID 再出现，不执行工具、不占工具预算，每次出现各回一条结果，内容与第一次相同；
- **参数相等的判据**：把参数序列化成固定文本再比，键排序、紧凑分隔符，数组顺序保留；`1` 和 `1.0` 写法不同，就当不同；
- **ID 复用但名字或参数变了**：说明模型或上游出了问题，抛 `ValueError`，不能悄悄当成同一个调用，也不能悄悄执行新的；
- **先预检整个回复，再启动任何工具**：冲突发现在执行之前，不会出现一半已经执行、一半被拒绝；
- **每次重放给独立副本**：把缓存里的对象直接放进两条消息，改一条另一条跟着变；用深拷贝；
- **工具尝试数就是缓存条目数**：每个不同的 ID 一次，出错的也算。

```python
import copy, json

cache, runs = {}, []
def canonical(args): return json.dumps(args, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

def handle(batch, tool):
    sig = {}
    for c in batch:                                        # 预检整个回复
        key = (c["name"], canonical(c["arguments"]))
        old = cache[c["id"]][0] if c["id"] in cache else sig.get(c["id"])
        if old is not None and old != key: raise ValueError(f"id {c['id']} reused")
        sig[c["id"]] = key
    out = []
    for c in batch:
        if c["id"] not in cache:
            runs.append(c["id"]); cache[c["id"]] = ((c["name"], canonical(c["arguments"])), tool(**c["arguments"]))
        out.append(copy.deepcopy(cache[c["id"]][1]))       # 每次出现一份副本
    return out

mk = lambda i, a: {"id": i, "name": "t", "arguments": a}
print(handle([mk("c1", {"x": 1, "y": 2}), mk("c1", {"y": 2, "x": 1})], lambda x, y: [x + y]), runs)   # [[3], [3]] ['c1']
print(handle([mk("c1", {"x": 1, "y": 2})], lambda x, y: [x + y]), runs)                              # [[3]] ['c1']：重放
try: handle([mk("c1", {"x": 9, "y": 2}), mk("c2", {"x": 1, "y": 1})], lambda x, y: [x + y])
except ValueError as e: print(e, runs)                                                                 # id c1 reused ['c1']：c2 也没执行
```

**知识点：**工具调用循环（Tool-Calling Agent Loop）

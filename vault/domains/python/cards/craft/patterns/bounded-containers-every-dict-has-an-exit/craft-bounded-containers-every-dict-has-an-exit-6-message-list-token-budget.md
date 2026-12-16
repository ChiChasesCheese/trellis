---
id: craft-bounded-containers-every-dict-has-an-exit-6-message-list-token-budget
node: craft.patterns.bounded-containers-every-dict-has-an-exit
type: qa
step: 6
---
## Q
**每个只增不减的容器都要有出口 · 把消息列表压进 token 预算**｜模式

智能体循环每一轮都往 `messages` 里追加：助手消息、工具调用、工具结果（有的上千字）。列表只增不减，迟早超过模型的上下文窗口，请求被拒绝。怎样算预算、先丢什么、留什么，才能让每次发出去的列表都不超限，而且调用和结果不会被拆开？

## A
**要点。** 预算 = 窗口 − 输出预留 − 工具定义。先钉住（pin）开头的系统提示和任务目标，永不丢；再分两阶段腾空间：**第一阶段**从最旧的开始把工具结果内容换成占位符（消息还在，配对不变）；**第二阶段**还超就整组丢最旧的，最近几轮始终完整。"组"= 一条带工具调用的助手消息加紧跟的所有工具结果，整组留或整组丢。

```mermaid
flowchart TD
  A["算预算"] --> B["钉住系统与目标"]
  B --> C{"超预算？"}
  C -->|"否"| Z["原样发送"]
  C -->|"是"| D["旧工具结果换占位"]
  D --> E{"仍超？"}
  E -->|"是"| F["整组丢最旧的"]
  E -->|"否"| Z
  F --> Z
```

```python
import json

def tokens(text): return len(text.encode("utf-8"))      # 字节数：字节级 BPE 下是文本 token 数的上界
def body(c): return c if isinstance(c, str) else "" if c is None else json.dumps(c)   # str / None / 块列表
def cost(m): return tokens(body(m["content"])) + 4 + sum(tokens(str(c)) for c in m.get("tool_calls", []))

def groups(msgs):                                        # 助手消息 + 紧跟的工具结果 = 一组
    out = []
    for m in msgs:
        if m["role"] == "tool" and out: out[-1].append(m)
        else: out.append([m])
    return out

def fit(msgs, window, *, reserve_output, tools_cost=0, pin=2, keep_last=2):
    budget = window - reserve_output - tools_cost
    msgs = [dict(m) for m in msgs]                       # 不改调用方的列表
    head, gs = msgs[:pin], groups(msgs[pin:])
    total = lambda: sum(cost(m) for m in head) + sum(cost(m) for g in gs for m in g)
    if sum(cost(m) for m in head) > budget: raise ValueError("pinned messages alone exceed the budget")
    for g in gs[:max(0, len(gs) - keep_last)]:           # 阶段 1：占位符，配对不变
        for m in g:
            if total() <= budget: break
            if m["role"] == "tool": m["content"] = "[omitted]"
    while total() > budget and gs: gs.pop(0)             # 阶段 2：整组丢最旧的
    return head + [m for g in gs for m in g]
```

压缩后旧的工具结果变成 `[omitted]`，最新两组原样保留，消息条数不变、估算值明显下降。

**为什么这样设计。**

- **怎么数 token**：优先用提供方的计数：OpenAI 用 `tiktoken`，Claude 有 `POST /v1/messages/count_tokens`（含工具定义；是估算，换模型要重算）。拿不到时，字节级 BPE 下 UTF-8 字节数是 token 数的上界，再给消息格式、工具定义留余量；英文约高估 3–4 倍，中文约 1.5–3 倍，所以会早压缩。这只界住文本，不界住整个请求。
- **预留输出和工具定义**：窗口是输入加输出共用，工具定义每次都要发；只算消息会"输入装得下，输出没地方"。
- **最旧的工具结果先丢**：大段搜索结果、文件内容被读过后价值最低；系统提示和任务目标丢了模型就忘了要做什么，所以钉住。
- **成对不可拆**：Claude 的工具结果必须紧跟对应的 `tool_use`，缺一个请求就被拒。占位符只换内容，整组丢时调用和结果一起走。
- **每次发请求前都过 `fit`**，不是出错才调。

**易错。** 占位符要写明被省略（`[omitted]`），不能留空串，否则模型以为工具什么也没返回；`pin=2` 假设开头是系统消息和第一条用户消息；最近一组本身超预算时这个实现会把它也丢掉，调用方要决定报错还是截断。

<details class="pt" markdown="1"><summary>出处</summary>

Anthropic 文档 Token counting 与 Count tokens in a Message（`POST /v1/messages/count_tokens`，包含 tools）：https://platform.claude.com/docs/en/build-with-claude/token-counting ；tiktoken：https://github.com/openai/tiktoken（2026-12-15 读）。示例在 Python 3.14 上运行验证。

</details>

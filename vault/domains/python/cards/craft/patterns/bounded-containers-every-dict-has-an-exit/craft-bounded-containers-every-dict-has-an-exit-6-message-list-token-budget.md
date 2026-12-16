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
**要点。** 预算 = 窗口 − 给输出预留的 − 工具定义占的。先钉住（pin）开头的系统提示和任务目标，永不丢；然后分两个阶段腾空间：**第一阶段**从最旧的开始把工具结果的内容换成占位符（消息还在，配对不变）；**第二阶段**还超的话整组丢掉最旧的，最近几轮始终完整。"组"是一条带工具调用的助手消息加上紧跟的所有工具结果：整组留或整组丢。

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

- **怎么数 token**：能用提供方的计数就用：OpenAI 的模型用 `tiktoken`，Claude 有 `POST /v1/messages/count_tokens`，连工具定义一起算（它是估算，换模型要重算，新模型的分词可能更碎）。拿不到时：对字节级 BPE 分词器，文本的 UTF-8 字节数是它 token 数的上界；再给消息格式、工具定义留余量。英文约高估 3–4 倍，中文约 1.5–3 倍，所以会早压缩。这只界住文本，不界住整个请求。
- **预留输出和工具定义**：窗口是输入加输出共用的，工具定义（名字、描述、参数模式）每次请求都要发，都占预算。只算消息，会在刚好临界时出现"输入装得下，输出没地方"。
- **最旧的工具结果最先丢**：大段的搜索结果、文件内容在被模型读过之后价值最低；系统提示和任务目标丢了模型就忘了自己要做什么，所以钉住。
- **成对不可拆**：Claude 的工具结果必须紧跟在对应的 `tool_use` 之后，缺一个请求就被拒绝。占位符的做法保留结果消息，只换内容，配对天然不变；整组丢弃时调用和结果一起走。
- **每个只增不减的容器都要有出口**：这里的"容器"是对话；出口是这个 `fit`，必须在**每次**发请求之前调用，不是出了错才调用。

**易错。** 占位符要写明是被省略的（`[omitted]`），不能留空字符串，否则模型会以为工具什么也没返回；`pin=2` 假设开头恰好是系统消息和第一条用户消息，结构不同要改；最近一组本身就超预算时，这个实现会把它也丢掉，调用方要决定是报错还是截断它。

<details class="pt" markdown="1"><summary>出处</summary>

Anthropic 文档 Token counting 与 Count tokens in a Message（`POST /v1/messages/count_tokens`，包含 tools）：https://platform.claude.com/docs/en/build-with-claude/token-counting ；tiktoken：https://github.com/openai/tiktoken（2026-12-15 读）。示例在 Python 3.14 上运行验证。

</details>

---
id: aie-injection-influence-log
node: t06.direct-indirect-prompt-injection
type: qa
step: 3
tags: [实践]
---
## Q
**注入事故怎么追溯 · 记录哪些内容进过 context**｜实践 · 必会

一个会读 PR diff 和日志的 agent 在一条评论里贴出了不该贴的内容。事后你怎么知道是哪段文字让它这么做的？为什么"让模型说明它参考了什么"不够？

## A
**模型自述不可信：** 被注入后模型的解释也是文字，可能被同一段注入影响，也可能是事后编的理由。追溯要靠**程序记录的输入**，不靠模型的说法。

**每一步记三样东西：**
1. **进入 context 的每个片段：** 稳定 id（内容哈希）、种类（system、diff、日志、工具结果）、来源（哪个 PR、哪个文件、哪个请求）、是否可信（system prompt 和你自己的代码可信；PR 正文、diff、日志、网页、依赖文档不可信）；
2. **该步的动作：** 工具名与参数、发出的评论或输出；
3. **tainted 标记：** 这一步的 context 里是否有不可信片段。

```python
import hashlib

def item(kind, source, text, trusted):
    h = hashlib.sha256(text.encode()).hexdigest()[:12]
    return {"id": h, "kind": kind, "source": source, "trusted": trusted}

def record_step(records, step, context, action):
    records.append({
        "step": step,
        "context": [{k: i[k] for k in ("id", "kind", "source", "trusted")} for i in context],
        "tainted": any(not i["trusted"] for i in context),
        "action": action,
    })
```

**原文另存，日志只存 id：** 片段原文放在访问受限、有保留期的存储，日志里只存 id 与来源，避免日志本身变成泄露面。

**事后怎么用：**
- 从那条评论倒查：看它所在步骤的 context 列表，不可信片段是哪几个，用 id 取原文，在其中搜评论里异常的字符串或指令；
- 找**最早**让 context 变 tainted 的那一步：那是攻击内容进入的入口，修入口（过滤、隔离读取、去掉该来源）；
- 按 tainted 统计动作：被不可信内容影响过的写操作（发评论、改文件）比例，作为上线前的风险度量；
- 同一片段 id 出现在别的会话里，说明同一个恶意文件在影响多个 agent，可批量处置。

**局限：** 这只能说"哪些内容在场"，不能说"哪一句起了作用"。所以它是**追溯和度量工具，不是防线**：防线仍是沙箱、权限和窄输出通道，日志负责出事后能还原。

<details class="pt" markdown="1"><summary>出处</summary>

通用的审计与污点标记做法（taint tracking：给来自不可信来源的数据打标记并跟踪它流向哪里）；注入面依据 Simon Willison《The lethal trifecta for AI agents》与 OWASP LLM01:2025

</details>

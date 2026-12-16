---
id: aie-ui-stream-incremental-parse
node: t12.streaming
type: qa
step: 2
tags: [实践]
---
## Q
**流式解析 · 半个帧、按 id 追加、重试后撤销已显示的内容**｜实践 · 必会

网络把流切成任意长度的块，帧可能被切在中间；同时开着几个文字块；模型调用失败后重试，前面已经显示出去的文字要收回。客户端怎么处理？

## A
**1. 半个帧：先缓冲，凑到空行再解析。** 网络块和 SSE 帧没有对应关系，一个块里可能有半帧，也可能有三帧。

```python
import json

class SSEBuffer:
    def __init__(self):
        self.buf = b""
    def feed(self, chunk: bytes):
        self.buf += chunk
        while b"\n\n" in self.buf:                      # 空行 = 一帧结束
            frame, self.buf = self.buf.split(b"\n\n", 1)
            lines = frame.decode("utf-8").split("\n")
            data = "\n".join(l[5:].lstrip() for l in lines if l.startswith("data:"))
            if data:                                     # 只有注释行的帧（心跳）没有 data
                yield data
```

按**字节**缓冲再解码：一个汉字的 UTF-8 编码可能被切在两个块之间。

**2. 用 id 找文字块，不要假设"最后一个"。** `text-delta` 带 `id`，找到对应的块再追加；同一时间可能有文字块和推理块都开着。

**3. 重试后撤销：`reset-step`。** 某一步的模型调用失败、重试时，这一步已发出的片段要作废。`reset-step` 的语义是**删除自最近一个 `start-step` 以来收到的所有 part**，随后到来的是替换内容；没有步骤边界时删除整条消息的 part。

```python
class Message:
    def __init__(self):
        self.parts, self.by_id, self.step_start = [], {}, 0
    def apply(self, ev: dict):
        t = ev["type"]
        if t == "start-step":
            self.step_start = len(self.parts)
        elif t == "reset-step":
            del self.parts[self.step_start:]
            self.by_id = {k: v for k, v in self.by_id.items() if v in self.parts}
        elif t == "text-start":
            part = {"type": "text", "text": ""}
            self.parts.append(part); self.by_id[ev["id"]] = part
        elif t == "text-delta":
            self.by_id[ev["id"]]["text"] += ev["delta"]
```

把"start-step、text-start、text-delta 'Hel'、心跳、reset-step、text-start、text-delta 'Hello'"这串字节在任意位置切成四块喂进去，得到的结果始终是 `[{"type": "text", "text": "Hello"}]`，和一次喂完相同。**这条性质就是测试：切法不同，结果必须相同。**

<details class="pt" markdown="1"><summary>出处</summary>

AI SDK 文档《Stream Protocols》（ai-sdk.dev/docs/ai-sdk-ui/stream-protocol，2026-12-15 读：start-step、finish-step、reset-step 的语义，文字块按 id 的 start/delta/end）；MDN《Using server-sent events》（空行结束一帧、注释行）；代码已在本地运行验证

</details>

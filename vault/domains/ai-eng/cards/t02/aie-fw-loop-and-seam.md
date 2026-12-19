---
id: aie-fw-loop-and-seam
node: t02.langchain-llamaindex-api
type: qa
step: 3
tags: [面试题]
---
## Q
**手写 agent loop · 以及框架该放在哪一层**｜面试题 · 追问

手写一个 agent 循环有多难？如果要用框架，怎么保证以后能换？

## A
**一句话：** 循环本身二十行左右；难的是循环外面的状态、重试和可观测。框架只该待在边缘，业务代码依赖自己的接口。

```python
from typing import Callable, Protocol

class Model(Protocol):                  # 自己的接口：换供应商只改实现
    def next(self, messages: list[dict]) -> dict: ...

def run(model: Model, tools: dict[str, Callable], task: str, max_steps: int = 10) -> str:
    messages = [{"role": "user", "content": task}]
    for _ in range(max_steps):          # 硬上限，防止无限循环
        reply = model.next(messages)
        messages.append(reply)
        call = reply.get("tool_call")
        if call is None:                # 没有工具调用 = 模型认为做完了
            return reply["content"]
        try:
            result = tools[call["name"]](**call["args"])
        except Exception as e:          # 错误当观察还给模型，不抛出
            result = f"error: {e}"
        messages.append({"role": "tool", "content": str(result)})
    raise RuntimeError("step limit reached")
```

测试用假模型，不用真调用：一个永远调工具的模型必须撞上限，一个调一次工具再回答的模型必须返回结果。

**循环外面才是难的：**
- **状态：** `messages` 在内存里，进程一崩就丢；要持久就要 checkpoint，而且已执行的外部操作恢复后不能再做一遍。
- **重试：** 模型调用超时、限流各要什么策略；工具失败是重试还是告诉模型。
- **可观测：** 每一步的 prompt、工具参数、耗时和成本要能事后查。

```mermaid
flowchart TD
  A[业务代码] --> B[Model 接口]
  A --> C[Tools 接口]
  A --> D[State store 接口]
  B --> E[供应商 SDK]
  C --> F[框架或自写]
  D --> G[数据库]
```

**Staff 层：**
- **换一次要动几处：** 模型客户端、工具函数、状态存储都在自己的接口后面，换框架或换供应商只改接口的实现；如果业务代码直接 import 框架类型，就是每个文件都要改。
- 先数退出成本再采用：如果换掉它要重写大半业务代码，那它就是核心依赖，要按买核心系统的标准评估。

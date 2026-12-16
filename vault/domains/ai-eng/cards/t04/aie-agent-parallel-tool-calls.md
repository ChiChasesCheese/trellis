---
id: aie-agent-parallel-tool-calls
node: t04.agent-loop-stop-condition-max-steps-budget
type: qa
step: 3
tags: [面试]
---
## Q
**Agent loop · 面试里被问：模型一轮返回三个 tool call，怎么执行？什么情况不能并行？**｜面试 · 必会

## A
**独立的只读调用并发跑，有依赖或同资源的写串行，一个失败不拖垮其余；因为一轮里的调用共享同一个等待时间，但互相之间可能有依赖和冲突。** 要点：

- **互相独立的只读调用并发跑：** 三个日志查询用 `asyncio.TaskGroup`（或 `gather`）加 `Semaphore` 限制并发数；结果用 **tool call id** 对应回去，顺序无关紧要，但回给模型的列表通常按请求顺序排；
- **不能放在同一轮的：** 后一个依赖前一个的结果（要先 `list_projects` 才有 `project_id`）——模型本来就不该同时发出，若发出，后者因缺参数失败，让模型下一轮再来；
- **同一资源上的写：** 串行（每个资源一把锁），或直接拒绝；两个写并发改同一配置，结果取决于谁后到；
- **一个失败不能取消兄弟：** 每个 task 内部 catch，把错误变成**这个调用自己的结果**（`ok: false`），不要让异常冒到 TaskGroup。`TaskGroup` 里任一子任务抛出异常会取消其余任务；`gather` 默认遇到异常会立即向外抛出，但不取消其余的，要拿到每个结果需要 `return_exceptions=True`；
- **每个调用自己的超时：** `asyncio.timeout(...)`。一个挂住的工具不能拖住整轮；超时对读来说是"没拿到"，对写来说是**结果未知**，要在返回里写明，让模型先查询再重试。

```python
import asyncio
from collections import defaultdict

TOOLS: dict = {}                        # name -> 带 .fn（async 函数）和 .writes（bool）的对象
_write_locks = defaultdict(asyncio.Lock)   # 每个资源一把锁

async def run_one(call, sem, timeout_s=10):
    cid = call["id"]
    tool = TOOLS[call["name"]]
    try:
        async with sem:                                   # 限制并发
            if tool.writes:                               # 同一资源的写串行：先拿锁，再开始计时
                async with _write_locks[call["args"]["resource"]]:
                    async with asyncio.timeout(timeout_s):
                        out = await tool.fn(**call["args"])
            else:
                async with asyncio.timeout(timeout_s):    # 单调用超时
                    out = await tool.fn(**call["args"])
        return {"tool_call_id": cid, "ok": True, "content": out}
    except TimeoutError:
        return {"tool_call_id": cid, "ok": False,
                "content": f"timeout after {timeout_s}s; outcome unknown, check before retrying"}
    except Exception as e:                                # 一个失败只是一条结果
        return {"tool_call_id": cid, "ok": False, "content": f"{type(e).__name__}: {e}"}

async def run_turn(calls, max_concurrency=4, timeout_s=10):
    sem = asyncio.Semaphore(max_concurrency)
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(run_one(c, sem, timeout_s)) for c in calls]
    return [t.result() for t in tasks]
```

验证：三个调用分别是"正常读（0.05 s）、抛 `RuntimeError`、睡 5 s 且超时设 0.2 s"，总耗时约 0.2 s，返回三条结果：成功、`RuntimeError: 503 from logs api`、`timeout ... outcome unknown`，没有一个影响另外两个。

```mermaid
flowchart TD
  A["一轮 3 个 tool call"] --> B["Semaphore 限并发"]
  B --> C["读 1<br/>timeout"]
  B --> D["读 2<br/>timeout"]
  B --> E["写 3<br/>加锁"]
  C --> F["各成一条 result"]
  D --> F
  E --> F
  F --> G["按 id 配对，回给模型"]
```

**为什么超时放在拿到名额和锁之后：** `asyncio.timeout` 在拿到并发名额（写调用还要拿到资源锁）之后才开始计时，排队的时间不算在预算里。否则排在同资源另一个写后面的调用，还没发出就被报"超时、结果未知"，模型会去查一个根本没发生的写。再验证一次：同一资源上两个各 0.15 s 的写，超时 0.2 s，第二个排队后仍然成功。

**面试官可能追问：**
- **"整轮要不要有总超时？"** 要，另外再给一个，防止所有调用都卡在边缘；
- **"并发数怎么定？"** 看下游的限流和自己的预算，通常个位数；
- **"调用顺序对模型重要吗？"** 返回要用 id 配对；保持请求顺序最稳，也便于阅读。各家格式不同：例如 Anthropic 要求同一轮的所有 `tool_result` 放进同一条 user 消息，OpenAI 用 `tool_call_id` 配对。

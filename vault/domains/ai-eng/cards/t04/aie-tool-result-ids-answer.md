---
id: aie-tool-result-ids-answer
node: t04.tool-design-agent-computer-interface
type: qa
step: 3
tags: [面试]
---
## Q
**Tool design · 面试里被问：怎么给 agent 设计一个 tool？模型为什么会把 tool 用坏？**｜面试 · 必会

## A
**按这个顺序说：**

- **名字和描述就是文档：** 模型只看得见名字、参数和说明。说明里写三件事：什么时候用（以及什么时候用别的 tool）、前置条件（"先调用 `list_projects` 拿到 `project_id`"）、返回什么；
- **参数窄而有类型：** 用枚举、固定格式、必填项代替自由文本；`run_sql(query: str)` 这样的万能口子会让模型越权，`get_deployments(project_id, state: Literal["READY","ERROR"], limit ≤ 20)` 让错误难以发生；
- **返回简洁、相关、可识别：** 返回模型下一步能直接用的东西，尤其是 **id**；不要把后端响应原样转发（见下）；
- **三类调用错误：** 调用了不存在的 tool、参数不合法（schema 能拦）、**合法但值错**（最难：形式正确，值是模型编的或理解错的）。前两类靠校验，第三类靠返回的结果让模型能发现，以及对高风险调用做确认；
- **少而分明的 tool：** 职责重叠的工具会让模型在两个之间摇摆；先合并或删，再谈加描述。

**返回内容的设计是这张卡要讲透的一点。** 对比同一个"查最近失败的部署"工具：

```python
# 坏：后端原样转发，每条 40 多个字段，还没有下一步要用的 id
return requests.get(url).json()

# 好：只给模型决策需要的字段，id 是下一次调用的入参，带分页游标
def list_failed(project_id: str, limit: int = 10) -> dict:
    rows = backend.deployments(project_id, state="ERROR", limit=limit + 1)
    page, more = rows[:limit], len(rows) > limit
    return {
        "deployments": [
            {"id": r["uid"], "created": r["created"], "branch": r["meta"]["branch"],
             "error": (r["error"] or "")[:200]}
            for r in page
        ],
        "next_cursor": page[-1]["uid"] if more else None,
        "hint": "call get_build_log(deployment_id=<id>) for details",
    }
```

要点逐条对应：
- **identifiable：** `id` 字段直接是 `get_build_log(deployment_id=…)` 的入参，模型不必从 URL 里去抠，也不会把名字当 id；
- **relevant：** 删掉模型用不到的字段，错误文本截断；
- **concise：** 每条几十 token，而不是几百；返回条数有上限，更多的靠 `next_cursor`；
- **errors tell what to do：** 失败时返回"`project_id` 不存在；先调用 `list_projects`"，而不是 `500` 或一个堆栈。

```mermaid
flowchart TD
  A["list_projects"] -- "project_id" --> B["list_failed"]
  B -- "deployment id" --> C["get_build_log"]
  B -- "next_cursor" --> B
```

**面试官可能追问：**
- **"怎么知道 tool 设计得好？"** 建一批任务，统计每类错误（无效 tool、无效参数、值错）的比例和平均步数，改说明后对比；
- **"值错怎么发现？"** 返回里回显它实际用了的参数值，让模型能核对；高风险调用要求确认；
- **"tool 越多越好吗？"** 不是，工具多了选择变难、定义也占上下文；合并职责重叠的，必要时换成一个更容易用的。

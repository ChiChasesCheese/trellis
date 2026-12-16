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
**tool 的名字、描述、参数和返回值就是模型看到的全部界面：描述写清何时用，参数窄而有类型，返回只给下一步要用的字段加 id。** 根因：模型只能照界面行事，界面含糊它就编。
- **描述写三件事：** 什么时候用（以及什么时候用别的 tool）、前置条件（"先调用 `list_projects` 拿到 `project_id`"）、返回什么；
- **参数窄而有类型：** 枚举、固定格式、必填项代替自由文本；`run_sql(query: str)` 这种万能口子让模型越权，`get_deployments(project_id, state: Literal["READY","ERROR"], limit ≤ 20)` 让错误难以发生；
- **返回简洁、相关、可识别：** 给下一步能直接用的东西，尤其是 **id**，不原样转发后端响应；
- **三类调用错误：** 调用不存在的 tool、参数不合法（schema 能拦）、**合法但值错**（最难：值是模型编的或理解错的）。前两类靠校验，第三类靠返回结果让模型能发现，高风险调用加确认；
- **少而分明：** 职责重叠的工具让模型摇摆，先合并或删，再谈加描述。

**同一个"查最近失败的部署"工具：**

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

- **identifiable：** `id` 直接是 `get_build_log(deployment_id=…)` 的入参，模型不必从 URL 里抠，也不会把名字当 id；
- **relevant 且 concise：** 删掉用不到的字段、截断错误文本，每条几十 token 而非几百，条数有上限，更多靠 `next_cursor`；
- **errors tell what to do：** 失败返回"`project_id` 不存在；先调用 `list_projects`"，不是 `500` 或堆栈。

```mermaid
flowchart TD
  A["list_projects"] -- "project_id" --> B["list_failed"]
  B -- "deployment id" --> C["get_build_log"]
  B -- "next_cursor" --> B
```

**面试官可能追问：**
- **"怎么知道 tool 设计得好？"** 建一批任务，统计每类错误（无效 tool、无效参数、值错）的比例和平均步数，改说明后对比；
- **"值错怎么发现？"** 返回里回显它实际用的参数值让模型核对；高风险调用要求确认。

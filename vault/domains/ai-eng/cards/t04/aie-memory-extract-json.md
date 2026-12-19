---
id: aie-memory-extract-json
node: t04.agent-state-memory-session-state-external-store
type: qa
step: 5
tags: [面试题]
---
## Q
**从聊天记录提取结构化记忆（JSON）**｜面试题 · 追问

给一段聊天记录，让模型提取出长期记忆，输出 JSON。怎么保证输出可用、可追溯、可评测？

## A
**一句话：** 先定 schema，每条事实带来源消息和时间；输出过代码校验，不合格就把错误回给模型重试；用一组带期望事实的对话评测。

```python
KINDS = {"preference", "profile", "plan"}

def validate(items) -> list[str]:
    errs = []
    for i, it in enumerate(items):
        if not isinstance(it.get("fact"), str):
            errs.append(f"{i}: fact missing")
        if it.get("kind") not in KINDS:                  # 枚举值，不让模型自由发挥
            errs.append(f"{i}: kind must be in {sorted(KINDS)}")
        if not isinstance(it.get("source_msg"), int):    # 来源：第几条消息
            errs.append(f"{i}: source_msg missing")
        try:
            datetime.fromisoformat(it.get("said_at", ""))  # 时间：用户说这句话的时间
        except ValueError:
            errs.append(f"{i}: said_at not ISO")
    return errs
```

```python
def extract(llm, chat: str, retries: int = 2) -> list[dict]:
    prompt = f"Extract user facts as a JSON list.\n{chat}"
    for _ in range(retries + 1):
        try:
            items = json.loads(llm(prompt))
            errs = validate(items)
        except json.JSONDecodeError as e:
            errs = [f"invalid JSON: {e}"]
        if not errs:
            return items
        prompt += "\nFix these errors and answer again:\n" + "\n".join(errs)
    raise ValueError("extraction failed after retries")   # 失败要报，不要悄悄丢
```

用假模型测过：第一次返回缺字段的 JSON、第二次返回合格 JSON，应成功；一直返回坏 JSON，应在重试用完后抛错。

**为什么这些字段：**
- `source_msg`：事实能追溯到原话，用户质疑时能指出出处；也能检查模型是不是编的（原话里根本没有这一句）。
- `said_at`：有了时间，冲突时才能判断谁更新。
- `kind` 用枚举：下游按类型处理（偏好和计划的过期速度不同）。

**评测集：** 一批对话，每个标好应提取的事实和不该提取的内容（闲聊、一次性问题）。量两个数：recall（应提取的提到了多少）和 precision（提出来的有多少是对的）。错提的代价更高，所以 precision 先达标。

**Staff 层：**
- 校验只保证格式，不保证内容为真；`source_msg` 指向的消息里是否真有这句话，要另查一步（字符串或模型核对）。
- 重试要有上限，且带上错误信息，不要重复同一个 prompt。

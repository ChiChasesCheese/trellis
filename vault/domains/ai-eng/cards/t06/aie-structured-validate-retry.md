---
id: aie-structured-validate-retry
node: t06.structured-outputs-constrained-decoding-guardrai
type: qa
step: 2
tags: [实践]
---
## Q
**结构化输出 · 校验、带着错误重试、截断与拒答**｜实践 · 必会

你让模型返回 JSON 给下游代码用。已经开了 schema 约束，线上仍偶尔出问题。代码里要怎么写，才能处理枚举值不对、输出被截断、模型拒答这三种情况？

## A
**符合 schema 不等于正确：用 pydantic 之类把输出当不可信输入解析，失败时把具体校验错误回给模型，重试一到两次；截断和拒答不重试，单独处理。** 三层保证：prompt 里写格式没有保证；JSON mode 只保证合法 JSON；schema 约束解码（constrained decoding：每步屏蔽会破坏语法的 token）保证符合 schema，tool call 参数同理。但枚举里选错类别也合法，有的接口连枚举值大小写都不保证。

```python
from pydantic import BaseModel, Field, ValidationError
from typing import Literal

class Triage(BaseModel):
    severity: Literal["low", "high"]
    summary: str = Field(max_length=200)

class Refused(Exception): ...
class Truncated(Exception): ...


def parse_with_retry(call_model, prompt, max_retries=2):
    messages = [{"role": "user", "content": prompt}]
    for _ in range(max_retries + 1):
        text, stop = call_model(messages)
        if stop == "refusal":
            raise Refused(text)
        if stop == "max_tokens":
            raise Truncated(text[-40:])
        try:
            return Triage.model_validate_json(text)
        except ValidationError as e:
            msg = "; ".join(f"{'.'.join(map(str, x['loc']))}: {x['msg']}" for x in e.errors())
            messages += [{"role": "assistant", "content": text},
                         {"role": "user", "content": f"JSON failed validation: {msg}. Return only corrected JSON."}]
    raise ValueError("still invalid after retries")
```

校验错误要具体（如 `severity: Input should be 'low' or 'high'`），模型下次就能改对；反复失败是 schema 或 prompt 的问题，停下报警。

| 情况 | 现象（Anthropic API） | 处理 |
|---|---|---|
| **截断** | `stop_reason` 是 `max_tokens`；JSON 缺括号、不符合 schema | 不拿残缺文本解析重试；提高 `max_tokens`，或缩小输出（拆成多次、少列字段） |
| **拒答** | `stop_reason` 是 `refusal`，HTTP 仍 200，**照样按生成的 token 计费**，输出可能不符合 schema | 不解析；告知用户或升级人工；盲目重试只多花一次钱 |
| **枚举大小写** | 正常结束无标记，值却是 `"Conversation Topic 3"` 而 schema 写 `"Conversation topic 3"` | 比较时忽略大小写，枚举值别只靠大小写区分 |

**补充：** 同一 schema 第一次请求要编译语法，多一点延迟，之后缓存；schema 越复杂编译越慢，有复杂度上限。让模型在字符串字段里写"逐步推理"可能触发拒答，推理走专门的 thinking 通道，字段里只要短解释。

<details class="pt" markdown="1"><summary>出处</summary>

Anthropic 文档《Structured outputs》（platform.claude.com/docs/en/build-with-claude/structured-outputs，2026-12-15 读：Invalid outputs 一节的 refusal、max_tokens、枚举大小写，以及 Grammar compilation and caching）；pydantic 的 `model_validate_json` 与 `ValidationError.errors()` 为 pydantic v2 的接口

</details>

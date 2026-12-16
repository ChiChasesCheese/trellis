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
**三层各自能保证什么：** 在 prompt 里写格式没有保证；JSON mode 只保证"是合法 JSON"；schema 约束解码（constrained decoding：每一步把会破坏语法的 token 屏蔽掉）保证符合 schema。tool call 的参数是同一个思路：参数就是一份 schema。但**符合 schema 不等于正确**：枚举里选错类别也是合法的；有的接口连枚举值大小写都不保证。

**所以代码里照样要校验。** 用 pydantic 之类的库把模型输出当不可信输入解析；失败时把**具体的校验错误**回给模型，重试一到两次：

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

校验错误像 `severity: Input should be 'low' or 'high'` 这样具体，模型下一次就能改对。重试要设上限（一到两次）：反复失败说明 schema 或 prompt 有问题，该停下报警，不是无限重试。

**截断和拒答不能当成校验失败去重试：**

| 情况 | 现象（以 Anthropic API 为例） | 怎么处理 |
|---|---|---|
| **截断** | `stop_reason` 是 `max_tokens`；JSON 缺括号、不符合 schema | 不要拿残缺文本去解析重试；提高 `max_tokens`，或缩小要求的输出（拆成多次、少列字段） |
| **拒答** | `stop_reason` 是 `refusal`，HTTP 状态仍是 200，**照样按生成的 token 计费**，输出可能不符合 schema | 不解析；按"模型拒绝了这个请求"处理：告知用户或升级人工；盲目重试只会再花一次钱 |
| **枚举大小写** | 正常结束，没有任何标记，值却是 `"Conversation Topic 3"` 而 schema 写的是 `"Conversation topic 3"` | 比较时忽略大小写，枚举值不要只靠大小写区分 |

**两点补充：** 同一个 schema 第一次请求要编译语法，会多一点延迟，之后缓存；schema 越复杂，编译越慢，并有复杂度上限。让模型在字符串字段里写"逐步推理"可能触发拒答，要推理就用专门的 thinking 通道，字段里只要短解释。

<details class="pt" markdown="1"><summary>出处</summary>

Anthropic 文档《Structured outputs》（platform.claude.com/docs/en/build-with-claude/structured-outputs，2026-12-15 读：Invalid outputs 一节的 refusal、max_tokens、枚举大小写，以及 Grammar compilation and caching）；pydantic 的 `model_validate_json` 与 `ValidationError.errors()` 为 pydantic v2 的接口

</details>

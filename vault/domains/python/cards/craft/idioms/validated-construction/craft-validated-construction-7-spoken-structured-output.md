---
id: craft-validated-construction-7-spoken-structured-output
node: craft.idioms.validated-construction
type: qa
step: 8
---
## Q
**构造即校验 · 面试里被问"把模型的结构化输出解析并校验成类型化对象，失败时带着校验错误重试"，怎么答**｜面试

## A
**模型输出是不可信的文本，所以在边界一次解析成冻结类型、一次报全所有问题，失败时把问题清单发回去有限次重试。**

1. **在边界一次解析成类型。** `json.loads`，再构造冻结的 dataclass（或 pydantic 模型），拒绝未知字段和越界值；业务代码只接收这个类型，不接收裸 `dict`。
2. **说出类型陷阱。** `bool` 是 `int` 的子类，`true` 会通过 `isinstance(x, int)`，要显式排除；`json.loads` 接受 `NaN`；数字字符串不是数字。
3. **错误信息给模型能用的。** 一次列全，每条"字段：规则，实际值"，如 `priority: integer 1..4 required, got 9`；不是 `ValidationError`，不是堆栈。
4. **重试。** 模型的错误回复和问题清单作为两条消息追加再调一次；上限固定（2 次修复，共 3 次调用）；放弃时抛异常带上最后的问题。
5. **有结构化输出就先用。** 受约束解码保证格式，业务规则仍要校验，还要处理被截断（`finish_reason` 是长度）和拒绝回答，这两种重试同样请求没用。
6. **测试。** 假模型按剧本回复，一种失败一个测试；断言总调用次数不超上限、第二次调用的对话里有被拒绝的回复；`bool`、多余字段、超范围各一条。

```mermaid
flowchart TD
  A["文本"] --> B["json.loads"]
  B --> C["构造冻结类型"]
  C -->|"通过"| D["业务只见类型"]
  C -->|"失败"| E["字段规则实际值"]
  E --> F["追加对话，有上限"]
  F --> A
```

**面试官可能追问：**

- **"为什么不直接用 pydantic？"** 可以，我也选它：解析和校验合一并给出错误清单（字段路径、规则、输入值）；格式化成短文本再发给模型，不发整个异常。
- **"模型每次错同一处？"** 到上限放弃并保留最后的问题清单；监控"需要重试的比例"，高就改提示词或 schema。
- **"重试花多少？"** 每次多一次完整调用且对话变长，最坏 3 次；只在校验失败时重试，网络错误走另一套退避。
- **"被截断的输出？"** `json.loads` 报错，但原因是长度不够：看结束原因，提高上限或缩短要求，不反馈给模型。
- **"校验错误里能放用户数据吗？"** 截断长值，别把敏感字段原样回显进日志。

<details class="pt" markdown="1"><summary>出处</summary>

Python 文档 dataclasses（frozen=True）与 json（解析 NaN 等常量）：https://docs.python.org/3/library/dataclasses.html 、https://docs.python.org/3/library/json.html（2026-12-15 读）。

</details>

---
id: aie-genui-contract-fallback
node: t12.generative-ui
type: qa
step: 2
tags: [实践]
---
## Q
**Generative UI 的契约 · 校验、版本、降级，以及不渲染不可信的东西**｜实践 · 必会

agent 发来的图表数据缺字段、点数是 10 万个、或者标题里夹着一段 HTML。前端该怎么办？以后图表格式要改，旧客户端怎么办？

## A
**服务端先校验，客户端再校验一次。** 模型产出的结构不可信，哪怕用了 schema 约束解码，也只保证语法。

```python
from typing import Literal
from pydantic import BaseModel, Field, ValidationError

class Point(BaseModel):
    t: str
    v: float

class ChartPart(BaseModel):
    v: Literal[1]                                   # 契约版本
    title: str = Field(max_length=80)
    unit: str = Field(max_length=16)
    points: list[Point] = Field(max_length=500)     # 封顶，防止撑爆页面
    summary: str = Field(max_length=300)            # 文字降级：不会画图的入口显示它

def emit_chart(raw: dict) -> dict:
    try:
        p = ChartPart.model_validate(raw)
        return {"type": "data-chart", "id": "chart-1", "data": p.model_dump()}
    except ValidationError:
        return {"kind": "text", "text": str(raw.get("summary", "（图表数据无效，已省略）"))}
```

合法数据发 `data-chart`；`points` 里的 `v` 写成 `"high"` 或 `v` 版本号是 2，校验失败，退回到文字摘要。**每个组件部分都带一个文字摘要**（`summary`），这是降级的保底。

**降级的几个层次：**
1. 校验失败 → 显示 `summary` 文字，并记一条日志（这是服务端的 bug，要修）；
2. 客户端不认识这个 `type` 或版本 → 显示 `summary`，不报错、不空白；
3. 入口不支持组件（Slack、CLI）→ 渲染成表格或一两句文字，必要时附"在控制台查看完整图表"的链接。

**版本：** 契约里带版本号 `v`。改格式时**新增字段、保持旧字段**是兼容的；删字段或改含义就升版本，服务端按客户端支持的版本发，或同时带新旧两种。客户端不认识的新版本走降级，不崩溃。

**不要渲染不可信的东西：**
- 字符串一律当**纯文本**渲染（框架默认转义），不要用"把字符串当 HTML 插入"的写法；
- 链接和图片只允许白名单域名；渲染外部图片会把数据带到别人的服务器（见输出外泄）；
- 数值字段要范围和长度限制（点数、字符数、行数封顶），超出时截断并显示"已截断"；
- 字段里的颜色、样式值用枚举，不接受模型给的任意 CSS。

**什么时候不该用组件：** 一句话能说清的结论，用组件反而增加视觉噪音；数据本身有误时，图表比文字更有说服力，错得更让人信，所以图表上要标出数据的时间范围和来源。

<details class="pt" markdown="1"><summary>出处</summary>

AI SDK 文档《Streaming Custom Data》（ai-sdk.dev/docs/ai-sdk-ui/streaming-data，2026-12-15 读）；pydantic v2 的校验接口；代码已在本地运行验证；通用的前端安全做法

</details>

---
id: aid-sdd-adr-collect-result
node: t09.design-md-contracts-adr
type: qa
step: 3
tags: [追问]
---
## Q
**ADR · 契约缺陷回到 spec 层｜追问 · 必会**

写日报生成模块时发现：采集层返回空列表，既可能是"今天确实没数据"，也可能是"API 失败了"，生成模块分不出该显示"今日无记录"还是"数据获取失败"。在代码里补个判断行吗？

## A
不行。这是**设计缺陷**，补丁只会把歧义藏进代码。回到 spec 层：新写一份 ADR。

| 选项 | 评价 |
|---|---|
| A 失败时抛异常 | 异常当控制流，违反"优雅降级"原则 |
| **B 返回 `CollectResult`** | 语义明确，调用方查 `success`；**采纳** |
| C 返回 `(list, 错误信息)` 元组 | 能用，但字段含义不如命名清晰 |

```python
@dataclass
class CollectResult:
    success: bool
    records: list
    error_message: str | None = None
```

**ADR 的"影响"清单**同样要写，因为 spec 层各份文档要同步：

- 3 个采集模块的返回类型、`formatter.py` 的调用方
- `contracts/data-models.md` 新增 `CollectResult`
- 任务清单里 Task 3–6 的验收标准

```mermaid
flowchart TD
  A["发现缺陷"] --> B["新 ADR"]
  B --> C["改契约和任务"]
  C --> D["再改代码"]
```

<details class="pt" markdown="1"><summary>出处</summary>

book-code/specs/adrs/003-采集层返回值封装.md

</details>

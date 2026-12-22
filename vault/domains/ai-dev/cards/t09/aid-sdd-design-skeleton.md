---
id: aid-sdd-design-skeleton
node: t09.design-md-contracts-adr
type: qa
step: 1
tags: [摘要]
---
## Q
**design.md · 架构设计｜摘要 · 必会**

proposal 写完了。`design.md` 回答什么问题？日报项目的 design 由哪几块组成，模块表里哪一列用来划边界？

## A
proposal 答"做什么"，`design.md`（架构设计）答"怎么做"。日报项目的 design 有五块：

| 块 | 内容 |
|---|---|
| 架构模式 | **管道式**（pipeline）：采集 → 生成 → 推送，**并写下理由** |
| 模块职责 | 表：文件 / 职责 / **不负责** |
| 数据模型 | `CommitRecord`、`TaskRecord`、`MemberReport`、`DailyReport` 的字段 |
| 接口契约 | 函数签名，如 `collect(repos, since, until) -> list[CommitRecord]` |
| 非功能约束 | 错误处理表、安全、可运维 |

```mermaid
flowchart TD
  A["数据源"] --> B["采集层"]
  B --> C["生成层"]
  C --> D["推送层"]
```

**选管道式的理由：** 数据流向单一；各阶段可单独测试和替换；5 人团队不需要微服务；cron 运行不需要事件驱动。

**"不负责"列划边界：** `github.py` 不负责格式化和去重，`formatter.py` 不负责 API 调用。

**错误处理表**也在 design：API 超时重试 3 次（间隔 5 秒），仍失败标"数据获取失败"；全部数据源不可用则记错误日志并告警，不生成空日报。

<details class="pt" markdown="1"><summary>出处</summary>

book-code/specs/design.md

</details>

---
id: aid-sdd-adr-format
node: t09.design-md-contracts-adr
type: qa
step: 2
tags: [实践]
---
## Q
**ADR · 一个决策一份｜实践 · 必会**

design 里要选 HTTP 客户端。怎么写成半年后还能查到"为什么"的 ADR（architecture decision record，架构决策记录）？

## A
**一个决策一份文件**，固定五段：

```markdown
# ADR-001：使用 httpx 作为 HTTP 客户端
### 状态   // 已采纳
### 背景   // 要调用 GitHub、飞书两类 API
### 选项   // 表：requests / httpx / aiohttp，各列优缺点
### 决策   // 一句话：使用 httpx
### 理由   // 每条挂回具体需求或约束
```

**理由要挂回需求，别写"httpx 更好"：**

1. proposal 要求"5 人团队日报 < 60 秒" → 三个数据源要并发采集 → 需要异步能力。
2. httpx 的同步 API 与 requests 几乎一致 → 迁移成本低。
3. 不选 aiohttp：它只支持异步，而同步模式也要能跑。

**选项表要写缺点。** SQLite 的 ADR 里，PostgreSQL 的缺点是"需独立运维，对 5 人团队杀鸡用牛刀"；SQLite 的理由是每天只跑一次、没有并发写、一年约 1800 条记录。

回报：别人问"为什么选 X 不选 Y"，30 秒内翻到这一页。

<details class="pt" markdown="1"><summary>出处</summary>

book-code/specs/adrs/001-HTTP客户端选型.md；book-code/specs/adrs/002-数据存储方案.md

</details>

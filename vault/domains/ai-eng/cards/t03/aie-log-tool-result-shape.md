---
id: aie-log-tool-result-shape
node: t03.retrieval-logs-metrics
type: qa
step: 3
tags: [实践]
---
## Q
**日志工具怎么返回结果 · 封顶、说明省略了什么、让 agent 迭代收窄；指标、日志、trace 各管什么**｜实践 · 必会

agent 的日志查询工具返回了 20 万行，context 爆了。工具该怎么设计返回值？指标、日志、trace 三种数据，agent 怎么分工用？

## A
**返回值要封顶，并且说清楚省略了什么：**

```json
{
  "window": ["14:00", "14:30"],
  "total_matches": 52310,
  "returned": 20,
  "groups": [
    {"fingerprint": "timeout after <n>ms for user <n>", "count": 41200, "first": "14:05:02", "last": "14:29:58", "example": "..."}
  ],
  "omitted": "只列出出现次数最多的 20 个模板；其余 38 个模板共 310 条没有列出",
  "narrow_by": ["route", "deployment", "level", "since", "until"]
}
```

- `total_matches` 与 `returned` 让 agent 知道自己只看到了一部分；没有这两个字段，agent 会把前 20 条当成全部；
- `omitted` 用一句话说省略的规则；
- `narrow_by` 提示还能用哪些条件缩小，agent 下一轮就知道怎么调。

**迭代收窄：** agent 第一次宽查，看总数和汇总；看到 41,200 条集中在一个路由，下一次带上路由、缩短时间窗，再看；通常 3 到 5 轮就能缩到几十条可读的原文。每轮限制返回大小，最大轮数也要设。

**三种数据各回答一个问题：**
| 数据 | 回答 | 例 |
|---|---|---|
| **指标（metrics）** | 什么时候开始、有多大 | 5xx 比例 14:05 从 0.2% 升到 8%；延迟 p95 |
| **日志（logs）** | 具体发生了什么 | 超时、`TypeError` 的消息 |
| **trace** | 在一次请求的哪一段出了问题 | 某个外部 API 调用占了 9 秒 |

顺序通常是：指标定位时间和范围 → 日志定位是什么 → trace 定位是请求里的哪一段。命令行里分别是：`vercel metrics schema` 列出可查询的指标，`vercel logs` 查日志，`vercel curl --trace --json /api/hello` 抓一次请求的 trace。

**别做：** 把工具设计成"返回全部，由模型自己挑"；或者静默截断而不告诉 agent 截断了。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Observability》（vercel.com/docs/observability.md，2026-12-15 读：日志找失败的请求、trace 看一次请求路径、指标比较行为随时间的变化；`vercel metrics schema`、`vercel curl --trace --json`）；返回值格式为本卡的设计示例

</details>

---
id: src-ts-scope-and-changes
node: t05.effective-troubleshooting
type: qa
step: 2
tags: [实践]
---
## Q
**先圈范围，再问"什么变了"**｜实践 · 必会

02:10 告警：生产 5xx 比例从 0.3% 升到 4%，持续了十几分钟。你还没打开任何堆栈，先要回答哪几个问题？每个问题用什么查询回答？

## A
**前十分钟只做两件事：把问题圈到最小范围，再列出这个范围内最近变过什么；若有吻合的近期变更（如错误集中在刚上线的部署、起点比就绪晚 2 分钟），先回滚再慢慢查。** 堆栈和代码细节放在这之后，否则容易盯着第一条报错兜圈子。

```mermaid
flowchart TD
  A["告警"] --> B["圈范围<br/>路由 状态码 部署"]
  B --> C["找起点<br/>首个异常分钟"]
  C --> D["列变更<br/>起点之前"]
  D --> E{"有吻合的<br/>近期变更"}
  E -->|"是"| F["先回滚或关开关"]
  E -->|"否"| G["列假设<br/>逐个证伪"]
```

**1. 范围：按五个维度分组数 5xx。** 路由、状态码、部署 ID、区域、租户或用户。日志是每行一个 JSON 时：

```bash
jq -r 'select(.status>=500) | [.route,.status,.deployment_id,.region] | @tsv' errors.jsonl \
  | sort | uniq -c | sort -rn | head -5
#  812 /api/checkout  500  dpl_8f2  iad1
#    9 /api/search    502  dpl_8f2  iad1
#    4 /api/checkout  500  dpl_7c1  iad1
```

读法：98% 集中在一个路由、一个部署 ID，范围已很小；错误平均摊在所有路由和部署上，说明是共享的东西（数据库、上游、平台），别翻某个路由的代码。

**2. 起点：按分钟数异常。** `jq -r 'select(.status>=500)|.ts[0:16]' errors.jsonl | uniq -c` 找首个超出基线的分钟。告警比起点晚：要等一个完整窗口再过最小流量检查，例如 5 分钟，影响小的异常还要再等第二个窗口（5 + 5），起点最多比通知早约 10 分钟；变更往**起点之前**找，不是通知之前。

**3. 变更：每种来源各有一个地方查。**

| 来源 | 在哪查 | 注意 |
|---|---|---|
| 代码部署 | 平台的部署列表；`git log --since="3 hours ago" --format='%h %an %s' origin/main` | 看"创建"、"就绪"、"切流量"三个时间，哪个才开始接流量 |
| 配置、环境变量 | 平台审计日志 | 多数平台改完变量要重新部署才生效，生效时刻不是编辑时刻 |
| 功能开关 | 开关系统的变更记录 | 百分比放量：影响随比例逐步增大 |
| 依赖 | `git diff A B -- pnpm-lock.yaml` | 没改依赖声明但重新安装也可能解析到新版本 |
| 流量 | 各路由请求数，对比上周同一时刻 | 活动、爬虫、重试风暴 |
| 上游和平台 | 供应商状态页；你自己对该主机的客户端指标 | 状态页常常滞后，以自己的指标为准 |
| 定时任务 | cron 列表 | 整点、每 5 分钟的尖峰 |

**4. 还在发生吗：** 最近一个完整分钟再数一次；已自愈的问题留证据和复盘，不半夜回滚。

**常见错法：**
- **凭记忆说"今天没发布"：** 机器人、别的团队、定时流水线都会发布，查列表。
- **时间不统一：** 日志 UTC、告警本地时间，差几小时就把因果对错。
- **先看堆栈：** 第一条报错常是症状，不一定是主因。

<details class="pt" markdown="1"><summary>出处</summary>

Beyer 等《Site Reliability Engineering》"Effective Troubleshooting"（Triage、Examine、Diagnose；"What touched it last?" 问最近谁动过它；sre.google/sre-book/effective-troubleshooting/，2026-12-15 读）；告警时间线把"异常开始"和"平台发现"分开显示，平台文档例：https://vercel.com/docs/alerts（2026-12-15 读）。

</details>

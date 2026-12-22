---
id: aid-sdd-spec-drift-ci
node: t09.vibe-coding-sdd
type: qa
step: 3
tags: [实践]
---
## Q
**SDD · 规范是真相源｜实践 · 追问**

CI workflow 的 yaml 一个月改几次，却几乎没人 review。半年后里面有三行 `continue-on-error: true`，没人记得为什么。spec 怎么管住这种漂移？

## A
spec 管的是**漂移**，不是生成：workflow 改得再勤，spec 仍说它"应该长什么样"。每个 workflow 配一份 `specs/ci/<名字>.md`，只写四件事：

| 部分 | daily-run 例子 |
|---|---|
| 触发条件 | 每天 UTC 0:00 cron；允许手动触发；只在 main |
| 成功标准 | 跑完 `python -m pipeline`；成功不发通知 |
| 失败路径 | 失败发 Slack 到 `#devops` |
| 不变约束 | 密钥走 Secrets；第 1 行注释指向本 spec |

**改动顺序：** 先改 spec，再改 yaml，然后用 OpenSpec（管 spec 生命周期的工具）的命令 /opsx:verify（对照 spec 检查实现）核对。它会指出 `continue-on-error: true` 和"失败要告警"相冲突。没有这一步，spec 很快沦为装饰。

```mermaid
flowchart TD
  S["spec"] --> W["workflow.yml"]
  W --> V["verify"]
  V -->|冲突| S
```

yaml 第 1 行放注释，提醒未来的自己：

```yaml
# Spec: ./specs/ci/daily-run.md
# To change this workflow, edit the spec first
name: daily-run
```

<details class="pt" markdown="1"><summary>出处</summary>

week2/advance/04-CI-CD里spec的角色.md；week2/specs/ci.md

</details>

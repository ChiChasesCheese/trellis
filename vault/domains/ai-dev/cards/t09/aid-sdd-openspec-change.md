---
id: aid-sdd-openspec-change
node: t09.openspec-change-delta-spec
type: qa
step: 1
tags: [摘要]
---
## Q
**OpenSpec · change 的生命周期｜摘要 · 必会**

给分析模块加重试。OpenSpec（管 spec 生命周期的命令行工具）把这个改动放进什么结构？从开始到结束敲哪几条命令？

## A
一次改动是一个 **change**，建在 `openspec/changes/<名字>/` 下，四份文件各答一个问题：

| `openspec/changes/add-analyzer-retry-policy/` 下 | 回答 |
|---|---|
| `proposal.md` | 为什么做 |
| `specs/` | 做什么（增量规范） |
| `design.md` | 怎么做 |
| `tasks.md` | 分几步，带 checkbox |

```mermaid
flowchart TD
  A["new"] --> B["ff"]
  B --> C["apply"]
  C --> D["verify"]
  D --> E["archive"]
```

| 命令 | 作用 |
|---|---|
| `/opsx:new` | 开一个 change |
| `/opsx:ff` | 一口气把四份文件推到首稿，你再改 |
| `/opsx:apply` | 按 tasks 让 agent 写代码 |
| `/opsx:verify` | 反向对照 spec 检查实现 |
| `/opsx:archive` | 收尾：整个 change 移进 archive（本例在 `changes/archive/2026-04-20-add-analyzer-retry-policy/`），增量合进主规范 |

**配置：** 默认只启用 `propose`、`explore`、`apply`、`archive` 四条，要用 `new`、`ff`、`verify`，得在 `~/.config/openspec/config.json` 的 `workflows` 数组里加上，再跑 `openspec update`。

每个 PR 对应一个 change，半年后读 archive 里的 proposal 就知道当初的动机。

<details class="pt" markdown="1"><summary>出处</summary>

week2/README.md；week2/advance/01-OpenSpec命令优先级.md；week2/advance/02-opsx-new和手写的区别.md

</details>

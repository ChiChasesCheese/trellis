---
id: aid-pr-open-by-agent
node: t02.small-commits
type: qa
step: 3
tags: [实践]
---
## Q
**agent 替用户开 PR：流程与边界**｜实践 · 必会

用户对 agent 说"把结账接口的超时修了"。agent 怎么把改动变成一个 PR？哪些事它不该做？

## A
**原则：** PR 是 agent 的**交付物**，也是人审查的入口。流程要让改动小、可审、可撤销；边界是：agent 只**提出**改动，合并和关闭由人决定。

```mermaid
flowchart TD
  A["用户要求修复<br/>或接受了提议"] --> B["新分支<br/>从基线分支"]
  B --> C["最小改动<br/>每件事一个提交"]
  C --> D["跑检查<br/>类型 测试"]
  D --> E{"通过"}
  E -->|"否"| F["修或停下说明"]
  E -->|"是"| G["推送分支<br/>开 PR"]
  G --> H["人审查并合并"]
```

**1. 什么时候开：** 只在用户**要求修复或要求开 PR**、或用户**接受了 agent 的提议**时开。用户只是让它"看看为什么慢"、"解释这段代码"，agent 的交付是诊断，不是 PR。理由：每个 PR 都占别人的审查时间。

**2. 怎么开：**

```bash
git switch -c agent/fix-checkout-timeout     # 新分支，名字带来源和主题
# ... 最小改动，跑检查 ...
git add src/checkout.py tests/test_checkout.py   # 先看 git diff，只加这次任务的文件
git commit -m "fix(checkout): add 2s timeout to inventory call"
git push -u origin HEAD
gh pr create --draft --title "fix(checkout): add timeout to inventory call" --body-file pr.md
```

要点：分支从**目标基线**切出；改动是**能解决问题的最小集合**；每个提交一个意图（可单独回退）；用户要求草稿就开草稿。

**3. PR 描述：人 30 秒要判断"这个改动说得通吗"：**

```markdown
**问题：**
/api/checkout 5xx 3.9%（基线 0.3%），自 dpl_8f2 起；日志：库存调用超时。
**原因：**
checkStock() 没有设置超时，库存服务慢时请求占满并发。
**改动：**
为该调用设置 2 秒超时；超时后返回降级响应。
**验证：**
已运行：类型检查、lint、tests/checkout 12 项（通过）。未运行：集成测试（缺密钥）。
**回退：**
单提交，直接 revert。
```

要写：**失败的信号**（人能自己复核）、原因、改动、**验证了什么和没验证什么**、怎么回退。

**4. 边界：**
- **不合并、不归档、不关闭别人的 PR：** 这些由人做。agent 清理过期功能开关时也是开 PR，而不是自己合并。
- **只改本任务相关的东西：** 顺手重构会让审查变难。
- **遇到这些就停下并说明，不要硬来：** 分支已存在（更新原 PR 而不是另开）；已有同分支的开放 PR；没有任何改动；基线分支在这期间前进了（先刷新并重新看 diff）；改动太大（拆成几个 PR）。

**常见错法：**
- **一个 PR 混多件事：** 无法单独回退。
- **描述只写"修复 bug"：** 评审者要自己去查原因。
- **推到默认分支：** 绕过审查。

**例子：** Vercel Agent 只在用户要求修复或接受提议时开 PR，不会为诊断或解释类请求开 PR。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《GitHub Operations》（PR 的创建流程、触发条件、失败码清单；https://vercel.com/docs/agent/chat/github，2026-12-15 读）与《Agent Permissions》（GitHub 写入只在用户要求修复或接受提议时发生；https://vercel.com/docs/agent/chat/permissions，2026-12-15 读）与《Vercel Agent》总览的 Flag cleanup 一节（开 PR 移除开关，不合并、不归档；https://vercel.com/docs/agent，2026-12-15 读）。分支命名与描述模板是本卡的做法，表里的数字与名字是教学用的例子。

</details>

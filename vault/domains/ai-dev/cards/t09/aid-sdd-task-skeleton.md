---
id: aid-sdd-task-skeleton
node: t09.tasks-md
type: qa
step: 1
tags: [实践]
---
## Q
**tasks.md · 一个任务的写法｜实践 · 必会**

design 定好了，要让 agent 动手。`tasks.md`（任务拆解）里的一个任务怎么写，才能让它一次只做一件事、做完能被判定？

## A
每个任务是一个**可验收单元**，字段固定：

```markdown
### Task 3: 实现 GitHub 采集模块
**描述**：调用 API 取 commit，返回 CollectResult（是否成功 + CommitRecord 列表）
**输入**：design.md §3（数据模型）、§4.1（接口契约）
**输出**：collector/github.py + tests/test_github.py
**依赖**：Task 2
**验收标准**：
- [ ] collect() 签名符合 design.md §4.1
- [ ] 每个 CommitRecord 含全部 7 个字段且类型正确
- [ ] 超时重试 3 次（间隔 5s），仍失败返回 success=False + 错误日志
- [ ] mock 数据的单元测试全部通过
```

| 字段 | 要点 |
|---|---|
| 输入 | 指到 design 的具体章节，agent 不用猜 |
| 输出 | 文件名写死，**测试文件也算输出** |
| 依赖 | 写任务编号，用来排顺序 |
| 验收 | 每条能被命令或对照判定：签名对照、字段数、测试通过 |

文件头记元信息：关联哪几份 spec、任务总数、执行策略。

<details class="pt" markdown="1"><summary>出处</summary>

book-code/specs/tasks.md

</details>

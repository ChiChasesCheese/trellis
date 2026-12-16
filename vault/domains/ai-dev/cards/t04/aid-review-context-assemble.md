---
id: aid-review-context-assemble
node: t04.small-diff-review
type: qa
step: 3
tags: [实践]
---
## Q
**审查者除了 diff 还要看什么**｜实践 · 必会

要让 AI reviewer 评一个 PR，只把 diff 喂给它够吗？它还需要哪些上下文，怎么取？

## A
**结论。** diff 只说"改了什么"，不说"会不会坏"，而这取决于周围代码、调用者、测试、项目约定和生产表现，所以上下文按离改动的距离由近到远分层取。

```mermaid
flowchart TD
  A["diff 的改动块"] --> B["所在的完整函数"]
  B --> C["调用者与被调用者"]
  C --> D["相关测试"]
  D --> E["仓库约定<br/>AGENTS.md 等"]
  E --> F["生产上下文<br/>错误 延迟 部署"]
```

| 层 | 为什么需要 | 怎么取 |
|---|---|---|
| **改动块周围** | 只看几行，看不出变量上面被改过、锁已持有 | `git diff -U30`，或用语法树或 ctags 取整个所属函数 |
| **调用者** | 签名、返回值、异常变了谁会坏 | `rg -n "\bcheck_stock\("` 或语言服务器"查找引用" |
| **被调用者** | 新调用有无超时、会不会返回 `None` | 跳到定义，读文档字符串和异常 |
| **测试** | 改动被什么约束；测试没改说明可能漏测 | 同名测试，`rg -l "check_stock" tests/` |
| **修改历史** | 这段代码以前出过什么事 | `git log -n 5 --format='%h %s' -- path`；`git blame -L 40,60 path` |
| **仓库约定** | 错误处理、命名、禁用 API | 离被改目录最近的 `AGENTS.md`、`CONTRIBUTING.md` |
| **CI 结果** | 已有的类型检查、测试失败不必重复发现 | 读检查运行结果 |
| **生产上下文** | 改动落在热路径还是冷代码 | 被改函数的错误数、p95、最近部署、告警 |

- **生产上下文最特别。** 同样"去掉缓存"，每天调 3 次的管理接口无所谓，QPS 2,000 的结账接口就是回归；有了调用量和近期错误，评论才能按影响而不是代码味道排序。
- **取法。** 先以被改符号为中心取调用者和被调用者，不取整个目录；每层有上限（调用者取前 K 个，其余写"另有 N 处调用"）；评论引用的位置要能追溯到具体文件和行。
- **常见错法。** 只看 diff：误报多（看不到上面已有的检查）、漏报也多（看不到调用者受影响）；整个仓库塞进去：噪声淹没改动且贵；只有代码没有运行时上下文：判断不了影响大小。
- **例子。** Vercel Code Review 从 diff 出发读周围的源码、测试、配置、文档，并读受影响区域的 `AGENTS.md`、`CLAUDE.md`、`CONTRIBUTING.md` 作项目约定。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Code Review》：从 diff 出发并读取相关周围代码，可覆盖源码、测试、配置与文档；读取受影响区域的 `AGENTS.md`、`CLAUDE.md`、`CONTRIBUTING.md`（https://vercel.com/docs/agent/pr-review，2026-12-15 读）；git 文档 `git-blame`、`git-log`（git-scm.com/docs，2026-12-15 读）。分层与取法是本卡的做法，不是该产品公开的实现。

</details>

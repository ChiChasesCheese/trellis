---
id: aid-sdd-hooks-vs-ci
node: t09.sdd-agent-design-patterns
type: qa
step: 3
tags: [追问]
---
## Q
**SDD × agent 模式 · hook 与 CI 守规范｜追问 · 必会**

想让规范有人看守：每次 commit 校验 JSON schema，每次 push 跑测试，每次部署检查……都挂 hook 行吗？

## A
不行。pre-commit hook（commit 前在本机自动跑的脚本）有三种隐性成本：

| 成本 | 表现 |
|---|---|
| 时间税 | 每次 500ms，一天 30 次 commit 就抽走 15 秒；大家开始 `--no-verify` |
| 边界模糊 | 作者见过一个项目挂六个 hook，查一次 commit 失败要 20 分钟 |
| 维护 | 跑在每个人本机，跨平台、跨版本；坏了半年都没人知道 |

**只给两种场景用 hook：**

1. **防线：** 拒绝明显错误进仓库（schema 不对的 JSON、明文密码、直接推 main）。
2. **自动 chores：** 格式化、排序 import，静默做完不挡路。

其余"某个时机自动做一件事"，先想能不能放 CI：集中管理、版本统一、好调试。放 hook 的唯一理由：**这件事必须在代码进入 git 之前完成**。

**例：schema 校验 hook 的 spec**

```markdown
- 只校验 staged 的 knowledge/raw/*.json
- 单文件 500ms、总计 3s 超时
- schema 本身被改：只 warn，不 reject
- 可用 git commit --no-verify 跳过
```

`--no-verify` 是 git 的标准机制，spec 里直接写明。

<details class="pt" markdown="1"><summary>出处</summary>

week2/advance/03-Hooks什么时候不用写.md；week2/specs/hook.md

</details>

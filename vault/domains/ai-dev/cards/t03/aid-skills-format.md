---
id: aid-skills-format
node: t03.skills-slash-commands
type: qa
step: 2
tags: [实践]
---
## Q
**Agent Skills 的格式与按需加载**｜实践 · 必会

一个 skill 在磁盘上是什么样？为什么装了几十个 skill，agent 的上下文并不会被撑满？

## A
**开放的 Agent Skills 格式：一个目录，里面至少有一个 `SKILL.md`。** 多个工具（不止一家）都读这个格式，所以同一个 skill 可以跨工具用。

| 路径 | 作用 |
|---|---|
| `pdf-processing/SKILL.md` | 必需：元数据加说明 |
| `pdf-processing/scripts/` | 可选：agent 可以运行的代码 |
| `pdf-processing/references/` | 可选：按需读的详细文档 |
| `pdf-processing/assets/` | 可选：模板、数据文件 |

**`SKILL.md` 开头是 YAML frontmatter，后面是 Markdown 正文：**

```markdown
---
name: pdf-processing
description: Extracts text and tables from PDF files, fills forms, merges PDFs. Use when the user mentions PDFs, forms, or document extraction.
---
1. Run `scripts/extract.py <file>` to get text.
2. For form filling read `references/FORMS.md` first.
```

| 字段 | 约束 |
|---|---|
| `name` | 必需。最多 64 个字符；只用小写字母、数字和连字符；不能以连字符开头或结尾，不能连续两个连字符；必须与目录名相同 |
| `description` | 必需。最多 1,024 个字符；要写**做什么**和**什么时候用** |
| `license`、`compatibility`、`metadata` | 可选。`compatibility` 写环境要求（需要哪些系统包、能否联网） |
| `allowed-tools` | 可选、实验性。预先批准这个 skill 可用的工具 |

**渐进加载（progressive disclosure）分三层：**

```mermaid
flowchart TD
  A["启动<br/>读全部元数据"] --> B{"任务匹配<br/>某个描述"}
  B -->|"是"| C["读正文<br/>建议小于 5k"]
  C --> D["按需读引用<br/>或运行脚本"]
  B -->|"否"| E["不加载"]
```

| 层 | 何时进入上下文 | 大小 |
|---|---|---|
| 元数据（`name` + `description`） | 启动时，**所有** skill 都加载 | 每个约 100 token |
| 正文 | agent 决定启用这个 skill 时 | 建议小于 5,000 token、500 行以内 |
| `references/`、`scripts/`、`assets/` | 只在正文引用并需要时 | 不限，但每个文件要小而聚焦 |

**为什么装 50 个 skill 也撑不满：** 50 × 100 ≈ 5,000 token 的常驻开销；只有被启用的那一个才付 5,000 token 的正文成本。对比"把 50 个流程都写进常驻的 context file"：每次任务都要付全部成本。

**写 skill 的做法：**
- 正文超过 500 行就拆成 `references/` 下的文件，用相对路径引用，**一层深**，不要嵌套引用链。
- 长的确定性操作写成脚本放在 `scripts/`：agent 运行脚本，只把输出读进上下文，而不是把脚本代码读进去。
- 用官方参考库校验格式：`skills-ref validate ./my-skill`。

**常见错法：**
- **name 与目录名不一致或含大写：** 校验失败，agent 可能加载不到。
- **所有内容塞进 `SKILL.md`：** 一旦启用就吃掉几千 token，失去按需加载的好处。

<details class="pt" markdown="1"><summary>出处</summary>

Agent Skills 规范《Specification》：目录结构、frontmatter 字段约束、渐进加载的三层与建议大小（https://agentskills.io/specification，2026-12-15 读）。

</details>

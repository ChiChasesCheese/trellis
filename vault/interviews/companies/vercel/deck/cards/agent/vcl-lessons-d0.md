---
id: vcl-lessons-d0
node: agent.lessons
type: qa
step: 1
---
## Q
Vercel 的 d0 数据 agent 为什么把十几个工具换成一个 bash 工具？数字是什么，有什么前提和限度？

## A
**d0：** Vercel 内部的 text-to-SQL agent，人们在 Slack 里用自然语言提问，它翻译成对分析基础设施的 SQL。

**v1：** 十几个专用工具——`GetEntityJoins`、`LoadCatalog`、`SearchSchema`、`GenerateAnalysisPlan`、`SyntaxValidator`、`JoinPathFinder`、`ExecuteSQL`、`FormatResults` 等 17 个——加上大量提示工程、仔细的上下文管理和手写的检索。每个边缘情况都要再打补丁，每次模型升级都要重新校准约束。

**v2：** 一个"执行任意 bash 命令"的工具，跑在 Vercel Sandbox 里，加一个 `ExecuteSQL`。语义层（Cube 的 YAML、Markdown、JSON 文件）当成一个目录放进沙箱，模型自己用 `grep`、`cat`、`find`、`ls` 读，再写 SQL。技术栈：Claude Opus 4.5 经 AI SDK、Sandbox、AI Gateway、Next.js API route。

**5 个代表性查询的基准：**

| 指标 | 旧（17 个工具） | 新（文件系统） | 变化 |
|---|---|---|---|
| 平均耗时 | 274.8 秒 | 77.4 秒 | 3.5 倍快 |
| 成功率 | 4/5（80%） | 5/5（100%） | +20 个百分点 |
| 平均 token | 约 102k | 约 61k | 少 37% |
| 平均步数 | 约 12 | 约 7 | 少 42% |

旧架构最差的一个查询：724 秒、100 步、145,463 个 token，最终失败；新架构同一个查询 141 秒、19 步、67,483 个 token，成功。

**他们总结的教训：**
- 每个工具都是你替模型做的一个决定；当模型足够强，限制它的推理反而成了负担。
- grep 有 50 年历史，仍然够用；很多自制工具只是在重新实现 Unix 已有的东西。
- 为你半年后会有的模型构建，不是为今天的。

**前提和限度（Vercel 自己写明的）：**
- **只有语义层本来就是好文档时才有效：** 命名一致、定义清楚。数据层一团糟时，给原始文件访问只会得到更快的错误查询。
- **样本只有 5 个查询**，不能当普遍结论引用；用的是一个模型。
- 不受限的 bash 需要沙箱。

**什么时候自定义工具仍然更好（这是推理）：** 需要认证或有副作用的操作、结果太大不能直接读、需要结构化校验的场景。

```mermaid
flowchart TD
  A["v1：17 个专用工具"] --> B["提示和检索补丁越堆越多"]
  B --> C["v2：沙箱加 bash"]
  C --> D["模型自己读语义层文件"]
  D --> E["5 个查询：快 3.5 倍"]
```

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools（2026-12-15 读）

</details>

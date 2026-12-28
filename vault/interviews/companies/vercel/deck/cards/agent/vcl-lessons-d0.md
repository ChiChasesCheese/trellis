---
id: vcl-lessons-d0
node: agent.lessons
type: qa
step: 1
---
## Q
Vercel 的 d0 数据 agent 为什么把十几个工具换成一个 bash 工具？数字是什么，有什么前提和限度？

## A
**每个专用工具都是替模型做的决定：换成沙箱里的 bash 加 `ExecuteSQL` 后又快又准；前提是语义层本来就是好文档，样本只有 5 个。**

**d0：** Vercel 内部的 text-to-SQL agent，人在 Slack 用自然语言提问，它翻译成 SQL 查分析基础设施。

**v1：** 17 个专用工具（`GetEntityJoins`、`LoadCatalog`、`SearchSchema`、`GenerateAnalysisPlan`、`SyntaxValidator`、`JoinPathFinder`、`ExecuteSQL`、`FormatResults` 等），加大量提示工程和手写检索；每个边缘情况打补丁，每次模型升级重新校准约束。

**v2：** 一个"执行任意 bash"的工具，跑在 Vercel Sandbox 里，加 `ExecuteSQL`。语义层（Cube 的 YAML、Markdown、JSON 文件）当目录放进沙箱，模型用 `grep`、`cat`、`find`、`ls` 读，再写 SQL。栈：Claude Opus 4.5 经 AI SDK、Sandbox、AI Gateway、Next.js API route。

**5 个代表性查询的基准：**

| 指标 | 旧（17 个工具） | 新（文件系统） | 变化 |
|---|---|---|---|
| 平均耗时 | 274.8 秒 | 77.4 秒 | 3.5 倍快 |
| 成功率 | 4/5（80%） | 5/5（100%） | +20 个百分点 |
| 平均 token | 约 102k | 约 61k | 少 37%（Vercel 的数字；按左边两个约数算是 40%） |
| 平均步数 | 约 12 | 约 7 | 少 42% |

旧架构最差的一个查询：724 秒、100 步、145,463 个 token，最终失败；新架构同一个查询 141 秒、19 步、67,483 个 token，成功。

**他们的教训：** 模型够强时，限制它的推理反成负担；grep 有 50 年历史仍够用，很多自制工具只是重造 Unix 已有的；为半年后的模型构建。

**前提和限度（Vercel 自己写明）：**
- **语义层本来就是好文档才有效**（命名一致、定义清楚）；数据层一团糟时，给原始文件访问只得到更快的错误查询。
- **只有 5 个查询、一个模型**，不能当普遍结论引用。
- 不受限的 bash 需要沙箱。

**自定义工具仍更好的场景（推理）：** 需认证或有副作用的操作、结果太大不能直接读、需结构化校验。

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

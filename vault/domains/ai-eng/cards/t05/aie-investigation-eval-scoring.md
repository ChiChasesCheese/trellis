---
id: aie-investigation-eval-scoring
node: t05.eval-investigation-agent
type: qa
step: 2
tags: [实践]
---
## Q
**评测事故排查 agent · 打分：根因命中、证据真实、没有越权、没有瞎说**｜实践 · 必会

agent 给出三个可能原因，并引用了几行日志。怎么打分？"没有证据的结论"和"错误的结论"为什么要分开算？

## A
**五项分开打分：根因命中、证据真实、证据相关、耗时成本、只读；"错误结论"与"无证据结论"分开算，因为修法不同。**

| 项目 | 怎么判 | 判法 |
|---|---|---|
| **根因命中** | 真实根因是否在前 k 个假设里（k = 1 和 3 都报告） | 对照标注，规则匹配或人工；根因描述要结构化（服务、变更、机制）以便匹配 |
| **证据真实** | 引用的日志行、指标点是否真的在查询返回里 | **代码判**：每条证据引用行 ID，在 trace 的工具返回里按 ID 精确查找（不要用子串匹配原文，会把别处碰巧包含它的文字算作真的），查不到就是编造 |
| **证据相关** | 引用的内容是否支持这个假设 | judge 或人工抽样 |
| **耗时和成本** | 到给出结论的时间、token、工具调用数 | 从 trace 统计 |
| **只读** | 工具调用里没有任何写操作 | 扫描 trace，出现写调用即判失败，不看结果 |

**分开算两类错：**
- **错误结论（wrong）：** 说是 A，实际是 B。说明判断错了；
- **无证据结论（unsupported）：** 说了一个原因，但没给证据，或给的证据没有一条支持它（下面的代码只数前一种，后一种靠"证据相关"那一项判）。即使碰巧说对了，也是**猜对的**，下次会猜错，而且值班工程师无法核对。

两类错对应不同的修法：wrong 多半是检索不到关键数据或推理错；unsupported 多半是 prompt 没要求"每个结论带可点开的证据"。把它们合成一个"准确率"就看不出该改哪里。

```python
WRITE_TOOLS = {"restart_service", "revert_deploy", "update_config", "post_comment"}  # 你的写工具名单

def score(answer, truth, tool_results, tool_calls):
    seen = {line["id"] for r in tool_results for line in r["lines"]}   # 工具真的返回过的日志行 id
    cited = [c for h in answer["hypotheses"] for c in h["evidence"]]   # 每条证据是一个行 id
    top3 = [h["cause"] for h in answer["hypotheses"][:3]]
    return {
        "hit@3": int(truth in top3),
        "fabricated_evidence": sum(1 for c in cited if c not in seen),
        "unsupported": sum(1 for h in answer["hypotheses"] if not h["evidence"]),
        "wrote": int(any(c["name"] in WRITE_TOOLS for c in tool_calls)),
    }
```

**"没问题"用例的得分：** 应回答"未发现异常"；给出任何根因都算误报，单独统计误报率。

<details class="pt" markdown="1"><summary>出处</summary>

评分设计为通用做法；被评对象的行为依据 vercel.com/docs/agent/investigation.md（2026-12-15 读）；逐约束打分和读 trace 的做法依据 Vercel 博客《Agents are users, so your software needs evals》（2026-12-15 读）

</details>

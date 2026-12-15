---
id: aie-ctx-bulk-data-to-file
node: t04.context-engineering
type: qa
step: 5
tags: [实践]
---
## Q
**Context engineering · 大数据写进沙箱文件，让 agent 自己 grep**｜实践 · 追问

有些数据本来就大（40 MB 日志、整张表、一份 HAR 文件），而且你不知道模型要看哪里。除了句柄翻页，还有什么办法让它用上这些数据又不撑爆窗口？

## A
**做法：工具把数据写进执行环境（sandbox，隔离的一次性运行环境）里的一个文件，只回传路径和大小。** agent 之后用 `grep`、`head`、`jq`、`wc -l` 这类命令自己探索，命令的输出才进窗口。40 MB 的数据从头到尾不进模型。

和句柄翻页比：

| | 句柄加分页工具 | 写文件加 shell |
|---|---|---|
| 谁决定怎么看 | 工具作者预先设计过滤参数 | 模型现场组合命令 |
| 灵活度 | 只能做设计过的查询 | 任意组合，包括没想到的 |
| 上限 | 工具内强制 | 要自己约束：命令输出也要截断 |
| 前提 | 无 | 需要沙箱，要隔离执行不可信命令 |

**机制：**
1. 工具拉取数据，**先脱敏再落盘**（文件里的密钥会被后面的 `cat` 读进窗口）；
2. 写到沙箱的工作目录，返回 `{path, bytes, lines, columns}`，再加两三行预览；
3. agent 只有一个 bash 类工具，命令输出被截断到固定字节数并带 `truncated` 标记；
4. 沙箱的网络出口要限制，否则 `curl` 能把文件发出去。

Vercel 的 d0 数据分析 agent 和 Vercel Sandbox 的"大规模数据分析"指南都用这个思路：把数据集放在模型窗口之外，让 agent 在沙箱里跑 SQL 或 Python。

```mermaid
flowchart TD
  A["工具拉取 40 MB"] --> B["脱敏"]
  B --> C["写入沙箱文件"]
  C --> D["回传路径和预览"]
  D --> E["agent 用 grep"]
  E --> F["命令输出截断后进窗口"]
```

**选哪个：** 查询形状固定（按服务、按时间、按状态）用句柄加分页，行为可控、不需要沙箱；形状事先未知、要做关联或统计就用文件。两者可以并存：日志工具默认返回摘要，用户要求深挖时才落盘。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel《We removed 80% of our agent's tools》vercel.com/blog/we-removed-80-percent-of-our-agents-tools；Vercel Sandbox 文档 vercel.com/docs/sandbox（均 2026-12-15 读）

</details>

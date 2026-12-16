---
id: vcl-lessons-filesystem-agents
node: agent.lessons
type: qa
step: 5
---
## Q
Vercel 为什么说知识型 agent 可以不用向量库，改用文件系统加 bash？它的局限是什么？

## A
**主张：** 用一个文件系统加一个 `bash` 工具，替代"向量库 + 分块流水线 + 嵌入模型 + 检索调参"。他们的销售通话摘要 agent，每次通话成本从约 $1.00 降到约 $0.25，输出质量还变好了（第一方说法，没给评测方法）。

**知识 agent 模板的机制：**
1. 在管理界面添加来源，存进 Postgres；
2. 一个 Vercel Workflow 把内容同步到一个快照仓库；
3. 提问时 Vercel Sandbox 加载这份快照；
4. agent 用 `bash` 和 `bash_batch` 工具执行 `grep`、`find`、`cat`；
5. 返回答案，可带引用。
- 一个复杂度路由把简单问题交给便宜模型、难题交给强模型（经 AI Gateway）。
- 一个管理 agent 调试这个 agent，工具是 `query_stats`、`query_errors`、`run_sql`、`chart`。

**他们对向量检索的批评：** 失败是静默的：agent 自信地返回错的分块，你无法追踪从问题到答案的路径；问题可能出在分块边界、嵌入模型或相似度阈值，三个都要调。文件系统检索的轨迹里是确切的命令：它执行了 `grep -r "pricing" docs/`，读了 `docs/plans/enterprise.md`，挑错了一节，你改文件或改搜索策略，调试几分钟能完成。

**没说的（要自己补充的反方）：**
- grep 需要对的关键词；同义词多的语料，语义检索仍有优势。
- 文件太多或结构太乱时怎么办；复述类问题的召回；把快照载入沙箱的延迟，公开资料没有数字。
- 日志这种高容量数据是用日志和指标 API 查询，不是转成文件。
- d0 同理：它之所以有效，是因为语义层本来就是好文档。

**怎么在面试里用：** 选检索方案看数据形态——结构化、有清晰命名的用文件和查询；非结构化、同义表达多的用语义检索；可以混合，不要把"用 bash"当成教条。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/build-knowledge-agents-without-embeddings；https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools（2026-12-15 读）

</details>

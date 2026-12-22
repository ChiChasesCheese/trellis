---
id: aie-old-answer-is-a-lead
node: t04.agent-state-memory-session-state-external-store
type: qa
step: 6
tags: [考点]
---
## Q
**Memory · 旧结论先核对，再使用**｜考点 · 必会

一个会查旧 session 的 agent 检索到两条结论：一条是昨天写的，一条是一年前写的。只按时间把新的排前面，能代替核对吗？

## A
**一句话：** 不能。新旧只说明写下的时间，不说明现在还对不对：昨天的结论可能已被今天的 commit 推翻，一年前的也可能仍成立。要看它依赖的代码和数据有没有变。

**为什么：**
- GitHub Copilot 的 memory 把每条事实和支持它的代码位置存在一起，使用前先对当前 branch 核对，对不上就存修正版。
- 40 个 Python 项目、Claude Code 和 Codex CLI 共 320 次运行（预印本）：说明文件和现有代码冲突时，90.1% 的选择跟了过期的文件；在用户级说明里加一句"以现有代码为准并指出冲突"，91.4% 跟了代码。
- STALE 基准测的是：后来的观察隐含推翻了旧记忆，agent 能不能改过来。最好的模型总准确率也只有 55.2%。

**做法：** 每条结论存 repo、commit、文件位置、query 和日期。复用前在只读副本里重读这些位置，标成三种之一，再写草稿：

| 标记 | 含义 |
|---|---|
| 仍成立 | 位置还在，内容没变 |
| 已变化 | 位置在，但内容变了 |
| 无法核对 | 位置找不到，或没有权限读 |

**反方：** GitHub 称 A/B 测试里 PR merge 率从 83% 到 90%，这是厂商自报，而且是整套 memory 的效果，不是核对这一步单独的效果。过期有多常见没有定论：一项研究里 23.0% 的 repo 至少有一处过期引用，但只占核实过的引用的 1.27%。

<details class="pt" markdown="1"><summary>出处</summary>

- https://github.blog/ai-and-ml/github-copilot/building-an-agentic-memory-system-for-github-copilot/
- https://arxiv.org/pdf/2610.30571 （过期说明文件压过代码）
- https://arxiv.org/html/2605.06527 （STALE）
- https://arxiv.org/html/2606.09090 （过期引用的比例）

</details>

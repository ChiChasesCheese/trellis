---
id: aie-approval-budget
node: t04.human-in-the-loop-approval-escalation
type: qa
step: 10
tags: [考点]
---
## Q
**Human-in-the-loop · 问得越多，人看得越少**｜考点 · 必会

团队把 agent 的每条命令都改成要人批准，想更安全。为什么反而可能更不安全？

## A
**一句话：** 绝大多数请求都无害，人很快学会直接点同意，危险的那条就混过去了。把无害的动作从权限上放开，只留少数重要的问，人才有精力看。

**数字（Anthropic 自报，auto mode 是它自己的产品功能）：**
- 用户批准约 97% 的 permission prompt（3 月同一家写的是 93%）；但 agent 给出一份完整计划时，用户会拒绝其中 39%。逐条点确认变成习惯动作，审一份计划才会认真看。
- 1,053 名付费测试者，在测试环境里干活；会话中途，一条提示被换成明显危险的命令（点同意也不会真执行）。人只拦下 13.6%，auto mode 的 classifier 拦下 89%。测试者在会话开头约拦下 17%，看过 50 条以上提示后降到约 5%。

**做法：** 查询阶段完全不问，靠只读权限兜底。只在一个地方要人点：草稿发出之前，同屏给出全文、来源和收件人。

**反方：**
- 数字来自推出 auto mode 的厂商，测试者不是在自己的代码库里干活。
- classifier 也会漏：3 月自报，对 52 个真实的越界动作漏掉约 17%；8 月自报，在 Apollo Research 的合成攻击集上漏 7%，厂商自己说这不能当真实流量的漏检率。两个集合不同，不能直接比。它是一层防护，不是边界。

<details class="pt" markdown="1"><summary>出处</summary>

- https://claude.com/blog/auto-mode-default-in-claude-code
- https://anthropic.com/engineering/claude-code-auto-mode
- https://anthropic.com/engineering/how-we-contain-claude

</details>

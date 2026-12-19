---
id: cc-round-formats-ai-take-home-defence
node: round.formats
type: qa
step: 7
---
## Q
An AI-engineering take-home has a deadline of days and is followed by a 45 to 90 minute walkthrough. In what order do you work, and how do you prepare for the walkthrough?

## A
**Evals first, then a clean core, then a defence you can give from memory.** Published reports describe a deadline of 2 to 7 days, about 2 to 4 hours of actual work, then a defence that "is often more important than the code itself". It is a reported pattern, not every company's rule.

```mermaid
flowchart TD
  A["clarify scope"] --> B["eval harness"]
  B --> C["core logic"]
  C --> D["tests + config"]
  D --> E["README + numbers"]
  E --> F["rehearse defence"]
```

1. **Clarifying questions first.** Then double your time estimate.
2. **Eval harness before the main logic.** "Doesn't start with evals" is named a red flag, and ignoring evaluation of AI output the biggest differentiator. Five to ten labelled cases and a pass or fail script is enough to start.
3. **A clean core:** no dead code, no dependency you cannot justify; model, chunk size and thresholds configurable.
4. **Tests** that go red when the logic breaks.
5. **Cost and latency measured** on your eval set: tokens and price per request, p50 and p95.

**Defence questions, two sentences each:** why this design and not the obvious alternative; what your eval does not cover; what breaks at ten times the traffic and which number shows it first; what you left out and why.

**Staff level.**
- The time-box is a ceiling. Stop when the core, the eval script and the README are done and list what you cut; over-building reads as poor scoping.
- Ask whether AI tools are allowed. In the reported set only one company says so explicitly and none bans AI for take-homes; most are silent.

## Q zh
AI 工程的 take-home 有几天的期限，之后是 45 到 90 分钟的讲解。按什么顺序做，怎么准备讲解？

## A zh
**先做评测，再做干净的核心，再准备能凭记忆讲下来的答辩。** 公开的报告描述的是：期限 2 到 7 天，实际工作约 2 到 4 小时，之后的答辩"往往比代码本身更重要"。这是报告出来的规律，不是每家公司的规则。

```mermaid
flowchart TD
  A["clarify scope"] --> B["eval harness"]
  B --> C["core logic"]
  C --> D["tests + config"]
  D --> E["README + numbers"]
  E --> F["rehearse defence"]
```

1. **先问澄清问题。** 然后把时间估计翻倍。
2. **先写评测，再写主逻辑。** "不是从评测开始"被当作红旗，不评估 AI 输出被称为最大的区分点。五到十个带标注的用例加一个通过/失败脚本就够开头。
3. **干净的核心：** 没有死代码，没有说不清理由的依赖；模型、chunk 大小、阈值可配置。
4. **测试**：逻辑坏了就变红。
5. **成本与延迟**在你的评测集上测：每次请求的 token 与价格、p50 与 p95。

**答辩问题，各两句话：** 为什么这样设计而不是显而易见的另一种；你的评测没覆盖什么；流量涨到十倍什么会坏、哪个数字最先显示；你略掉了什么、为什么。

**Staff 层。**
- 时间盒是上限。核心、评测脚本和 README 做完就停，列出砍掉的内容；过度实现读起来是范围控制差。
- 问清能不能用 AI 工具。报告的那批里只有一家明说允许，没有一家禁止，多数没提。

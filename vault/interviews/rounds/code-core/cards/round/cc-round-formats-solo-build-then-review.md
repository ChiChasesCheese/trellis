---
id: cc-round-formats-solo-build-then-review
node: round.formats
type: qa
---
## Q
The round is 60 minutes of building alone, then 30 minutes of review with the interviewer. Nobody answers your questions during the hour. Give a minute budget, what you keep writing as you go, and what you say in the review when asked what breaks at scale.

## A
**Spend the hour on a running core by minute 35, and keep a limits list as you type; the review then reads your judgement instead of guessing it.**

| Minutes | Do | Done when |
|---|---|---|
| 0–5 | Write assumptions and 8 tests | tests fail, nothing else exists |
| 5–35 | Core path end to end | the main test passes |
| 35–50 | Remaining tests, edge cases | all pass, no half feature |
| 50–60 | Header comment, cleanup | someone else can run it |

```mermaid
flowchart TD
    A[0-5 tests first] --> B[5-35 core runs]
    B --> C{core green}
    C -->|yes| D[35-50 edges]
    C -->|no| E[cut scope]
    E --> B
    D --> F[50-60 notes]
```

- **No one to ask**: each ambiguity gets a one-line comment, the choice made, and a test that pins it. A reviewer disagreeing with a choice sees it was deliberate
- **Limits list**: every time you take a shortcut (in-memory only, one lock, O(n) scan), add a line to the header comment: what breaks, at what size, what you would change. Ten lines written while coding take two minutes; recalling them in review takes longer and misses half
- **Never polish an unfinished core**: if the main test is red at minute 35, drop the extra feature, not the test
- **Review script**: for each choice say what you chose between, what it costs, and when it flips. "What breaks at scale" is answered by reading the limits list in order, then naming the first one to fail and the number where it does

## Q zh
这一轮是 60 分钟独自写，再和面试官做 30 分钟评审，写的时候没有人回答问题。给出一个分钟预算、边写边记什么，以及评审里被问"规模大了什么会坏"时怎么答。

## A zh
**第 35 分钟前让核心跑通，边写边记一张"局限清单"；评审时对方读到的是你的判断，而不是靠猜。**

| 分钟 | 做什么 | 完成标志 |
|---|---|---|
| 0–5 | 写假设和 8 条测试 | 测试全红，别的还没有 |
| 5–35 | 核心路径端到端 | 主测试通过 |
| 35–50 | 补测试和边界 | 全绿，没有半截功能 |
| 50–60 | 头部注释，收尾 | 别人能直接运行 |

- **没人可问**：每个歧义写一行注释，说明选了什么，再配一条钉住它的测试。评审人不同意时，能看出这是有意的选择
- **局限清单**：每走一次捷径（只在内存里、一把锁、O(n) 扫描），就在头部注释加一行：什么会坏、到多大会坏、会怎么改。写代码时顺手写十行只要两分钟，评审时回忆既慢又会漏一半
- **核心没跑通不要打磨**：第 35 分钟主测试还是红的，就砍掉额外功能，不要砍测试
- **评审话术**：每个选择说清在哪几个之间选、代价是什么、什么时候会反过来。"规模大了什么会坏"就按局限清单从上往下读，点出最先出问题的那条和出问题的数字

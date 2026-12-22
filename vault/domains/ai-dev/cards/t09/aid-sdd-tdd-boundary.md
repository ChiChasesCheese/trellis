---
id: aid-sdd-tdd-boundary
node: t09.sdd-tdd
type: qa
step: 2
tags: [追问]
---
## Q
**SDD 的边界 · 强制 TDD｜追问 · 必会**

Superpowers（完整方法论 plugin）强制 TDD（test-driven development，先写测试再写实现）：你说"先实现看看"它拒绝，源码动一行就不让提交。这是不是过度设计？

## A
**要分场景：**

| 场景 | 判断 |
|---|---|
| 生产代码：要上线、要给人用、要被同事接手 | 合理，短期烦、长期省 |
| 原型：周末 hack 的 demo，三天后就删 | 过度，TDD 是浪费 |

原型怎么办：切回不带 Superpowers 的 Claude Code 做 demo，要生产化再切回来。作者指出它没有官方的"暂时退出 TDD"开关，希望以后加上。

**真正的价值是敢改代码：**

| | 没测试 | 有测试 |
|---|---|---|
| 看到一个烂函数 | 怕改了某个隐藏调用方就炸，不敢动 | 先确认有覆盖，放手改，红了就回滚 |
| 结果 | 代码越积越烂，大家绕着走 | 每一步都有反馈 |

所以 TDD 强制的价值不在覆盖率数字，在**心理安全感的预先投资**：前两周不爽，换来之后所有改动的从容。

**不丢掉的底层习惯：** 动手前先停 30 秒，打开 specs 文件夹，手痒时先写四个二级标题。spec 在 git，change 在 archive，讨论在 sessions；三个月后深夜出 bug，这些就是答案。

<details class="pt" markdown="1"><summary>出处</summary>

week4/advance/01-Superpowers的强制TDD是不是过度设计.md；week4/advance/05-四周下来你真正带走的是什么.md

</details>

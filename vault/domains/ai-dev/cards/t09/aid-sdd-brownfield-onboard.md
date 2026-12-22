---
id: aid-sdd-brownfield-onboard
node: t09.openspec-change-delta-spec
type: qa
step: 4
tags: [追问]
---
## Q
**OpenSpec · 老项目怎么补 spec｜追问 · 必会**

公司有个跑了两三年的老项目，十万行代码，没有 spec，原作者已经走了。想引入 SDD，第一周做什么？

## A
**不要先花两周补全套 spec。** 补的过程里代码已经改了三次；补出来的内容一半是你臆想的"应该这样"，一半是反推的"现在就是这样"，两边打架，最后得出假结论"SDD 不适合老项目"。

**做法：改哪里，spec 就补到哪里。**

| 场景 | 补什么 |
|---|---|
| 这次要改登录模块 | 给登录写一份 spec：**现在的行为** + 这次要改成什么 |
| 下周改支付 | 给支付补一份 |
| 修某个 bug | 给涉及的两个函数补 |

半年后，频繁改动的核心模块自然都有了新鲜的 spec；一年没人碰的边缘模块没有，也不要紧。20% 的代码承受 80% 的改动，只补这 20%。

**`/opsx:onboard`：** 指定一个目录，它读代码，反推出 baseline spec。baseline 描述**当前行为**，不是理想中的样子，这样改动才有清楚的起点。

```mermaid
flowchart TD
  A["要改的模块"] --> B["onboard 反推"]
  B --> C["写本次 change"]
  C --> D["改代码"]
```

<details class="pt" markdown="1"><summary>出处</summary>

week1/advance/03-老项目逆向策略.md；week2/advance/01-OpenSpec命令优先级.md

</details>

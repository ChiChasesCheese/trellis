---
id: car-in-google-committee-ranking
node: t09.promotion-in-practice
type: qa
step: 2
tags: [内幕]
---
## Q
**Promotion committee · 按名额排名，不是过线**｜内幕 · C

你的晋升材料写得足够好，为什么还可能被拒？委员会拿到材料以后到底在比什么？

## A
**结论：** 据几位匿名的前 Google 人说，委员会拿一批同级别材料排序，再按名额目标切线；比的是你在这批里的位置，不是你够不够。

**数字：**
- cletus（自称前 Google/Facebook，HN，2022-04-07）：每个委员会拿到约 10–15 份同级别材料，排序后分成「升 / 不升 / 边缘」，边缘组的大小用来凑目标。
- 同一条评论：L3→L4 和 L4→L5 早已不进委员会，由各组织按目标比例自行决定；L5→L6 积压多年。
- amaks（HN，2013-11-12）：委员会结果会为了贴合晋升预算被调整。
- CNBC（2022-05-06）转述 GRAD 文件：晋升主要由管理层决定，取消了要求上级和同事写评语的冗长晋升材料，员工仍可一年申请两次。

```mermaid
flowchart TD
  A["10–15 份<br/>同级材料"] --> B["排序"]
  B --> C["升"]
  B --> D["边缘<br/>凑名额"]
  B --> E["不升"]
```

**机制：** 名额是预算量，委员会的任务变成把每个人排在名额线的哪一侧，「你够不够」被「你和同批比如何」替代。

**怎么用：** 想知道这一轮能不能冲，先问经理两件事：这一轮你们组织这个级别大约有几个名额，谁排在你前面。没有名额就别在这一轮烧大项目。

**边界：** 三条评论都是匿名，方向一致、细节不同（tytso 2012 年说过委员会是高一两级的同行，2022 年起的说法是管理层）。Google 没有公开过这些数字。只适用 SWE 的 L5→L6 附近。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C：HN 评论 cletus、amaks；https://hn.algolia.com/api/v1/search?query=promotion%20committee&tags=comment ；CNBC 2022-05-06 https://www.cnbc.com/2022/05/06/google-says-its-raising-employee-pay-in-performance-review-revamp.html 。另有一条 2025-01-27 的 HN 评论在检索里没找到，不作证据。

</details>

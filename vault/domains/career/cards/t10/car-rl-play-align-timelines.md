---
id: car-rl-play-align-timelines
node: t10.competing-offers-leverage
type: qa
step: 20
tags: [禁区]
---
## Q
**Interview timeline · 从最慢的一家倒推**｜禁区 · 灰色 · C

同时在面 Google、Amazon 和两家小一点的公司。怎么排节奏，才不会「快的 offer 先到期，慢的还在匹配」？

## A
**结论：** 先启动最慢的公司，再启动快的，让各家的 offer 窗口落在同一段时间；全程合法，风险是节奏失控，不是诚信。

**步骤：**
1. 列出每家最慢的阶段：Google、Meta 是团队匹配（team match，面试通过后找用人团队的环节，可拖数周到数月）；Amazon 是 loop 后的 debrief（通常几天到一周）；Microsoft、Apple、Nvidia 由各团队自己安排。
2. 先启动最慢的（Google、Meta 的团队匹配），第一周就告诉 recruiter：「I'd like to move into team match as soon as possible.」
3. 2–3 周后再启动较快的公司，让它们 1–2 周的 offer 窗口落在慢公司匹配结束前后。
4. 每轮 loop 结束当天问：「What are the next steps, and when should I expect to hear back?」日期记进表格。
5. 任何一家进入 offer 阶段，立即把时间线更新发给其余各家（话术见 `car-rl-play-recruiter-truths`），不要等签字。
6. 面试日别塞满：每场后留 2–3 天复盘补刷，否则多家并行时准备深度会掉。

```mermaid
flowchart TD
  A["列各家最慢阶段"] --> B["先启动<br/>Google/Meta"]
  B --> C["2–3 周后<br/>启动快的公司"]
  C --> D["记下每家<br/>预计出结果日"]
  D --> E["出 offer 即<br/>更新其余各家"]
```

**依据：** 做法来自 Pragmatic Engineer、Blind、levels.fyi 上的常见说法，没有可靠的比例数据；匹配耗时见本仓库 wave-2 招聘与定级文件的第 6、7 条（二手整理，未读各公司原文）。检查日期 2026-11-29。不是法律意见。

**越界：** 为压缩时间谎称有并不存在的流程或截止日，见 `car-rl-play-recruiter-truths`。

**边界：** 匹配耗时因团队和季节而异；没有「这样排能提高成功率」的数据；失败的情形是快的 offer 过期，只能放弃一边。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C：本仓库 `research/domains/career/redlines/wave2-playbooks.md` 第 1 条；`getting-hired.md` 第 3 条；`insider/wave2-hiring-leveling.md` 第 6、7、16 条

</details>

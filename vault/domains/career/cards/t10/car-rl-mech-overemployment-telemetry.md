---
id: car-rl-mech-overemployment-telemetry
node: t10.overemployment
type: qa
step: 30
tags: [禁区]
---
## Q
**Overlap detection · 设备数据和会议规律能暴露第二份全职吗**｜禁区 · 红线 · D／B

公司有 DLP（数据防泄漏）和员工监控软件。它们能看出你在做另一份全职吗？

## A
**结论：** 公开的检测说法几乎都来自监控软件厂商的博客；DLP 本身看不到「没有数据外泄的第二份工作」，真正抓到人的案例多来自人与人之间的信息互通。

**别人在干啥：** Soham Parekh 一案（2025-07，Fortune、NBC、TechCrunch、BI，案情见 `car-rl-parekh-moonlighting`）：Playground AI 的 CEO Suhail Doshi 公开说他同时在 3–4 家创业公司；他说自己在美国，Doshi 用 IP 日志器发现在孟买；几位创始人对口径，Synthesia 说被解雇的部分原因是怀疑他有别的工作；有创始人从 GitHub 活动和「病假」日期里发现不对。他自述 2022 年起因经济压力开始，最多同时四份；其他报道说五六份，追踪网站说 19 到 34 份（未证实）。

**怎么运作：** 厂商博客（Time Doctor、HiveDesk 等，2026）列的信号，都没有独立验证：
- 键盘鼠标记录显示两台设备的工时重叠；
- 视频会议里同一时间反复缺席或取消；
- IT 安全工具标出登录地点不一致、个人设备同时登公司账号；
- 截屏缺口、闲置、锁屏。

Cloud Security Alliance 转载的 Above Security 文章说：占用公司工时做第二份全职「没有数据移动」，所以不会触发 DLP。Proofpoint、CrowdStrike、DTEX 的页面都没提副业检测；CrowdStrike 的内部风险页面把 HR 事件（Workday 的离职事件）接进来，说明 HR 数据是更自然的钩子，但它没说涵盖第二份工作。

```mermaid
flowchart TD
  A["设备时长重叠"] --> E["怀疑第二份工作"]
  B["会议反复缺席"] --> E
  C["登录地点不符"] --> E
  D["同行对口径"] --> E
```

**公司怎么查：** 其他公开案例：Metrickal 的联合创始人用跟踪软件，加上一名秘鲁员工开始拒绝平常会接的班次，才起疑并解雇（Bored Panda 转述，D）。Google 对朝鲜工人的建议里也有对鼠标抖动软件的监控（见 `car-rl-mech-dprk-device-telemetry`）。刷卡数据的用法：Amazon 把刷卡时长做进 RTO 看板（见 `car-rl-rto-badge-data`）。

**案例与后果：** Parekh 在曝光后被多家公司解雇，之后进了新公司；无诉讼。

**正路：** 合法做法：看公司政策、书面申请、避开同行业客户；为了收入的话，晋升和跳槽是更便宜的路径。

**边界：** 监控软件的博客是厂商营销，没有独立验证；「DLP 看不到」来自一篇安全厂商文章；Parekh 一案的数字多为他人转述或自述。

<details class="pt" markdown="1"><summary>出处</summary>

证据 D（厂商博客）／B（Parekh 案媒体报道）：Fortune 2025-07-04 https://fortune.com/2025/07/04/soham-parekh-engineer-multiple-jobs-suhail-doshi/ ；NBC https://www.nbcnews.com/tech/internet/man-goes-viral-working-four-startups-time-rcna216890 ；Time Doctor https://www.timedoctor.com/blog/overemployed/ ；CSA https://cloudsecurityalliance.org/articles/dlp-and-ueba-are-asking-the-wrong-insider-risk-questions ；CrowdStrike https://www.crowdstrike.com/en-us/blog/exposing-insider-threats-through-data-protection-identity-hr-context/ ；Bored Panda https://boredpanda.com/boss-defends-firing-remote-employee-catching-working-second-job

</details>

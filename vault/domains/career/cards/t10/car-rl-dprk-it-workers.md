---
id: car-rl-dprk-it-workers
node: t10.fake-identities-proxy-interviews
type: qa
step: 1
tags: [禁区]
---
## Q
**North Korean IT workers · 朝鲜 IT 工人**｜禁区 · 红线 · A

听说有人用别人的身份在美国公司拿远程工作。这是传闻，还是已经有刑事案？

## A
**结论：** 是真实的联邦刑事案：用盗用或买来的美国身份拿远程工作，已是大公司的现实问题。

**别人在干啥：**
- DOJ 2025-06-30 新闻稿：14 个州 21 处场所搜出约 137 台笔记本；马萨诸塞州地区法院起诉 Zhenxing "Danny" Wang 等；乔治亚州北区起诉 4 名朝鲜籍人员，指控电汇欺诈和洗钱；至少 100 家美国公司受害，损失至少 300 万美元；一家加州国防承包商的 ITAR（国际武器贸易条例）管控数据被访问；一家亚特兰大区块链公司被盗超过 90 万美元虚拟币。
- 2026-09-21 至 25 日「Lonestar Roundup」行动：德克萨斯州取缔 40 多个「笔记本农场」，起诉 14 人（The Hacker News 列了 12 个名字，原文未解释差距），扣押约 187 台电脑，两名美国人被捕，涉及 70 多家美国公司，约 300 万美元收入。

**怎么运作：** DOJ 文件描述的链条是：身份 → 美国协助者收笔记本 → 远程接入 → 工资打进协助者账户 → 转出境，每一环有数字：
- 身份：Chapman 案（DOJ 2025-07-24）涉及 68 个被盗美国人身份，被利用的公司 309 家（含《财富》500 强）；马萨诸塞州案（2025-06-30，指控内容，被告推定无罪）称侵害了 80 多名美国人的身份；佐治亚州案里提交给雇主的证件混合了真实被盗信息和伪造信息。
- 笔记本：协助者在家收公司发的笔记本，让雇主以为员工在美国；Chapman 2023-10 被搜查时有 90 多台，每台都有标明公司和对应身份的笔记；另有 49 台寄往海外，包括中朝边境的一座城市。
- 远程接入：笔记本接 KVM 开关，境外人员可控制机器；2025-06 的行动在 14 州 21 处搜到约 137 台。
- 工资：公司把工资直接存进协助者的美国账户；大量收入以被盗或借用的身份向 IRS 和社保局申报；协助者还开了空壳公司（Hopana Tech LLC、Tony WKJ LLC、Independent Lab LLC），配网站和银行账户，使工作看起来合法；五名美国协助者合计至少拿到 69.6 万美元，资金之后转往境外。
- 加密货币：佐治亚案被告被指控盗走约 17.5 万和 74 万美元虚拟币，经 Tornado Cash 混币后进入用化名开的交易所账户。
- Chapman 案总计非法收入超过 1700 万美元，没收 284,555.92 美元，判 102 个月（法官 Moss）。

DOJ 页面没有逐一说明侦破是怎么开始的；Chapman 案由 FBI Phoenix 和 IRS-CI 调查，「IRS 收到不属于本人的收入」这条线索后来出现在 FBI 对个人的提醒里（见 `car-rl-mech-fbi-psa-indicators`）。法律基础：电信欺诈共谋、加重身份盗窃、洗钱共谋（Chapman）；电汇欺诈和洗钱（佐治亚案）。

**公司怎么查：** 新闻稿列的红旗：盗用或编造身份、别名邮箱、虚假公司网站、企业笔记本被寄到美国居民住址再远程访问（常用 KVM，即远程键鼠切换器）、代理电脑、数据勒索。CrowdStrike（经 The Hacker News 转述）补充了更多红旗：收货地址的临时变更、借助劳务外包公司、视频环节的设备异常（具体手法不展开）。

**案例与后果：** 量刑见 `car-rl-laptop-farm-sentence`。Kejia Wang 和 Zhenxing Wang 在 2026-04-15 被判刑（该套案涉及 80 多个被盗美国身份；刑期没读到）。

**正路：** 你是真人，所以只需明白：公司现在要你开摄像头、出示证件、做一轮线下面试，是常态，不是针对你。

**边界：** DOJ 正文写 14 州 137 台，摘要行写 16 州、29 个农场、约 200 台，两者不一致；Lonestar 的 14 人与 12 个名字不一致。

<details class="pt" markdown="1"><summary>出处</summary>

证据 A：DOJ 2025-07-24 https://www.justice.gov/opa/pr/arizona-woman-sentenced-17m-information-technology-worker-fraud-scheme-generated-revenue ；DOJ 2025-06-30 https://www.justice.gov/opa/pr/justice-department-announces-coordinated-nationwide-actions-combat-north-korean-remote ；The Hacker News 2026-10 https://thehackernews.com/2026/10/us-shuts-down-over-40-laptop-farms.html ；DOJ 联合行动发布 https://justice.gov/opa/pr/justice-department-announces-coordinated-actions-combat-north-korean-remote-it-worker

</details>

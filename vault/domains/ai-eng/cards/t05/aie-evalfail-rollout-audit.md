---
id: aie-evalfail-rollout-audit
node: t05.eval-run-failure-classification
type: qa
step: 3
tags: [考点]
---
## Q
**Eval 失败归类 · 一次评测跑完后的 rollout 审计四步**｜讲解 · 必会

一轮评测的几百条 rollout（agent 完整做一遍任务的记录）跑完了，分数出来之前你还要审计什么？

## A
**一句话：** 分数只是 verifier 的输出，不是事实；公开做法是对每条 rollout 逐条过四关：防作弊、超时与基础设施失败的分类、token 下限、评分器有效性，过不了的不进分数。

**一家数据公司公开的做法。** Mercor 工程团队在 2026-08-11 的 SWE-Marathon-Ext 文章里写，他们审计了 288 条 rollout，分四步：anti-cheat checks，"timeout versus infrastructure-failure classification"，"token-floor sanity"，grader validity。文章给出了四步的名称；下面每一步"查什么"是按这个名称做的通用解释，不是该文的细节。

```mermaid
flowchart TD
  A["288 条 rollout"] --> B["防作弊"]
  B --> C["超时 或 基础设施失败"]
  C --> D["token 下限"]
  D --> E["评分器有效性"]
  E --> F["进入分数"]
```

| 步骤 | 它抓什么 | 怎么查 |
|---|---|---|
| 防作弊 | 读测试、改验证器、查答案 | 扫轨迹里的文件访问和网络请求 |
| 分类 | 把基础设施失败从分数里拿掉 | 查每条 rollout 的退出原因（封闭列表，agent 失败与基础设施失败各有各的值） |
| 下限 | 没真试就结束的 rollout | token 或步数远低于同任务的正常值 |
| 评分器 | verifier 本身判错 | 抽样人工复核判决 |

**每一步的机制。**
- **防作弊：** 作弊的 rollout 拿到高分，不扣掉就污染分数。查的是 agent 有没有去读测试目录、有没有改动验证器或种子数据、有没有访问不该访问的网络地址；这些在轨迹里有记录，机器可以先筛，人看被标记的。
- **超时与基础设施失败：** 靠每条 rollout 记录的退出原因分类（封闭列表，分类是查表）。审计里再抽查：被标成基础设施失败的 rollout 是不是真的没有 agent 的责任。
- **token 下限（token-floor sanity）：** 一条 rollout 只用了很少的 token 就结束，通常是 agent 一上来就放弃或在第一步报错，没有真正尝试；它的 0 分不能说明"模型做不出来"。做法：对每个任务用该任务通过 rollout 的 token 中位数，低于它的一个比例（如 10%，示意）就标记，人看标记的轨迹再决定它算 agent 失败还是无效运行。
- **评分器有效性：** 抽一些 verifier 判通过和判失败的 rollout，人工读轨迹和最终状态，看判决对不对；错判率高的任务要修或下线：评分器错判的 rollout 不能进分数。

**为什么是四步。** 四步抓四类不同的问题（agent 作弊、平台故障、agent 没尝试、verifier 判错），不能互相替代；只看总分，四类都混进了"模型能力"。机器覆盖全部 rollout，人只读被标记的。

**Staff 层：**
- 审计要在出报告前做，并且留下"每一步剔除了多少条、原因"的计数表；一份剔除了 40% rollout 的结果，读者必须知道。
- 剔除不能偏向某个变体：若被标记的 rollout 集中在一个变体上，先查是不是那个变体的 scaffold 触发了基础设施问题。

<details class="pt" markdown="1"><summary>追问</summary>

- **token 下限的阈值怎么定？** 用该任务通过 rollout 的分布，不用全局常数；有些任务天生只需要几步。阈值要在已人工标过的样本上量过召回再用。
- **被剔除的 rollout 怎么体现在交付的分数里？** 写明总数、剔除数和各步原因，分数同时给"含"和"不含"剔除的两个版本，差距大就要解释。

</details>

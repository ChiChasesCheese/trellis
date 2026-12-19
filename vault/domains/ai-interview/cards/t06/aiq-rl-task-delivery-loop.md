---
id: aiq-rl-task-delivery-loop
node: t06.rl-llm-pipeline
type: qa
step: 2
tags: [面试题]
---
## Q
**Agentic RL · 任务交付后的 rollout 循环**｜面试题 · 必会

一个评测或训练任务交付之后，会发生什么？rollout 是什么？为什么实验室要用容器跑它？

## A
**一句话：** 任务被放进 RL 循环：policy（被训练的 LLM）在加速器上生成动作，动作在隔离的 CPU sandbox 里执行，环境返回观察，最后 verifier（把最终状态变成 reward 的检查程序，比如跑测试）给出 reward。从初始状态走到 reward 的这一整次尝试，叫一个 rollout。

```mermaid
flowchart TD
  A[Policy on GPU] --> B[生成动作]
  B --> C[Sandbox 执行]
  C --> D[观察结果]
  D --> B
  C --> E[Verifier 打分]
  E --> F[Reward 更新 policy]
```

**和单轮 RL 的区别：** 前面讲的 RL 是一问一答。这里一个 rollout 有很多轮「生成动作、执行、读结果」，每一步都改变环境（写文件、跑命令），所以环境必须能保存状态，reward 只在结束时由最终状态算出。

**一个任务跑一组 rollout：** Google Cloud 2026-09-29 的博文说，agentic RL 常对每个任务跑 4、8 或 16 次 rollout。训练时同一任务这一组的 reward 在组内互相比较（GRPO 的做法）。单次成败太噪，一组才有对比。

**同步 step 等最慢的：** 同步训练要等这一批 rollout 全部拿到 reward 才更新。sandbox 启动慢，GPU 就空转。该文（厂商对自家产品的测试）：基线平均 44 到 85 秒启动，最坏 7.5 分钟，即 450 秒，是平均的 5 到 10 倍。step 时间由最坏的一个决定，所以优化的是尾部，不是平均。

**为什么用容器：**
- 代码是模型生成的，不可信：可能删文件、联网。
- 每个 rollout 必须从同一个干净状态开始，否则上一个留下的文件或 git 历史会泄给下一个，reward 就不可比。
- 每个任务要自己的镜像（仓库加依赖），并行量大：该文测试用的一个公开数据集有 4,578 个镜像，每个跑 4 次，就是 4,578 × 4 = 18,312 个 sandbox 同时存在。

**Staff 层：**
- **RL 环境和 eval 是同一个任务包**（instruction、容器、verifier）。区别在 reward 去哪：eval 只报分；RL 把 reward 喂回去改 policy。所以 verifier 有漏洞时，eval 只是误判，RL 会把漏洞学成习惯。
- reward 只看最终状态（outcome reward）：测试过了给 1，没过给 0，便宜且全自动。一步步打分的 process reward 要步骤标注，贵。
- 加速器贵、CPU 便宜：预热 sandbox 是拿便宜的 CPU 时间换昂贵的 GPU 空闲时间。

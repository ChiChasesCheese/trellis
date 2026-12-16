---
id: vcl-sbx-say-what-you-know
node: stack.sandbox
type: qa
step: 7
---
## Q
面试里被问"你对 Vercel Sandbox 具体了解什么"，怎么答？

## A
**口述顺序：**
1. 每个 sandbox 是一台 Firecracker microVM，有独立内核，里面有 root 和 `sudo`，能跑 Docker、FUSE、VPN。和容器的区别：容器共享宿主内核。
2. 接入：JS 的 `@vercel/sandbox`、Python 的 `vercel-sandbox`（async）、CLI `sandbox`；认证用 Vercel OIDC token 或 access token。
3. 状态：默认持久，停止时自动快照、下一次调用自动恢复；快照默认最后一次使用 30 天后过期；Drives 做独立于 sandbox 的持久存储，最多挂 4 个。
4. 限制与计费：默认超时 5 分钟，最长 session 45 分钟（Hobby）或 24 小时（Pro 与 Enterprise）；Pro 最多 8 vCPU，2 GB 每 vCPU；并发 10,000；创建速率从 150 vCPU/分钟逐步爬到 5,000；按 Active CPU（不含等待 LLM 的时间）加分配内存计费。
5. 网络：默认放行出站，可以切 `deny-all` 或自定义允许名单；凭据注入让密钥留在沙箱外。
6. 安全：Vercel 办过 100 万美元公开挑战，两周 1,285 份报告，发现一个内核零日，没有客户数据泄露；公开承认同机共享硬件的时序隐蔽信道。
7. 区域 19 个，默认 `iad1`；还有 tags、生命周期 webhook、Secure Compute、多 agent 的 Linux 用户隔离。

**追问与一句话回答：**
- **为什么 agent 要用 microVM 而不是容器？** 模型生成的代码和 prompt injection 都不可信，需要内核级边界；容器共享内核，逃逸风险更高。
- **microVM 就够安全了吗？** 不够，还要出站控制。隔离只管进程碰不到宿主，不管它把数据发给谁。
- **公开资料没说的：** Hive 内部实现、具体的预热池，以及 Vercel Agent 用什么规格的 sandbox。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox；https://vercel.com/docs/sandbox/concepts/security；https://vercel.com/docs/sandbox/pricing（2026-12-15 读）

</details>

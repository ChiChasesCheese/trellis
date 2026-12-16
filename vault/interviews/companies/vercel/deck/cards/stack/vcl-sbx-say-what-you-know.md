---
id: vcl-sbx-say-what-you-know
node: stack.sandbox
type: qa
step: 7
---
## Q
面试里被问"你对 Vercel Sandbox 具体了解什么"，怎么答？

## A
**每个 sandbox 是带独立内核的 Firecracker microVM，状态默认持久，网络靠出站防火墙和凭据注入收口；有公开的挑战结果，也有公开承认的残余风险。**
1. Firecracker microVM，独立内核，有 root 和 `sudo`，能跑 Docker、FUSE、VPN；容器则共享宿主内核。
2. 接入：JS `@vercel/sandbox`、Python `vercel-sandbox`（async）、CLI `sandbox`；认证用 Vercel OIDC token 或 access token。
3. 状态：默认持久，停止时自动快照、下次调用自动恢复；快照默认最后一次使用 30 天后过期；Drives 是独立于 sandbox 的持久存储，最多挂 4 个。
4. 限制与计费：默认超时 5 分钟，最长 session 45 分钟（Hobby）或 24 小时（Pro 与 Enterprise）；Pro 最多 8 vCPU、2 GB 每 vCPU，并发 10,000，创建速率从 150 爬到 5,000 vCPU/分钟；按 Active CPU（不含等 LLM）加分配内存计费。
5. 网络：默认放行出站，可切 `deny-all` 或自定义允许名单；凭据注入让密钥留在沙箱外。
6. 安全：100 万美元公开挑战，两周 1,285 份报告，一个内核零日，无客户数据泄露；承认同机共享硬件的时序隐蔽信道。
7. 区域 19 个，默认 `iad1`；另有 tags、生命周期 webhook、Secure Compute、多 agent 的 Linux 用户隔离。

**追问：**
- **为什么 microVM 不用容器？** 模型生成的代码和 prompt injection 不可信，需要内核级边界；容器共享内核，逃逸风险更高。
- **microVM 够安全吗？** 不够，还要出站控制：隔离只管进程碰不到宿主，不管它把数据发给谁。
- **公开资料没说：** Hive 内部实现、预热池、Vercel Agent 用什么规格的 sandbox。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox；https://vercel.com/docs/sandbox/concepts/security；https://vercel.com/docs/sandbox/pricing（2026-12-15 读）

</details>

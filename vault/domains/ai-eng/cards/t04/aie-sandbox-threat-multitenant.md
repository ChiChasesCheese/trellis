---
id: aie-sandbox-threat-multitenant
node: t04.agent-sandbox-execution-environment.threat-model
type: qa
step: 2
tags: [考点]
---
## Q
**Agent sandbox · 多租户平台多出来的威胁：一个客户攻击另一个客户**｜考点 · 必会

你做的是给成千上万个客户的 agent 提供沙箱的平台，不是自己的 agent 用沙箱。威胁模型多了什么？公开的真实漏洞长什么样？

## A
**做平台多出三类威胁：跨租户读写（共享内核、磁盘、网络、硬件上留下的数据或通道）、邻居干扰（noisy neighbour，一个沙箱占满资源拖慢同机其他沙箱）、攻击控制面（control plane，沙箱里的代码伪造发给管理服务的数据）；原则是沙箱传出的任何值都是租户输入，不能信。** 根因：多租户（multi-tenant）下攻击者本身是付费客户，**有合法的代码执行权**，目标换成了邻居。

**Vercel Sandbox 2026 年的两个真实漏洞：**
- **磁盘块复用（内部评估发现，一名实习生找到，不是悬赏）：** Linux device-mapper 存储层里，任何沙箱能读到先前已删除沙箱被回收的磁盘块。教训（非官方对原因的诊断）：**回收给下一个租户的存储要清零或加密擦除**，快照和临时盘同理；
- **快照对象被调包（悬赏第一天的报告）：** 做快照时控制面记录数据存放位置 `{storage_url, size, checksum}`，这个答案**来自沙箱内部的软件**，宿主机信任了它。研究者在自己的沙箱里改写响应，把两个账号的快照存储对象对调，恢复"自己的"快照就得到对方的整个文件系统。指向特定受害者还得知道其 96 位随机存储键，只在自己拥有两个账号时可复现，仍优先修复：**靠一个秘密保持秘密的边界不是边界**。修复：快照对象绑定创建它的项目，快照创建移到宿主侧服务，存储路径按项目划分。

**邻居干扰：每种资源由谁限**

| 资源 | 机制 | 挡住什么 |
|---|---|---|
| CPU | cgroup 配额 `cpu.max`（每周期最多用多少）或权重 `cpu.weight`（争用时按比例分）；虚拟机固定 vCPU 数 | 配额挡死循环占满核；权重只在争用时分，闲时不限 |
| 内存 | `memory.max`，或虚拟机固定内存量 | 超了 OOM 只杀自己 |
| 磁盘和网络 I/O | Firecracker 在网卡和块设备上的令牌桶限速器（每秒操作数和每秒字节数两个桶）；容器用 `io.max` | 一个沙箱灌满磁盘或带宽 |
| 进程数 | `pids.max` | fork 炸弹 |
| 并发和创建速率 | 每租户准入配额，公平排队 | 一个租户的洪峰占满机队 |

每一行都在**沙箱外**强制；令牌桶允许短时突发，长期超出才压住。

```mermaid
flowchart TD
  A["租户 A 的沙箱"] -- "改写发给控制面的响应" --> C["控制面：不能信任"]
  C --> D["租户 B 的快照对象"]
  A -. "读复用的磁盘块" .-> E["存储层"]
  E --> F["曾属于租户 B 的数据"]
```

同机硬件共享（缓存时序通道）限额解决不了，靠隔离边界和处理器、内核层缓解。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 工程博客《Findings from the $1M Vercel Sandbox challenge》vercel.com/blog/findings-from-the-1-million-dollar-vercel-sandbox-challenge（2026-10-14，2026-12-15 读）：device-mapper 磁盘块（实习生内部发现）、快照调包两节；Firecracker docs/design.md 的 I/O 限速一节；Linux cgroup v2 文档。产品在测试阶段，细节以官方最新页面为准

</details>

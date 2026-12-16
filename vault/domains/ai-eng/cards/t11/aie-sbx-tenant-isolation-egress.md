---
id: aie-sbx-tenant-isolation-egress
node: t11.multi-tenant-quota-budget-cost-attribution
type: qa
step: 5
tags: [考点]
---
## Q
**Multi-tenant · 沙箱的租户隔离：网络、出口策略、静态出口 IP，以及隔离的诚实边界**｜考点 · 必会

两个租户的 agent 在同一批物理主机上跑。数据怎么不串？客户要求"你们的流量必须从固定 IP 出来，我们好加白名单"怎么办？最后能不能保证零泄漏？

## A
**每沙箱一个 microVM 加每租户出口策略防串数据；固定出口 IP 靠挂到专用私有网络（付费能力）；侧信道无法完全消除，不能承诺"绝对隔离"，高敏感租户给专用主机。** 根因：同一批物理主机上，边界只能防住直接的跨租户访问。

1. **每个沙箱一个 microVM：** Firecracker 这类轻量虚拟机，每沙箱有自己的内核、文件系统和网络栈；边界比共享宿主内核的容器强，沙箱里的 root 看不到别的沙箱和宿主；
2. **每个沙箱自己的网络：** 沙箱之间不能互访；
3. **每租户出口策略（egress policy）：** 全放行、全拒绝、只允许名单（域名或网段）三档，**可运行时切换**：先放行装依赖、拉数据，再切全拒绝，然后才启动不可信代码，读到客户数据也发不出去。调外部服务时凭据不进沙箱，由出口代理在外发时注入；
4. **租户级差异化：** 不同租户用不同策略和网络，随沙箱创建时指定，受平台默认值约束。

**静态出口 IP：** 沙箱从共享池随机出口，IP 会变，而客户只允许已知 IP。办法是把沙箱挂到**专用私有网络**（如 Vercel 的 Secure Compute 网络），公网流量经**固定的静态 IP** 出去，并可通过 VPC 对等连到客户自己的私网，客户把这些 IP 加白名单。要为每个这样的租户分配网络资源，所以是付费的差异化能力，不是默认。

**共享硬件上的侧信道（side channel）。** 沙箱边界防得住**直接**的跨租户读写，防不住所有间接信号：同机两个沙箱共享 CPU 缓存、内存和存储，两个**事先串通**的负载可靠测量时间差异（缓存命中快慢）传低带宽信息，不需要网络或共享文件。这些通道是概率性的，只传约定信号，**不会让一个负载直接读到别人的数据**；平台用处理器、内核和 hypervisor 的缓解措施，但没有多租户平台能完全消除。威胁模型含串通负载间隐蔽通信（受监管数据、对抗性租户）时，用**专用主机**（单租户物理机），不要承诺"完全隔离"。

```mermaid
flowchart TD
  subgraph H["同一台物理主机"]
    A["租户 A<br/>的 microVM"]
    B["租户 B<br/>的 microVM"]
  end
  A -- "出口策略：名单" --> N["私有网络<br/>（静态出口 IP）"]
  N --> C["客户服务<br/>加白名单"]
  A -. "共享 CPU 缓存：<br/>侧信道，只能传<br/>预先约定的信号" .-> B
```

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：安全模型 vercel.com/docs/sandbox/concepts/security（microVM 与 Hardware side channels）、防火墙 vercel.com/docs/sandbox/concepts/firewall（allow-all / deny-all / 名单，可运行时更新）、Secure Compute vercel.com/docs/sandbox/concepts/secure-compute（静态 IP 与 VPC 对等）；2026-12-15 读。专用主机作为对策为通用建议，非该平台文档内容

</details>

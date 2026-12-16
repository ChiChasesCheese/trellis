---
id: vcl-fn-isolation-compare
node: platform.functions
type: qa
step: 2
---
## Q
容器、gVisor、microVM 作为隔离边界怎么比？Vercel 的 Function 和 Sandbox 各自用哪一种，为什么不同？还有什么隔离不掉？

## A
**边界越强越贵：Function 跑你自己的可信代码，要并发和便宜，所以共享进程；Sandbox 跑不可信代码，每个一台 Firecracker microVM。**

| 边界 | 隔离靠什么 | 攻击面 | 代价 |
|---|---|---|---|
| 容器 | namespace 限制看到什么，cgroup 限制用多少；共享宿主内核 | 宿主内核任一漏洞都可能逃逸 | 最轻，启动最快 |
| gVisor | 用户态内核拦截系统调用 | 缩小但非零 | 兼容性和性能损失，部分系统调用不支持 |
| microVM（Firecracker） | 每实例独立客户机内核，跑在 KVM 上，设备模型极小；边界是虚拟机监控器 | 小得多 | 每实例一个内核，占内存，密度低 |
| Fluid Function | 多个调用共享一个进程 | 请求间无强边界，靠代码不共享状态 | 最省 |

- **Function（Fluid）：** 目标是并发和成本，不为每个调用起 microVM；隔离只到进程级，错误隔离只保证一个坏请求不中断在飞的请求。
- **Sandbox：** 跑 agent 生成的代码、用户提供的仓库。独立内核，里面可用 `sudo` 跑 Docker、FUSE 挂载、VPN 客户端；microVM 不能访问别的 sandbox 或宿主。Vercel 说 Sandbox 与构建共用自研计算平台 Hive（基于 Firecracker）。

**隔离不掉：** 同一宿主上的租户共享物理硬件。两个互相合作的工作负载可通过共享 CPU 缓存、内存或存储的时序变化交换低带宽信号，不需要网络；这是概率性隐蔽信道，只能传事先约好的信号，不能直接读别人数据。Vercel 称没有多租户平台能完全消除硬件侧信道，用处理器、内核和 Firecracker 内置缓解；威胁模型含它的客户要联系 Vercel。

**取舍：** 每个 microVM 要一个客户机内核的内存，所以 sandbox 内存按分配量乘存活时间计费、空闲也计；Function 靠共享省钱。建议：agent 自己的编排代码跑在 Function 或 Workflow，它生成的代码放进 Sandbox。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/sandbox/concepts/security；https://vercel.com/docs/fluid-compute；https://vercel.com/blog/vercel-sandbox-is-now-generally-available（2026-12-15 读）

</details>

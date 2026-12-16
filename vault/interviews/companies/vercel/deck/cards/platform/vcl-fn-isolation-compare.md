---
id: vcl-fn-isolation-compare
node: platform.functions
type: qa
step: 2
---
## Q
容器、gVisor、microVM 作为隔离边界怎么比？Vercel 的 Function 和 Sandbox 各自用哪一种，为什么不同？还有什么隔离不掉？

## A
| 边界 | 隔离靠什么 | 攻击面 | 代价 |
|---|---|---|---|
| 容器 | namespace 限制进程看到什么，cgroup 限制用多少；共享宿主内核 | 宿主内核的任何一个漏洞都可能逃逸 | 最轻，启动最快 |
| gVisor | 用户态内核拦截系统调用，宿主内核暴露的面变小 | 缩小但不是零；有兼容性和性能损失 | 部分系统调用不支持 |
| microVM（Firecracker） | 每个实例独立的客户机内核，跑在 KVM 上，设备模型极小；边界是虚拟机监控器 | 小得多 | 每个实例一个内核，占内存，密度较低 |
| Fluid Function | 多个调用共享同一个进程 | 请求之间没有强边界，靠代码不共享状态 | 最省，适合自己写的可信代码 |

**Vercel 怎么选：**
- **Function（Fluid compute）：** 跑的是你自己部署的代码，目标是并发和成本，所以多个调用共享一个实例，不为每个调用起 microVM；隔离只到进程级，错误隔离只保证一个坏请求不让在飞的请求中断。
- **Sandbox：** 跑的是不可信代码，比如 agent 生成的代码、用户提供的仓库。每个 sandbox 一台 Firecracker microVM，独立内核，里面可以用 `sudo` 跑需要特权的东西：Docker、FUSE 挂载、VPN 客户端；边界在虚拟机监控器，microVM 不能访问别的 sandbox 或宿主。Vercel 说 Sandbox 与构建共用自己研发的计算平台 Hive（基于 Firecracker）。

**隔离不掉的东西：** 同一台宿主上的租户仍共享物理硬件。两个互相合作的工作负载可以通过共享 CPU 缓存、内存或存储的时序变化交换低带宽信号，不需要网络或共享文件系统；这类隐蔽信道是概率性的，只能传双方事先约好的信号，不能直接读别人的数据。Vercel 的说法是没有任何多租户计算平台能完全消除硬件侧信道，他们用处理器、内核和 Firecracker 内置的缓解措施，威胁模型包含它的客户要联系 Vercel。

**取舍怎么说：** 越强的边界越贵：每个 microVM 要一个客户机内核的内存，所以 sandbox 的内存按分配量乘存活时间计费、空闲也计费；Function 靠共享省钱。给 agent 的建议是，agent 自己的编排代码跑在 Function 或 Workflow 里，它生成的代码放进 Sandbox。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/sandbox/concepts/security；https://vercel.com/docs/fluid-compute；https://vercel.com/blog/vercel-sandbox-is-now-generally-available（2026-12-15 读）

</details>

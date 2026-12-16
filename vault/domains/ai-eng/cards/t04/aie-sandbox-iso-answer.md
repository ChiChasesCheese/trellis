---
id: aie-sandbox-iso-answer
node: t04.agent-sandbox-execution-environment.isolation
type: qa
step: 6
tags: [面试]
---
## Q
**隔离边界 · 面试里被问：container、gVisor、microVM 怎么比，为什么选 Firecracker？**｜面试 · 必会

## A
**跑陌生人的代码选 microVM（Firecracker）：每个沙箱独立的客户机内核，边界是硬件虚拟化加极小的 VMM；容器共享宿主内核，gVisor 是用户态重新实现的内核。** 根因：不可信代码碰到的内核就是它能攻击的内核。
- **容器：** namespace、cgroup、seccomp、capability 管看到什么、用多少、调什么；但共享宿主内核，内核漏洞就是逃逸；
- **gVisor：** 用户态内核 Sentry 拦截系统调用，只放一小组到宿主；宿主内核面变小，代价是系统调用密集的负载变慢，兼容性取决于 Sentry 实现了多少，文档列出了缺口；
- **microVM：** KVM 加极小的 VMM；边界是 hypervisor（管理虚拟机、接手客户机特权操作的那一层），客户机里是真内核，可以有真 root。Firecracker 只模拟几个 virtio 设备，约 5 万行 Rust，VMM 开销 ≤ 5 MiB、启动 ≤ 125 ms；
- **取舍要主动说：** 多一个客户机内核和重复页缓存，密度比容器低，靠超卖、按需起停和小镜像补；客户机 RAM 是容量，不是隔离开销；
- **选它：** 任意客户的任意代码、要真内核和真 root、没有系统调用兼容风险、毫秒级启动；
- **剩余风险：** 宿主内核零日、对客户机传回值的信任、共享硬件侧信道；用 seccomp 加 jailer 包住 VMM、及时打补丁、公开悬赏持续验证。

**面试官可能追问：**
- **"gVisor 不是更轻吗？"** 启动和内存确实更轻。差别：边界是 Sentry 这个进程级重新实现，不是硬件虚拟化加真内核；系统调用密集负载开销明显；文档承认兼容性缺口补不完（沙箱内不能再用 KVM、块设备文件系统、`io_uring` 默认关等）。Docker 和 FUSE 在 gVisor 里能用（带参数和限制），别拿"不能跑 Docker"当理由；
- **"VM 边界一定比 gVisor 强吗？"** 不绝对。gVisor 的边界在 Sentry 和它那小组宿主调用，microVM 的在 KVM 和 VMM；宿主内核缺陷两者都可能碰到；
- **"Firecracker 自己会被攻破吗？"** 所以套了 seccomp 和 jailer；2026 年的悬赏也证明边界之外的宿主内核代码出过缺陷；
- **"一个 VM 跑多个租户的沙箱？"** 租户又共享一个内核，回到容器的问题。

<details class="pt" markdown="1"><summary>出处</summary>

Firecracker NSDI 2020 论文与仓库文档；gVisor 文档 Security Model、Performance Guide、Application Compatibility、Docker in gVisor 页；Vercel Sandbox 文档（2026-12-15 读）。三档对比的取舍判断为作者整理

</details>

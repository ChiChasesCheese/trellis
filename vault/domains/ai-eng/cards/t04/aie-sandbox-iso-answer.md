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
**按这个顺序说：**
- **先说容器是什么：** namespace 管看到什么，cgroup 管用多少，seccomp 和 capability 缩小权限；但所有容器共享宿主内核，内核漏洞就是逃逸，所以不够防陌生人的代码；
- **gVisor：** 在用户态跑一个内核（Sentry），拦截应用的系统调用，只放一小组调用到宿主；宿主内核面变小，代价是系统调用密集的负载变慢，兼容性取决于 Sentry 实现了多少，文档列出了缺口；
- **microVM：** KVM 加极小的 VMM，每个沙箱有自己的客户机内核；边界是 hypervisor（管理虚拟机、接手客户机特权操作的那一层），客户机里是真内核，可以有真 root。Firecracker 只模拟几个 virtio 设备，约 5 万行 Rust，VMM 开销 ≤ 5 MiB、启动 ≤ 125 ms；
- **取舍要主动说：** 每个沙箱多一个客户机内核和重复的页缓存，密度比容器低，靠超卖和快速启停补；客户机的 RAM 是容量，不是隔离开销；
- **所以选 microVM：** 任意客户的任意代码、要真内核和真 root、没有系统调用覆盖的兼容风险、毫秒级启动；
- **诚实的剩余风险：** 宿主内核零日、对客户机传回值的信任、共享硬件侧信道；用 seccomp 加 jailer 包住 VMM、及时打补丁、公开悬赏来持续验证。

**面试官可能追问：**
- **"gVisor 不是更轻吗，为什么不用？"** 启动和内存确实更轻，计算型负载几乎无开销。差别在三处：边界是 Sentry 这个进程级的重新实现，不是硬件虚拟化加真内核；系统调用密集的负载每次调用要被拦截，开销明显；文档承认有永远补不完的兼容性缺口（沙箱内不能再用 KVM、块设备文件系统、`io_uring` 默认关等）。Docker 和 FUSE 在 gVisor 里其实能用，但要带参数和限制，所以不要把"不能跑 Docker"当理由；
- **"VM 边界一定比 gVisor 强吗？"** 都不是绝对的。gVisor 的边界在 Sentry 和它那小组宿主调用，microVM 的边界在 KVM 和 VMM；两者攻击面大小不同、类型不同，宿主内核的缺陷两者都可能碰到，不能只靠"VM 更强"一句话；
- **"Firecracker 自己会不会被攻破？"** 所以它也套了 seccomp 和 jailer；2026 年的悬赏也证明边界之外的宿主内核代码出过缺陷；
- **"为什么不一个 VM 跑多个租户的沙箱？"** 那样租户之间又共享一个内核，回到容器的问题；
- **"怎么降低 microVM 的内存成本？"** 超卖 CPU 和内存、按需起停、小镜像，不要让沙箱常驻空转（限额节点讲）。

<details class="pt" markdown="1"><summary>出处</summary>

Firecracker NSDI 2020 论文与仓库文档；gVisor 文档 Security Model、Performance Guide、Application Compatibility、Docker in gVisor 页；Vercel Sandbox 文档（2026-12-15 读）。三档对比的取舍判断为作者整理

</details>

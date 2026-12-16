---
id: aie-sandbox-iso-gvisor
node: t04.agent-sandbox-execution-environment.isolation
type: qa
step: 2
tags: [原理]
---
## Q
**隔离边界 · gVisor：用户态内核怎样缩小宿主内核的攻击面，代价和剩余风险是什么**｜原理 · 必会

容器共享宿主内核，不够安全；gVisor 不开虚拟机，却声称更安全。它做了什么，和"每个沙箱一个虚拟机"相比实际差在哪？

## A
**核心思路：** 不让应用直接调宿主内核，而是在用户态再写一个"内核"，应用的系统调用都由它回答。

**组成（gVisor 文档）：**
- **Sentry：** 用 Go 写的"应用内核"，自己实现 Linux 系统调用、内存管理、进程、网络栈。应用的系统调用被拦截后交给 Sentry，**不会把参数原样转给宿主**；
- **Gofer：** 单独的进程，代替应用打开和读写文件。Sentry 自己不被允许打开新文件或创建 socket；
- **拦截方式（platform）：** 需要一个机制把应用的系统调用转给 Sentry。**systrap**（默认，2023 年中取代 ptrace）用 seccomp 的 `SECCOMP_RET_TRAP`，让内核给触发的线程发 `SIGSYS`，把控制权交给 Sentry；**KVM** 平台借硬件虚拟化扩展加快地址空间切换，在裸机上性能最好，但嵌套虚拟机里反而更慢；**ptrace** 上下文切换开销最大，已不再支持；
- **Sentry 自己也被关起来：** 它到宿主内核的出口是一小组系统调用，并加 seccomp 过滤；代码必须是纯 Go，含 unsafe 的文件集中审计，并持续 fuzz。接口是 OCI 运行时 `runsc`，能插进 Docker 和 Kubernetes。

```mermaid
flowchart TD
  A["应用"] -- "系统调用被拦截" --> S["Sentry：用户态内核"]
  S -- "要文件" --> G["Gofer 进程"]
  S -- "少数宿主调用 + seccomp" --> K["宿主内核"]
  G --> K
```

**和"每个沙箱一个虚拟机"真正的差别：**
- **剩余攻击面：** 攻击者要先攻破 Sentry（内存安全语言写的），再用它那一小组宿主系统调用去碰宿主内核；而 microVM 的路径是客户机内核后面隔着 KVM 加极小的 VMM。两边都是"一层软件挡着宿主内核"，区别是 Sentry 是**每种 Linux 行为的一份重新实现**（要持续追赶），客户机内核则是**真正的 Linux 内核**，由硬件虚拟化隔开；
- **系统调用开销：** 每次系统调用都要经过拦截再到 Sentry。文档的结论是：纯内存访问和 CPU 计算没有额外成本（代码在 CPU 上原生执行，TensorFlow 训练这类 CPU 密集负载几乎无开销）；**系统调用密集、做的事很少**的负载（高性能数据存储、静态网络服务，如 redis 的小操作）开销明显，做的事越多相对开销越小。文档还区分了结构性成本（有 Sentry 就必然有的）和实现成本（如网络栈是独立实现，CPU 效率不如成熟的内核栈，可以优化）；
- **兼容性缺口（文档明说"永远会有"）：** 只实现了 Linux 系统调用的一个子集，但缺的多半是已有调用的替代版本，多数语言运行时会自动探测并回退（Python、Java、Node.js、PHP、Go 的运行时在发版时过回归测试）。已知缺口包括：沙箱内的 cgroup 只能记账，**不强制执行**资源限制（要限制得把整个沙箱放进宿主的 cgroup）；不能在沙箱内挂载块设备文件系统（ext4 等，要在宿主挂好再暴露进来）；iptables 只部分支持；自定义硬件设备文件一般不支持（NVIDIA GPU 和 TPU 除外）；`io_uring` 默认关闭；沙箱内**不能再用 KVM**。Docker 能在里面运行（Docker 27 到 29，需要 `--net-raw` 等 runsc 参数，dockerd 要关 iptables），FUSE 也支持，所以"不能跑 Docker"不是论据；
- **启动和内存：** 没有客户机内核要引导，是进程级启动；但 Sentry 要占一份基本固定的内存。gVisor 文档自己说，它为"小而固定的开销和动态的资源占用"而设计，这是相对虚拟机（要为每个客户机预留内存）的优势；
- **边界类型：** Sentry 是宿主上的一个进程，不是硬件隔离，也没有"客户机里的 root 是真 root"这回事。

**什么时候选：** 想用现成的容器镜像和 Kubernetes，要比虚拟机更低的启动和内存成本，负载以计算为主、系统调用不密集，且兼容性清单里的缺口不影响你的程序。

<details class="pt" markdown="1"><summary>出处</summary>

gVisor 文档（2026-12-15 读）：Security Model gvisor.dev/docs/architecture_guide/security/、Performance Guide gvisor.dev/docs/architecture_guide/performance/（CPU、内存访问、系统调用、结构性与实现成本）、Platform Guide gvisor.dev/docs/architecture_guide/platforms/（systrap、KVM、ptrace）、Application Compatibility gvisor.dev/docs/user_guide/compatibility/（缺口清单）、Docker in gVisor gvisor.dev/docs/tutorials/docker-in-gvisor/、FUSE gvisor.dev/docs/user_guide/fuse/

</details>

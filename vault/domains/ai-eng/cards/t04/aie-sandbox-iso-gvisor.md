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
**gVisor 在用户态再写一个"内核"（Sentry）回答应用的系统调用，只放一小组调用到宿主内核；攻击面比容器小，但不是硬件隔离，系统调用密集的负载慢，兼容性缺口补不完。** 根因：容器的弱点是应用直接调宿主内核，所以中间插一层。

**组成（gVisor 文档）：**
- **Sentry：** Go 写的"应用内核"，自己实现 Linux 系统调用、内存管理、进程、网络栈；拦截到的系统调用**不会把参数原样转给宿主**；
- **Gofer：** 单独进程，代替应用开和读写文件；Sentry 自己不许打开新文件或创建 socket；
- **拦截方式（platform）：** **systrap**（默认，2023 年中取代 ptrace）用 seccomp 的 `SECCOMP_RET_TRAP` 让内核给触发线程发 `SIGSYS`，交给 Sentry；**KVM** 平台裸机最快，嵌套虚拟机里反而更慢；**ptrace** 开销最大，已不再支持；
- **Sentry 也被关起来：** 出口只有一小组系统调用加 seccomp；纯 Go，含 unsafe 的文件集中审计并持续 fuzz。OCI 运行时 `runsc` 能插进 Docker 和 Kubernetes。

```mermaid
flowchart TD
  A["应用"] -- "系统调用被拦截" --> S["Sentry：用户态内核"]
  S -- "要文件" --> G["Gofer 进程"]
  S -- "少数宿主调用 + seccomp" --> K["宿主内核"]
  G --> K
```

**和"每个沙箱一个虚拟机"的差别：**
- **边界：** Sentry 只是宿主上的一个进程，没有"客户机里的 root 是真 root"。攻击者先攻破 Sentry，再用那小组宿主调用碰宿主内核；microVM 的路径是客户机内核加 KVM 加极小 VMM。Sentry 是**每种 Linux 行为的重新实现**（要持续追赶），客户机内核是**真 Linux**；
- **系统调用开销：** 每次调用都被拦截再到 Sentry。纯内存访问和 CPU 计算无额外成本（TensorFlow 训练几乎无开销）；**系统调用密集、做的事很少**的负载（redis 的小操作、静态网络服务）开销明显。结构性成本（有 Sentry 就有）和实现成本（如自实现的网络栈不如成熟内核栈，可优化）分开说；
- **兼容性缺口（文档明说"永远会有"）：** 只实现系统调用子集，缺的多是已有调用的替代版本，多数语言运行时会探测并回退。已知缺口：沙箱内的 cgroup 只记账、**不强制执行**（要限制得把整个沙箱放进宿主 cgroup）；不能在沙箱内挂载块设备文件系统（ext4 等，要在宿主挂好再暴露）；iptables 只部分支持；自定义硬件设备文件一般不支持（NVIDIA GPU 和 TPU 除外）；`io_uring` 默认关；沙箱内**不能再用 KVM**。Docker 能跑（Docker 27 到 29，需 `--net-raw` 等 runsc 参数，dockerd 关 iptables），FUSE 也支持，"不能跑 Docker"不是论据；
- **启动和内存：** 进程级启动，不引导客户机内核；Sentry 占一份基本固定的内存。

**选它：** 要现成容器镜像和 Kubernetes、比虚拟机更低的启动和内存成本，负载以计算为主，缺口不影响程序。

<details class="pt" markdown="1"><summary>出处</summary>

gVisor 文档（2026-12-15 读）：Security Model gvisor.dev/docs/architecture_guide/security/、Performance Guide gvisor.dev/docs/architecture_guide/performance/（CPU、内存访问、系统调用、结构性与实现成本）、Platform Guide gvisor.dev/docs/architecture_guide/platforms/（systrap、KVM、ptrace）、Application Compatibility gvisor.dev/docs/user_guide/compatibility/（缺口清单）、Docker in gVisor gvisor.dev/docs/tutorials/docker-in-gvisor/、FUSE gvisor.dev/docs/user_guide/fuse/

</details>

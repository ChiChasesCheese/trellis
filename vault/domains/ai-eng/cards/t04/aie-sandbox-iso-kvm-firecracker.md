---
id: aie-sandbox-iso-kvm-firecracker
node: t04.agent-sandbox-execution-environment.isolation
type: qa
step: 3
tags: [原理]
---
## Q
**隔离边界 · KVM 和 microVM：Firecracker 怎样做到既是虚拟机又只要毫秒级启动**｜原理 · 必会

虚拟机传统上启动要几秒、每台要占几百 MB 内存。Firecracker 为什么能做到"每个沙箱一个虚拟机"还撑得住密度？

## A
**KVM（Kernel-based Virtual Machine）：** Linux 内核自带的虚拟化模块。它利用 CPU 的硬件虚拟化扩展（Intel VT-x、AMD-V），让**客户机（guest）**的代码直接在真实 CPU 上以"客户模式"运行；一旦客户机做特权操作或访问设备，CPU 自动退出到宿主（VM exit），由宿主处理。客户机跑**自己的内核**，看不到宿主的内核和内存。

**VMM（virtual machine monitor）：** 宿主上的一个用户态进程，通过 `/dev/kvm` 创建虚拟机，给每个客户机 CPU 起一个线程循环调用 `KVM_RUN`，并**模拟设备**（磁盘、网卡）。传统 VMM 是 QEMU：论文统计超过 140 万行代码，可能用到多达 270 个不同系统调用，KVM 本身再加约 12 万行，设备种类很多，攻击面大。

**Firecracker 的做法：保留 KVM，把 QEMU 换成极小的 VMM（AWS 2018 年开源，用在 Lambda 和 Fargate）。**
- **设备极少：** 只模拟 virtio 网卡、virtio 块设备（virtio 是客户机和 VMM 之间约定的半虚拟化设备接口，客户机驱动知道自己在虚拟机里，比模拟真实硬件简单快）、vsock（客户机和宿主之间的 socket 通道）、串口，和一个只用于重启的键盘控制器。没有 USB、显卡、传统 BIOS。代码约 5 万行 Rust，比 QEMU 少 96%；
- **一个进程一个 microVM：** 进程里有 API 线程、VMM 线程和每个 vCPU 一个线程；
- **VMM 自己也被关起来：** 每个线程装 seccomp 过滤器（2020 年论文里是只放行 24 个系统调用并检查参数，外加 30 个 ioctl；之后新增了设备，当前列表以仓库的 seccomp 配置为准）；`jailer` 先建好 cgroup、namespace、chroot，再丢掉特权才启动 Firecracker。这正是容器用的那组机制，用来包住**VMM 本身**，作为第二道防线；
- **轻：** 官方规格写明 VMM 线程内存开销 ≤ 5 MiB，从收到 `InstanceStart` 到客户机内核开始执行用户空间 ≤ 125 ms；最小配置（128 MiB 内存、单核）下每个主机核每秒能创建 5 个 microVM（36 核的主机每秒 180 个）。论文称一台主机每秒最多创建 150 个；
- **网络和存储交给宿主：** 网卡由宿主上的 TAP 设备（内核提供的虚拟网卡，宿主进程可以像读写文件一样收发它的数据包）承接，磁盘是宿主上的文件。Firecracker **不做任何流量过滤**，出站流量必须在宿主上过滤；
- **可超卖：** 允许 CPU 和内存超额分配，由运营者按负载相关性决定比例。论文报告测试过超过 20 倍、生产里用到 10 倍。

```mermaid
flowchart TD
  subgraph G["客户机（不可信）"]
    GA["应用"] --> GK["客户机自己的内核"]
  end
  GK -- "VM exit" --> V["VMM + jailer"]
  V --> KVM["宿主内核里的 KVM"]
  V -- "TAP 设备 / 文件" --> N["宿主网络和磁盘（在这里过滤）"]
```

**边界在哪：** hypervisor 指管理虚拟机、在客户机做特权操作时接手的那一层（这里是 KVM 加 VMM）。客户机里的内核漏洞只影响它自己；要攻击宿主，得打 KVM 或 VMM 的设备模拟代码，这两处都很小、被 seccomp 压住。威胁模型文档把所有客户机 vCPU 线程默认当作"已经在跑恶意代码"。

<details class="pt" markdown="1"><summary>出处</summary>

Agache 等《Firecracker: Lightweight Virtualization for Serverless Applications》NSDI 2020（QEMU 代码量与系统调用数、Firecracker 约 5 万行 Rust、24 个系统调用的 seccomp 过滤、150 个/秒、超卖比例）；Firecracker 仓库 docs/design.md 与 SPECIFICATION.md（设备集、不过滤流量、5 MiB、125 ms、每核每秒 5 个；main 分支，2026-12-15 读）

</details>

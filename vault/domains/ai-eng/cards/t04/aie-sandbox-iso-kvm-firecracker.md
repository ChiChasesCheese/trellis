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
**Firecracker 保留 KVM（硬件虚拟化），把庞大的 QEMU 换成约 5 万行 Rust、只模拟几个设备的 VMM，所以每个沙箱一个虚拟机仍能毫秒级启动、几 MiB 额外开销。** 根因：传统虚拟机慢和重的是设备模拟和 VMM，不是硬件虚拟化本身。

- **KVM（Kernel-based Virtual Machine）：** Linux 内核自带的虚拟化模块，用 CPU 硬件虚拟化扩展（Intel VT-x、AMD-V）让**客户机（guest）**代码直接在真实 CPU 上以"客户模式"运行；特权操作或访问设备时 CPU 自动退出到宿主（VM exit）。客户机跑**自己的内核**，看不到宿主内核和内存；
- **VMM（virtual machine monitor）：** 宿主上的用户态进程，通过 `/dev/kvm` 创建虚拟机，每个客户机 CPU 一个线程循环调用 `KVM_RUN`，并**模拟设备**。传统 VMM 是 QEMU：论文统计超过 140 万行代码，可能用到多达 270 个不同系统调用，加 KVM 本身约 12 万行，攻击面大。

**Firecracker（AWS 2018 年开源，用在 Lambda 和 Fargate）：**
- **设备极少：** 只模拟 virtio 网卡和块设备（virtio：客户机和 VMM 约定的半虚拟化设备接口，比模拟真实硬件简单快）、vsock（客户机和宿主间的 socket 通道）、串口，和一个只用于重启的键盘控制器；没有 USB、显卡、传统 BIOS。约 5 万行 Rust，比 QEMU 少 96%；
- **一个进程一个 microVM：** API 线程、VMM 线程、每个 vCPU 一个线程；
- **VMM 自己也被关起来：** 每线程装 seccomp 过滤器（2020 年论文里只放行 24 个系统调用并检查参数，外加 30 个 ioctl；之后新增了设备，以仓库配置为准）；`jailer` 先建 cgroup、namespace、chroot，再丢特权才启动 Firecracker：容器那套机制包住**VMM 本身**，作第二道防线；
- **轻：** 规格写明 VMM 线程内存开销 ≤ 5 MiB，从收到 `InstanceStart` 到客户机内核开始执行用户空间 ≤ 125 ms；最小配置（128 MiB、单核）下每主机核每秒创建 5 个 microVM（36 核主机 180 个），论文称一台主机每秒最多 150 个；
- **网络和存储交给宿主：** 网卡由宿主上的 TAP 设备（宿主进程像读写文件一样收发数据包的虚拟网卡）承接，磁盘是宿主上的文件；Firecracker **不做流量过滤**，出站要在宿主上过滤；
- **可超卖：** CPU 和内存可超额分配，比例由运营者按负载相关性定；论文测试过超过 20 倍，生产用到 10 倍。

```mermaid
flowchart TD
  subgraph G["客户机（不可信）"]
    GA["应用"] --> GK["客户机自己的内核"]
  end
  GK -- "VM exit" --> V["VMM + jailer"]
  V --> KVM["宿主内核里的 KVM"]
  V -- "TAP 设备 / 文件" --> N["宿主网络和磁盘（在这里过滤）"]
```

**边界在哪：** hypervisor（接手客户机特权操作的那一层）就是 KVM 加 VMM。客户机里的内核漏洞只影响它自己；攻击宿主得打 KVM 或 VMM 的设备模拟代码，都很小、被 seccomp 压住。威胁模型把所有客户机 vCPU 线程默认当作"已在跑恶意代码"。

<details class="pt" markdown="1"><summary>出处</summary>

Agache 等《Firecracker: Lightweight Virtualization for Serverless Applications》NSDI 2020（QEMU 代码量与系统调用数、Firecracker 约 5 万行 Rust、24 个系统调用的 seccomp 过滤、150 个/秒、超卖比例）；Firecracker 仓库 docs/design.md 与 SPECIFICATION.md（设备集、不过滤流量、5 MiB、125 ms、每核每秒 5 个；main 分支，2026-12-15 读）

</details>

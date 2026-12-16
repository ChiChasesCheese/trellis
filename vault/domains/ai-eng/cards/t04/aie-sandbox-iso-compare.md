---
id: aie-sandbox-iso-compare
node: t04.agent-sandbox-execution-environment.isolation
type: qa
step: 4
tags: [对比]
---
## Q
**隔离边界 · container、gVisor、microVM 三档怎么选：逃逸面、启动、密度与兼容性**｜对比 · 必会

给一个跑陌生人代码的平台选隔离方案：三档各有什么取舍？为什么 Vercel Sandbox 选 Firecracker？

## A
**先给两个词：** hypervisor（虚拟机监控程序）是管理虚拟机、在客户机做特权操作时接手的那一层，这里指宿主内核里的 KVM 加用户态的 VMM；页缓存（page cache）是内核把读过的文件内容缓存在内存里的区域。

| | container | gVisor | microVM（Firecracker） |
|---|---|---|---|
| 不可信代码直接面对的是 | **宿主内核**的全部系统调用（被 seccomp 缩小） | **Sentry**（用户态内核，Linux 行为的重新实现）；它只留一小组宿主调用 | **客户机自己的真内核**；宿主侧是 KVM 和极小的 VMM |
| 客户机或应用内核的漏洞 | 就是宿主内核漏洞：逃逸到宿主和所有邻居 | 攻破 Sentry 后还要用它那小组宿主调用 | 只影响这一个客户机 |
| 宿主内核（或 KVM、VMM）的漏洞 | 同上 | 仍可能波及整台主机 | **仍可能波及整台主机**：2026 年公开悬赏里就有从客户机发数据包触发的宿主内核零日（见残余风险） |
| 启动 | 亚秒级 | 进程级，不用启动客户机内核 | 毫秒级（Firecracker ≤ 125 ms 到客户机内核启动完） |
| 每沙箱的额外内存 | 几乎没有 | Sentry 的基本固定开销加随资源增长的部分 | VMM（≤ 5 MiB，规格）加客户机内核加**重复的页缓存**（几十 MiB 量级，随负载变，非规格数字） |
| 兼容性 | 完整 Linux | Linux 系统调用子集，有文档列出的缺口，Docker 和 FUSE 可用但有条件 | 真内核：完整 Linux，客户机里可以 `sudo`、加载需要的内核特性 |
| 系统调用密集负载 | 原生 | 每次调用要被拦截，开销明显 | 在客户机内核里处理，不经拦截层；设备 I/O 要经 virtio（虚拟机里专为模拟设备设计的半虚拟化接口） |

**密度的取舍（面试要主动说）：** 客户机的 RAM 本身是**容量**（应用要用的内存，容器里同样的应用也要），不是隔离开销。隔离额外多出来的是：VMM 的 ≤ 5 MiB，客户机内核自己的内存，以及客户机和宿主各缓存一份文件的页缓存。粗算上限，分两种配置：
- **规格里的最小配置**（128 MiB 客户机 + 5 MiB VMM = 133 MiB）：64 GiB 主机最多 64 × 1024 / 133 ≈ 492 个；
- **接近产品形态**（每个沙箱 1 vCPU、2 GiB，Vercel Sandbox 的最小规格是这个量级）：64 GiB / 2 GiB = 32 个，不含宿主自己；Firecracker 论文报告过超过 20 倍的 CPU 和内存超卖测试，生产中用到 10 倍，所以理论上可以到约 320 个，前提是沙箱大多在等模型和网络；
- 容器没有客户机内核和重复的页缓存，同样的主机能多放一些，差距是内核和页缓存那一部分，不是整个 2 GiB。gVisor 文档也说，自己带一份"客户机 OS"的方案可能性能更好但效率更低，因为内存可能被浪费或重复。

```mermaid
flowchart TD
  A{"代码是自己人写的？"} -- "是" --> B["加固的容器"]
  A -- "否：陌生人 / 被注入" --> C{"要真 root 和完整内核？"}
  C -- "是" --> D["microVM"]
  C -- "否" --> E{"系统调用少，兼容够用？"}
  E -- "是" --> F["gVisor"]
  E -- "否" --> D
```

**为什么平台选 microVM（以 Vercel Sandbox 为例）：** 它的场景是任意客户的任意代码，编码 agent 要装依赖、跑测试、起服务，常要真 root（`sudo`）、Docker、FUSE、VPN。选 Firecracker 的理由是（1）边界是硬件虚拟化加极小的 VMM，不是进程级的重新实现；（2）客户机里是真内核，**没有"某个系统调用没实现"的兼容风险**，也不用逐项对照缺口清单；（3）毫秒级启动让"每次任务一个沙箱"的成本可接受。gVisor 并非不能跑 Docker 或 FUSE，选 microVM 是在边界类型和兼容性确定性上的取舍。这是厂商的选型和自己的对比表，不是中立评测；别家也有选 gVisor 的（如 Modal）。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档 vercel.com/docs/sandbox/concepts 的 Docker 对比表、security 页（sudo、Docker、FUSE、VPN）；Firecracker NSDI 2020 论文（超卖比例）与仓库规格文档（5 MiB、125 ms）；gVisor 文档 Security Model、Performance Guide、Application Compatibility；以上 2026-12-15 读。内存上限为本卡用规格数字的粗算，不是实测

</details>

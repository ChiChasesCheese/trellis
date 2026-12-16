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
**陌生人的代码选 microVM（Firecracker），代价是密度比容器低；自己人的代码用加固容器；只在不要真 root、系统调用少时才考虑 gVisor。** 根因：不可信代码直接碰到的内核就是它的攻击面。hypervisor 是接手客户机特权操作的那层（KVM 加用户态 VMM）；页缓存（page cache）是内核缓存读过文件的内存区。

| | container | gVisor | microVM（Firecracker） |
|---|---|---|---|
| 直接面对 | **宿主内核**全部系统调用（被 seccomp 缩小） | **Sentry**（用户态重写的内核），只留一小组宿主调用 | **客户机自己的真内核**；宿主侧是 KVM 和极小 VMM |
| 应用内核漏洞 | 即宿主内核漏洞：逃逸到宿主和邻居 | 攻破 Sentry 后还要用那小组宿主调用 | 只影响这一个客户机 |
| 宿主内核（KVM、VMM）漏洞 | 同上 | 仍可能波及整机 | **仍可能波及整机**：2026 年公开悬赏里有从客户机发数据包触发的宿主内核零日 |
| 启动 | 亚秒级 | 进程级，不启动客户机内核 | 毫秒级（Firecracker ≤ 125 ms 到客户机内核启动完） |
| 兼容性 | 完整 Linux | 系统调用子集，有缺口；Docker、FUSE 有条件可用 | 完整 Linux，客户机里可 `sudo`、加载内核特性 |
| 系统调用密集负载 | 原生 | 每次调用被拦截，开销明显 | 客户机内核处理，不经拦截层；设备 I/O 经 virtio（为模拟设备设计的半虚拟化接口） |

**密度（面试要主动说）：** 客户机 RAM 是**容量**（容器里同样的应用也要），不是隔离开销；多出来的只有 VMM ≤ 5 MiB（规格）、客户机内核自己的内存、客户机和宿主各缓存一份文件的页缓存（几十 MiB 量级，随负载变，非规格数字）；容器几乎没有，gVisor 有 Sentry 的基本固定开销。64 GiB 主机粗算上限：
- **规格最小配置**（128 MiB + 5 MiB VMM = 133 MiB）：64 × 1024 / 133 ≈ 492 个；
- **接近产品形态**（1 vCPU、2 GiB）：64 / 2 = 32 个，不含宿主自己；Firecracker 论文测过超过 20 倍的 CPU 和内存超卖，生产用到 10 倍，理论约 320 个，前提是沙箱大多在等模型和网络；
- 容器没有客户机内核和重复页缓存，同样主机能多放一些，差距只是这一部分。

```mermaid
flowchart TD
  A{"代码是自己人写的？"} -- "是" --> B["加固的容器"]
  A -- "否：陌生人 / 被注入" --> C{"要真 root 和完整内核？"}
  C -- "是" --> D["microVM"]
  C -- "否" --> E{"系统调用少，兼容够用？"}
  E -- "是" --> F["gVisor"]
  E -- "否" --> D
```

**Vercel 为什么选 microVM：** 任意客户的任意代码，编码 agent 常要真 root、Docker、FUSE、VPN；边界是硬件虚拟化加极小 VMM；真内核，**没有"某个系统调用没实现"的兼容风险**；毫秒级启动让"每次任务一个沙箱"划算。这是厂商自己的对比，不是中立评测；别家也有选 gVisor 的（如 Modal）。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档 vercel.com/docs/sandbox/concepts 的 Docker 对比表、security 页（sudo、Docker、FUSE、VPN）；Firecracker NSDI 2020 论文（超卖比例）与仓库规格文档（5 MiB、125 ms）；gVisor 文档 Security Model、Performance Guide、Application Compatibility；以上 2026-12-15 读。内存上限为本卡用规格数字的粗算，不是实测

</details>

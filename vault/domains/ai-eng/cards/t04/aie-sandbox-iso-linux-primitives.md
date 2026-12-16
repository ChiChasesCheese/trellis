---
id: aie-sandbox-iso-linux-primitives
node: t04.agent-sandbox-execution-environment.isolation
type: qa
step: 1
tags: [原理]
---
## Q
**隔离边界 · 容器到底是什么：namespace、cgroup、capability、seccomp**｜原理 · 必会

"容器就是轻量虚拟机"这句话哪里错了？容器靠哪几个 Linux 机制把进程关起来，为什么这还不够挡恶意代码？

## A
**先定义两个词：** 内核（kernel）是操作系统里唯一能直接操作硬件和所有进程内存的程序；系统调用（syscall）是普通程序请求内核干活的入口（`open`、`read`、`clone`、`mount`……）。

**容器就是一个普通进程，加了四层限制，运行在宿主的同一个内核上：**

| 机制 | 管什么 | 例子 |
|---|---|---|
| **namespace**（命名空间） | 进程**能看到什么** | `pid`：只看到自己这棵进程树，自己是 1 号；`mnt`：自己的根文件系统视图；`net`：自己的网卡、路由和防火墙规则；`user`：容器里的 root 映射成宿主上的普通用户；另有 `uts`（主机名）、`ipc`、`cgroup` |
| **cgroup**（control group） | 进程**能用多少** | cgroup v2 的 `cpu.max`（如 `50000 100000` 表示每 100 ms 最多用 50 ms，即半个核）、`memory.max`（字节数，超了触发 OOM 杀进程）、`pids.max`（进程数上限，挡 fork 炸弹） |
| **capability** | root 权限被拆成的几十项**特权** | 去掉 `CAP_SYS_ADMIN`（挂载等）、`CAP_NET_RAW`，即使进程是 uid 0 也做不了这些 |
| **seccomp-bpf** | 进程**能调哪些系统调用** | 一个过滤器按系统调用号和参数放行或拒绝；违规可返回错误或杀进程 |

用 `unshare`（util-linux 自带）能亲手验证 namespace：

```bash
sudo unshare --pid --fork --mount-proc --net bash
ps aux     # 只有 bash 和 ps 自己
ip link    # 只有一个 lo，没有宿主的网卡
```

**两个真实的逃逸：** 2019 年 runc 的 CVE-2019-5736：容器内的进程通过 `/proc/self/exe` 覆盖宿主上的 runc 可执行文件，下次宿主调用 runc 时就以 root 执行了攻击者的代码；2022 年 Dirty Pipe（CVE-2022-0847）：Linux 内核管道的一个标志位没初始化，让任何进程能改写它只读打开的文件的页缓存，进程能改写自己只读打开的文件的缓存页，包括容器和宿主共享的文件。两者都发生在共享内核或其周边，与容器配置无关。

**为什么这还不够：** 四层限制都是**内核自己执行**的，而被限制的进程调用的也是**同一个内核**。它放行的每个系统调用，都是进入内核代码的一个入口；内核里任何一个漏洞（提权、越界读写、竞态）就能让进程拿到内核权限，从而越过全部四层，这叫容器逃逸（container escape）。namespace 隐藏东西但不削弱内核；cgroup 限量但不挡攻击；seccomp 缩小入口但缩不到零（程序至少要能读写文件和联网）。

```mermaid
flowchart TD
  A["容器 A 的进程"] --> K["同一个宿主内核"]
  B["容器 B 的进程"] --> K
  C["宿主上的其他进程"] --> K
  K --> H["硬件"]
  S["隔离规则也在内核里"] -.-> K
```

**结论：** 容器适合打包部署和隔离**自己人写的**代码；对陌生人的代码或被注入的代码，要换成不共享内核的边界（后两种方案）。加固（非 root、去 capability、seccomp、`no-new-privileges`、限进程数）能把容器当成低成本基线，但没有改变共享内核这个事实。

<details class="pt" markdown="1"><summary>出处</summary>

Linux man-pages（`unshare` 示例按 unshare(1) 写成，未在本机验证，macOS 上跑不了）：namespaces(7)、cgroups(7)、capabilities(7)、seccomp(2)、unshare(1)；Linux 内核文档 cgroup v2（`cpu.max`、`memory.max`、`pids.max`）；Vercel Sandbox 文档 vercel.com/docs/sandbox/concepts 的 Docker 对比表（共享宿主内核，容器逃逸可能；2026-12-15 读）

</details>

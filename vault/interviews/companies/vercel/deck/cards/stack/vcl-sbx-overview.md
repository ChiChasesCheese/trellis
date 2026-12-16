---
id: vcl-sbx-overview
node: stack.sandbox
type: qa
step: 1
---
## Q
Vercel Sandbox 是什么？隔离靠什么实现、有哪些 SDK、默认环境和主要功能是什么？

## A
**每个 sandbox 是一台带自己 Linux 内核的 Firecracker microVM，不与宿主共享运行中的内核，所以能放心跑 agent 生成的不可信代码，还能有 root。**

**隔离：** Firecracker 是 AWS 开源的轻量级虚拟机监控器。容器共享宿主内核，靠 namespace 和 cgroup 隔离，文档承认"容器逃逸是可能的"；microVM 间不共享运行中的内核，里面有 root 和 `sudo`，能跑 Docker、VPN 客户端、FUSE 文件系统。文档称启动毫秒级。

**环境：** 默认镜像 `vercel/sandbox/universal`：当前 Node.js LTS、Python 3.14、常用工具，预装 Claude Code、Codex、Pi、OpenCode、fx。也可用 Ubuntu、Arch、放进 Vercel Container Registry 的自己的 OCI 镜像，或从快照启动。64 GB NVMe 临时盘。

**接入：**
- **SDK：** JavaScript `@vercel/sandbox`；Python 包 `vercel-sandbox`（模块 `vercel.sandbox`，async 接口：`create_sandbox`、`run_command` 等）。
- **CLI：** `sandbox create`、`sandbox exec`、`sandbox stop`。
- **认证：** 推荐 Vercel OIDC token（本地先 `vercel link` 再 `vercel env pull`，部署在 Vercel 上自动提供）；外部 CI 或非 Vercel 环境用 access token。
- 命令可阻塞等待，也可 detached 后台运行并流式读日志。

**主要能力：**
- **持久：** 默认持久，停止时自动快照文件系统，下次调用自动恢复；可手动快照、从快照 fork。
- **Drives：** 可挂载的持久存储，一个 sandbox 最多 4 个。
- **tags：** 键值标签，分类筛选。
- **生命周期 webhook：** 团队 Webhooks 设置里订阅 `sandbox.session.started`、`sandbox.session.expiring`（默认超时前 1 分钟，用来延长会话）、`sandbox.session.stopped`（带停止原因和用量）；端点用 `x-vercel-signature` 头验证；启动失败的会话不发事件。
- **Secure Compute：** 创建时传团队 Secure Compute 网络的 Network ID，公网流量从其固定 IP 出去，并能经 VPC 对等连接访问你自己的 VPC。
- **区域：** 19 个，默认 `iad1`。
- **多 agent 隔离：** 同一 sandbox 里每个 agent 一个 Linux 用户，home 在 `/home/<用户名>`，权限 770、属于该用户的默认组；用户和组名要匹配 `/^[a-z_][a-z0-9_-]*$/` 且不超过 32 字符（非法名立刻失败，防命令注入）。协作时建组，每组共享目录 `/shared/<组名>`，成员互相可读可写（组只有 JS SDK 支持，Python 只有用户）。
- **防火墙与凭据注入：** 控制出站流量；密钥留在沙箱外。
- **端口：** 最多 15 个，暴露的端口有公开 URL，要当心。

**不适合：** 长期托管（用传统 VM 或 Functions）；大数据集长期存储。**典型用法：** AI code interpreter、编码 agent 工作区、每次提交的干净测试环境、临时复现问题。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox；https://vercel.com/docs/sandbox/concepts；https://vercel.com/docs/sandbox/concepts/multi-agent；https://vercel.com/docs/sandbox/concepts/secure-compute；https://vercel.com/docs/sandbox/lifecycle-webhooks（2026-12-15 读）

</details>

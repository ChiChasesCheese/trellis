---
id: vcl-sbx-overview
node: stack.sandbox
type: qa
step: 1
---
## Q
Vercel Sandbox 是什么？隔离靠什么实现、有哪些 SDK、默认环境和主要功能是什么？

## A
**隔离：** 每个 sandbox 是一台独立的 Firecracker microVM（AWS 开源的轻量级虚拟机监控器），带自己的 Linux 内核。对比 Docker 容器：容器共享宿主内核，靠 namespace 和 cgroup 隔离，文档承认"容器逃逸是可能的"；microVM 之间不共享运行中的内核。microVM 里有 root 和 `sudo`，所以能跑 Docker、VPN 客户端、FUSE 文件系统。文档称启动是毫秒级。

**环境：** 默认镜像 `vercel/sandbox/universal`，带当前 Node.js LTS、Python 3.14 和常用工具，还预装了 Claude Code、Codex、Pi、OpenCode 和 fx 这些编码 agent。也可以用 Ubuntu、Arch，或者把自己的 OCI 镜像放进 Vercel Container Registry，或从快照启动。每个 sandbox 有 64 GB 的 NVMe 临时盘。

**接入：**
- **SDK：** JavaScript `@vercel/sandbox`；Python 包 `vercel-sandbox`，模块是 `vercel.sandbox`，接口是 async 的（`create_sandbox`、`run_command` 等）。
- **CLI：** `sandbox create`、`sandbox exec`、`sandbox stop`。
- **认证：** 推荐 Vercel OIDC token（本地先 `vercel link` 再 `vercel env pull`，部署在 Vercel 上自动提供）；在外部 CI 或非 Vercel 环境用 access token。
- 命令可以阻塞等待，也可以 detached 后台运行并流式读日志。

**主要能力：**
- **持久：** 默认持久，停止时自动给文件系统做快照，下次调用自动恢复；可以手动快照、从快照 fork。
- **Drives：** 可挂载的持久存储，一个 sandbox 最多挂 4 个。
- **tags：** 给 sandbox 打键值标签（环境、团队等），用来分类和筛选。
- **生命周期 webhook：** 在团队的 Webhooks 设置里订阅，事件有三个：`sandbox.session.started`、`sandbox.session.expiring`（默认在超时前 1 分钟，用来在超时前延长会话）、`sandbox.session.stopped`（带停止原因和该会话的用量）；你的端点要用 `x-vercel-signature` 头验证请求；启动失败的会话不发事件。
- **Secure Compute：** 创建时传团队 Secure Compute 网络的 Network ID，sandbox 访问公网的流量从该网络的固定 IP 出去，并能经 VPC 对等连接访问你自己的 VPC。
- **区域：** 19 个区域，默认 `iad1`。
- **多 agent 隔离：** 同一个 sandbox 里给每个 agent 建一个 Linux 用户，home 在 `/home/<用户名>`，权限 770、属于该用户的默认组；用户和组名要匹配 `/^[a-z_][a-z0-9_-]*$/` 且不超过 32 字符（非法名立刻失败，防止拼进命令里注入）。需要协作时建组，每个组有共享目录 `/shared/<组名>`，成员互相可读并能写入（组只有 JS SDK 支持，Python 只有用户）。
- **防火墙与凭据注入：** 控制出站流量，出站策略加在宿主上的凭据注入，让密钥留在沙箱外。
- **端口：** 最多开 15 个端口，暴露的端口有公开 URL，要当心。

**不适合：** 长期托管（用传统 VM 或 Functions）；大数据集的长期存储（放数据库或对象存储）。

**最典型的用法：** AI code interpreter（模型写的代码不可预测，放进去跑）、编码 agent 的工作区（克隆仓库、改代码、跑测试）、每次提交的干净测试环境、临时复现问题。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox；https://vercel.com/docs/sandbox/concepts；https://vercel.com/docs/sandbox/concepts/multi-agent；https://vercel.com/docs/sandbox/concepts/secure-compute；https://vercel.com/docs/sandbox/lifecycle-webhooks（2026-12-15 读）

</details>

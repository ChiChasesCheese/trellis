---
id: bagu-k8s-pod-5-launch-failures
node: a.linux.k8s-pod
type: qa
step: 5
---
## Q
**Kubernetes Pod · 容器起不来：权限、镜像、挂载**｜面试题 · 追问

面试官：「一个 Pod 的容器启动就失败，没有业务日志。镜像拉取、用户权限、只读文件系统、挂载这几类问题，你怎么从 `describe` 的输出一眼分开？」

## A
**一句话：** 启动失败发生在应用代码运行之前，所以线索在 Pod 状态里的 `reason`、Events 和 `Last State` 的退出码，不在应用日志里。先看状态词，再按下表查一项。

```mermaid
flowchart TD
  A[Pod 起不来] --> B{状态词}
  B -->|ErrImagePull| C[镜像: tag 或凭据]
  B -->|CreateContainerConfigError| D[配置: 用户 secret]
  B -->|ContainerCreating| E[挂载: FailedMount]
  B -->|CrashLoopBackOff| F[看退出码和上一次日志]
```

| 类别 | describe 里看到 | 原因 | 修法 |
|---|---|---|---|
| 镜像 | `ErrImagePull`，转 `ImagePullBackOff`；Events 有 `not found` 或 `unauthorized` | tag 写错；私有仓库没配 `imagePullSecrets`；仓库限流 | 核对 tag；补 secret |
| 用户 | `CreateContainerConfigError`：`container has runAsNonRoot and image will run as root` | 设了 `runAsNonRoot: true`，镜像却以 root（uid 0）运行 | 设 `runAsUser` 为非 0，或镜像里 `USER` 写数字 uid |
| 属主 | 容器起来又崩，日志是 `Permission denied` | 进程 uid 1000，卷里的文件属主是 root | 设 `fsGroup`，卷的属组就变成它；或 init 容器 `chown` |
| 只读盘 | `Read-only file system`，写 `/tmp` 或 pid 文件时崩 | `readOnlyRootFilesystem: true`，应用要写根目录 | 在写的路径上挂 `emptyDir` |
| 能力 | 非 root 绑 80 端口 `permission denied` | 缺 `NET_BIND_SERVICE` | 只加这一项，或改监听 8080；不用 privileged |
| 挂载 | `ContainerCreating` 卡住，Events 是 `FailedMount: secret "x" not found` | 引用的 Secret、ConfigMap、PVC 不存在或没就绪 | 先建对象 |
| 启动命令 | `Last State: Terminated`，退出码 126（文件不可执行）或 127（命令不存在）；runtime 根本执行不了入口时是 `Reason: StartError`，原因写在 `Message` 里 | 入口脚本没有执行位，或脚本里调用的程序不在镜像里；CPU 架构不对时日志是 `exec format error` | 在目标架构上构建；本地先 `docker run` 同一镜像 |

**例子：** 入口是 `sh -c "check.sh && app"`，`check.sh` 里调用了镜像里没有的 `curl`：shell 报 `curl: not found`，退出码 127，应用一行日志也没有，`Last State` 里只有 `Exit Code 127`。看退出码，不用等日志。

**Staff 层：**
- 事件约 1 小时就过期，之后读 `kubectl get pod -o yaml` 里 `status.containerStatuses`：它是对象自己存的。
- 只在一批镜像上失败，而别的镜像正常：差异在镜像（用户、shell、架构），不在集群。
- 一次只改一项，改完立刻看 `reason` 有没有变；它从 `ErrImagePull` 变成 `CreateContainerConfigError` 就是进了下一关，说明上一类修好了。

<details class="pt" markdown="1"><summary>追问</summary>

- **`fsGroup` 会不会让大卷启动变慢？** 会：挂载时要递归改属组，文件数多的卷启动慢；可设 `fsGroupChangePolicy: OnRootMismatch`，只在根目录属组不对时才改。
- **为什么不直接 `privileged`？** 它放开所有 system call，进程一旦被攻破就等于拿到宿主机；缺哪项权限就加哪一项。

</details>

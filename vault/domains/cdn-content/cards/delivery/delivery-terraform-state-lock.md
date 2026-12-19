---
id: delivery-terraform-state-lock
node: delivery.terraform-kubernetes
type: qa
step: 1
---
## Q
What does Terraform state hold, why must it be remote, and what happens when two engineers run `apply` at once?

## A
State records the bindings between the resources in your configuration and the real objects in the cloud. Terraform expects a one-to-one mapping: each resource instance matches exactly one remote object. Before an operation Terraform refreshes the state from the real infrastructure, then compares configuration, state and reality to build a plan. State lives in a remote backend with locking and access control, never in version control: it can contain secrets (database passwords, generated keys), and a git repository has no lock and no per-reader access. When two applies start together, the backend lock lets the first proceed and makes the second wait (`-lock-timeout`) or fail. `terraform force-unlock <lock id>` removes a lock and is a last resort after you have confirmed that the holder is dead, because the lock is the only thing preventing two writers.

```mermaid
flowchart TD
  A[Config] --> P[Plan]
  S[State refreshed] --> P
  R[Real resources] --> S
  P --> L{Lock free}
  L -->|yes| X[Apply]
  L -->|no| W[Wait or fail]
```

Staff level: keep secrets out of plain variables and out of outputs, because both end up readable in state; use a secret manager and pass references. Give read access to state only to those who could read the secrets anyway.

## Q zh
Terraform state 里存什么，为什么必须放远端？两个工程师同时 `apply` 会怎样？

## A zh
State 记录配置里的资源和云上真实对象之间的绑定。Terraform 要求一对一：每个 resource instance 恰好对应一个远端对象。每次操作前，Terraform 先根据真实基础设施 refresh state，再对比配置、state 和现实，生成 plan。

- **为什么放远端 backend：** 要有锁（lock）和访问控制。state 里可能有密钥（数据库密码、生成的 key），所以不放进版本控制：git 没有锁，也不能按人限制读取。
- **两个人同时 apply：** backend 的锁让第一个继续，第二个等待（`-lock-timeout`）或失败。`terraform force-unlock <lock id>` 只在确认持锁者已经死掉后用，是最后手段，因为锁是防止两个写入者同时改 state 的唯一东西。它只移除锁，不改基础设施。
- **密钥：** 不要放进普通变量和 output，两者都会进入 state；用 secret manager，配置里只传引用。

```mermaid
flowchart TD
  A[Config] --> P[Plan]
  S[State refreshed] --> P
  R[Real resources] --> S
  P --> L{Lock free}
  L -->|yes| X[Apply]
  L -->|no| W[Wait or fail]
```

**Staff 层：** state 的读权限只给本来就能读这些密钥的人；state 文件出现在日志或 CI 产物里，等于密钥泄漏。
- state 丢了或写坏了，Terraform 就不知道哪些资源是它管的，会想重新创建一遍：远端存储开 versioning，坏了可以回滚到上一个版本。

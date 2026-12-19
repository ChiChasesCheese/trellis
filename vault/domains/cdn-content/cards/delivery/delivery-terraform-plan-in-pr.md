---
id: delivery-terraform-plan-in-pr
node: delivery.terraform-kubernetes
type: qa
step: 3
---
## Q
What is a safe Terraform change workflow, and what does a reviewer look for in a plan?

## A
Plan on the pull request, apply from CI only, and apply the plan that was reviewed. Steps: (1) a pull request triggers `terraform plan` and posts the output; (2) a reviewer reads it; (3) after merge, CI applies, ideally from the saved plan file so that what runs is what was reviewed; (4) nobody applies from a laptop, so every change has a record and a lock. Pin provider and module versions and commit the dependency lock file (`.terraform.lock.hcl`), so a plan on Tuesday means what it meant on Monday. The reviewer reads for: lines marked `-/+` (destroy and re-create, so downtime or data loss for stateful resources) and `-` (delete); changes in fields that force replacement; a count of resources that does not match the change described. Protect critical resources with `lifecycle { prevent_destroy = true }` so that a plan which would delete them fails. A scheduled plan with no change expected finds drift; its output is a report to act on, not something to apply blindly.

```mermaid
flowchart TD
  A[Pull request] --> B[CI plan]
  B --> C[Review plan]
  C --> D[Merge]
  D --> E[CI applies plan]
  E --> F[Drift plan]
```

## Q zh
安全的 Terraform 变更流程是什么？reviewer 在 plan 里看什么？

## A zh
**plan 在 pull request 上看，apply 只从 CI 跑，apply 的就是评审过的那份 plan。**

1. pull request 触发 `terraform plan`，把输出贴到 PR。
2. reviewer 读 plan。
3. 合并后 CI 执行 apply，最好用保存的 plan 文件，保证执行的就是评审的。
4. 没有人从笔记本 apply：每次变更都有记录，也走同一把锁。
5. provider 和 module 版本固定，依赖锁文件（`.terraform.lock.hcl`）提交进仓库：周二的 plan 和周一的含义一样。

**reviewer 看什么：**
- `-/+`（销毁再重建）：有状态资源意味着停机或丢数据；`-`（删除）。
- 会强制 replacement 的字段变更。
- 资源数量和 PR 描述的改动对不上。
- 关键资源加 `lifecycle { prevent_destroy = true }`，这样会删除它们的 plan 直接失败。

```mermaid
flowchart TD
  A[Pull request] --> B[CI plan]
  B --> C[Review plan]
  C --> D[Merge]
  D --> E[CI applies plan]
  E --> F[Drift plan]
```

**漂移：** 定时跑一次 plan，预期无变更；有变更就是有人手工改过，输出是要处理的报告，不是直接 apply 的东西。

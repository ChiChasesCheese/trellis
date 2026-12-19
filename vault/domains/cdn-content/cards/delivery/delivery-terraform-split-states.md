---
id: delivery-terraform-split-states
node: delivery.terraform-kubernetes
type: qa
step: 2
---
## Q
How do you organise Terraform for three environments and two teams?

## A
Split state by blast radius and rate of change, and put the shared logic in versioned modules. Layout: `modules/` holds reusable code (network, cluster, service), each module version-tagged. `envs/<env>/<layer>/` holds one root configuration per environment and layer: network (changes rarely, damages everything), cluster, and app (changes daily). Each root has its own state in its own backend path, so a plan touches a small set of resources and a mistake in the app layer cannot delete the network. A root pins the module version it uses (`ref=v1.4.0`), so promoting a module change is a pull request that bumps the version in dev first, then staging, then prod. Layers share values through outputs read by the next layer (a remote-state data source or a plain data lookup). Environments never share state: a test apply cannot touch production.

```mermaid
flowchart TD
  M[Modules] --> D[dev states]
  M --> S[staging states]
  M --> P[prod states]
  P --> N[network]
  P --> C[cluster]
  P --> A[app]
```

Count: 3 environments x 3 layers = 9 states; with two teams owning separate app layers, the app layer becomes one state per team per environment: 3 + 3 + 3 x 2 = 12 states. Staff level: more states means more plans to run and more cross-state outputs; split only where blast radius or ownership differs, not by file size.

## Q zh
三个环境、两个团队，Terraform 怎么组织？

## A zh
**按 blast radius（出错的影响范围）和变化频率拆 state，共用逻辑放进有版本的 module。**

- **目录：** `modules/` 放可复用代码（network、cluster、service），每个 module 打版本 tag；`envs/<env>/<layer>/` 每个环境、每一层一个 root 配置。层分三种：network（很少改，出错影响全部）、cluster、app（每天改）。
- **每个 root 一份 state，在自己的 backend 路径下：** 一次 plan 只涉及一小批资源；app 层的错误删不掉 network。
- **module 版本固定在 root 里**（`ref=v1.4.0`）：升级 module 是一个 pull request，先在 dev 里改版本，再 staging，最后 prod。
- **层之间用 output 传值**（下一层读上一层的 output）。**环境之间不共享 state**：测试环境的 apply 碰不到生产。
- **数一下：** 3 个环境 × 3 层 = 9 个 state；两个团队各管自己的 app 层，app 层变成每团队每环境一份：3 + 3 + 3 × 2 = 12 个 state。

```mermaid
flowchart TD
  M[Modules] --> D[dev states]
  M --> S[staging states]
  M --> P[prod states]
  P --> N[network]
  P --> C[cluster]
  P --> A[app]
```

**Staff 层：** state 越多，要跑的 plan 越多，跨 state 的 output 越多；只在 blast radius 或归属不同的地方拆，不要因为文件大而拆。

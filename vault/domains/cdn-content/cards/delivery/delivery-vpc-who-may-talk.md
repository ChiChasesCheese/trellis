---
id: delivery-vpc-who-may-talk
node: delivery.vpc-network
type: qa
step: 2
---
## Q
In a VPC, how do security groups differ from network ACLs? How do you reach managed services privately and connect to other networks, and what mistakes are common?

## A
A security group is stateful, attached to a network interface, and has allow rules only: if a request is allowed, its response is allowed regardless of the rules in the other direction. A network ACL is stateless, attached to a subnet, with ordered allow and deny rules, so return traffic needs its own rule. VPC endpoints reach managed services over private addresses: a gateway endpoint (S3, DynamoDB) is a route-table target; an interface endpoint is a private IP in your subnet. This avoids the public internet and NAT data charges (NAT gateways bill per hour and per GB processed). VPC peering joins two VPCs privately; it is not transitive and the CIDR ranges must not overlap. A transit gateway is a regional router for many VPCs and VPNs.

```mermaid
flowchart TD
  A[Cannot connect] --> B[DNS resolves]
  B --> C[Route exists]
  C --> D[SG allows]
  D --> E[ACL allows both]
  E --> F[Listener on port]
```

Common mistakes: (1) NAT gateway put in a private subnet, which has no route to the internet gateway; (2) overlapping CIDRs, found only when you try to peer; (3) a network ACL allows inbound 443 but blocks the ephemeral return ports; (4) assuming A to B and B to C peering gives A to C. Debugging: "connection refused" means the host answered and nothing listens; a timeout means something dropped the packet. VPC flow logs show accepted and rejected traffic per interface (they are collected outside the traffic path, so they add no latency); the Reachability Analyzer traces a path hop by hop without sending traffic.

## Q zh
VPC 里 security group 和 network ACL 有什么不同？怎样私有访问托管服务、连接别的网络，常见错误有哪些？

## A zh
| 项 | Security group | Network ACL |
|---|---|---|
| 挂在 | 网络接口（实例） | subnet |
| 状态 | stateful：请求放行，回包自动放行 | stateless：回包要单独一条规则 |
| 规则 | 只有 allow | allow 和 deny，按序号匹配 |

- **Endpoint：** gateway endpoint（S3、DynamoDB）是 route table 里的一个目标；interface endpoint 是你 subnet 里的一个私有 IP。流量不走公网，也不过 NAT gateway（NAT 按小时和每 GB 处理量计费）。
- **Peering：** 两个 VPC 私有互通；不可传递（A 连 B、B 连 C，A 到不了 C），CIDR 不能重叠。很多个 VPC 用 transit gateway（区域级路由器），办公室或客户用 VPN 或专线。
- **地址规划：** 要互连的网络之间地址段不能重叠，也不能和集群的 Pod、Service 地址段重叠。

```mermaid
flowchart TD
  A[连不上] --> B[DNS 能解析]
  B --> C[有路由]
  C --> D[SG 放行]
  D --> E[ACL 双向放行]
  E --> F[端口有监听]
```

**四个常见错误：**
1. NAT gateway 放进私有 subnet：它没有通往 internet gateway 的路由，出不去。
2. 地址段重叠：到要做 peering 时才发现。
3. ACL 放行了入站 443，却挡了回程的临时端口。
4. 以为 peering 可以传递。

**排查：** `refused` 是主机回了、端口没人监听；超时是中间有东西丢了包。VPC flow logs 记录每个网络接口上被接受和被拒绝的连接（在流量路径之外采集，不增加延迟）；Reachability Analyzer 不发流量就能逐跳分析路径。账单上最容易出乎意料的是 NAT gateway 的处理费和跨 AZ 传输。

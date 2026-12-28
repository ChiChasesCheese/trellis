---
id: delivery-vpc-drawn-once
node: delivery.vpc-network
type: qa
step: 1
---
## Q
Explain a VPC with public and private subnets. Trace an outbound request from a worker in a private subnet, and an inbound request from a user.

## A
A VPC is a private virtual network with its own CIDR block (an address range such as 10.0.0.0/16), split into subnets, normally one or more per availability zone (AZ); a subnet lives in exactly one AZ. A subnet is public only because its route table has a route `0.0.0.0/0` to an internet gateway; a private subnet has no such route. Outbound from a private subnet: the route table sends `0.0.0.0/0` to a NAT gateway placed in a public subnet; the NAT gateway rewrites the source to its Elastic IP and goes out through the internet gateway; replies are translated back. Nothing on the internet can start a connection to the private instance. Inbound from a user: internet gateway, then a load balancer in the public subnet, then the instance in the private subnet.

```mermaid
flowchart TD
  U[Internet] --> IGW[Internet gw]
  IGW --> LB[Load balancer]
  LB --> W[Worker private]
  W --> NAT[NAT gateway]
  NAT --> IGW
```

Staff level: put one zonal NAT gateway (the default kind) in each AZ that has workers, because traffic from another AZ pays cross-zone transfer and it is a single-AZ failure point; a regional NAT gateway spreads across AZs by itself. Workers and sandboxes run in private subnets so that egress is controlled and a fixed NAT Elastic IP is the address a customer allow-lists.

## Q zh
解释带公有子网和私有子网的 VPC。追踪私有子网里 worker 发出的请求，以及用户发来的请求。

## A zh
VPC 是一个有自己 CIDR block（地址段，如 10.0.0.0/16）的私有虚拟网络，切成多个 subnet，通常每个 availability zone（AZ）一个或几个；一个 subnet 只在一个 AZ 里。subnet 是公有的，只因为它的 route table 里有一条 `0.0.0.0/0` 指向 internet gateway 的路由；私有 subnet 没有这条路由。

- **出站（私有子网里的 worker 访问外网）：** route table 把 `0.0.0.0/0` 指给放在公有 subnet 里的 NAT gateway；NAT gateway 把源地址换成它的 Elastic IP，经 internet gateway 出去，回包再换回来。互联网上没人能主动连进这台实例。
- **入站（用户访问）：** internet gateway，再到公有 subnet 里的 load balancer，再到私有 subnet 里的实例。

```mermaid
flowchart TD
  U[Internet] --> IGW[Internet gw]
  IGW --> LB[Load balancer]
  LB --> W[Worker private]
  W --> NAT[NAT gateway]
  NAT --> IGW
```

**Staff 层：**
- 每个有 worker 的 AZ 放一个 zonal NAT gateway（默认类型）：别的 AZ 的流量要付跨区传输费，而且它只在一个 AZ，是单点。regional NAT gateway 则会自动扩到多个 AZ。
- 沙箱和 worker 放私有 subnet，是为了出口可控；NAT 的 Elastic IP 是固定的，客户可以把它加进白名单。
- 名字是 AWS 的；其他云的概念相同，名字不同。

---
id: vcl-sbx-security-challenge
node: stack.sandbox
type: qa
step: 5
---
## Q
Vercel Sandbox 的安全边界在哪？公开的 100 万美元安全挑战发现了什么，承认了哪些残余风险？

## A
**边界是每个 sandbox 一台 microVM 加出站防火墙；公开挑战没有客户数据泄露，但内核零日说明边界之下的宿主内核也是攻击面；公开承认的残余风险是同机共享硬件的时序隐蔽信道。**

**边界：** Firecracker microVM，独立内核、私有文件系统和网络命名空间、资源限制和自动超时；快照静态加密；SOC 2 Type II。

**残余风险：** 同宿主的 sandbox 共享物理硬件，两个合作的工作负载可经 CPU 缓存、内存或存储的时序变化交换低带宽信号（隐蔽信道），不需网络。文档称它是概率性的，只传双方事先约定的信号，不给对别人数据的直接访问；任何多租户平台都无法完全消除；威胁模型包含它的客户应联系 Vercel。

**$100 万挑战（HackerOne，两周）：**
- 1,285 份报告：877 重复、319 不适用、57 有效、32 仅供参考；赏金 $242,000；分级 1 严重、5 高危、9 中危、42 低危，中低危多是策略边界小缺口（如防火墙规则与文档不符）。
- **Linux 内核零日：** microVM 内发特制数据包，可泄露宿主内存、使宿主崩溃、在宿主执行代码。内存泄露在 Vercel 生产 sandbox 上演示；崩溃和代码执行在研究者自配的同款 KVM 与 Firecracker 机器上演示。Vercel 与 AWS 等合作修补，CVE 待定。
- **第一天最被看重的一份：** snapshot 时控制面记录数据落点（`{storage_url, size, checksum}`），答案由 microVM 里的软件返回，宿主服务却信了。研究者改写响应，把自己两个账号的快照存储对象对调，恢复"自己的"快照就拿到对方整个文件系统。限制：定位受害者要他那份快照的内部存储 key（随机 96 位，不经 API 暴露）。一周内修复：快照对象绑定项目、创建移到宿主侧服务、校验存储路径。
- Vercel 实习生发现的跨租户泄露：device-mapper 存储层让 sandbox 读到已删除 sandbox 回收的磁盘块。
- **Trail of Bits** 源码白盒审查 4 个工程师周，20 条发现，认为虚拟化边界本身可靠（设备模型刻意做小）。三条建议，Vercel 已实施：
  1. **不信任客体（guest）：** 控制面不接受 microVM 里软件返回的值，跨边界的值在服务端推导或用客体拿不到的密钥签名（即上面的快照漏洞）。
  2. **一个策略一个决策者：** 出口策略原被多个子系统各自解析、不总一致；改为每种数据类型一个规范化函数、每个决策一个组件，策略变化时重新校验连接。
  3. **假设下一个零日会来：** 内核及时更新、缩小攻击面、禁用嵌套虚拟化、Firecracker jailer 限权运行每个 microVM 进程。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox/concepts/security；https://vercel.com/blog/findings-from-the-1-million-dollar-vercel-sandbox-challenge（2026-12-15 读）

</details>

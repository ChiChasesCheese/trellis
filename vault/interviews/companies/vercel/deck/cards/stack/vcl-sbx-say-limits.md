---
id: vcl-sbx-say-limits
node: stack.sandbox
type: qa
step: 8
---
## Q
面试里被问"一个沙箱服务需要哪些限额和生命周期控制，才能防止一次运行拖垮整个机队或账单"，怎么答？

## A
**口述顺序：**
1. 单个沙箱：vCPU、内存、磁盘、进程数的上限，加墙钟超时。Vercel：默认 5 分钟，可延长；最长 session Hobby 45 分钟，Pro 与 Enterprise 24 小时；最大 8 vCPU（Pro）、32（Enterprise），每 vCPU 2 GB，64 GB 临时盘。
2. 每个租户：并发数（Hobby 10，Pro 10,000）和创建速率。创建速率不是固定上限，而是随持续使用爬升（Pro 起步 150 vCPU/分钟，每分钟加 500，封顶 5,000，空闲 10 分钟回落），既能吸收突发，又不让新账号一下子压垮机队。
3. 生命周期：用完立即停；空闲仍计内存费用。
4. 计费模型：Active CPU 加分配内存，等 LLM 的时间不计 CPU，对大部分时间在等的 agent 最合理。
5. 防护：删除限速（每团队每秒 20 次）、控制面配额、快照过期、drive 配额，防止存储静默增长。

**追问与一句话回答：**
- **为什么按 vCPU 而不是按个数限速？** 一个 32 vCPU 的沙箱和一个 1 vCPU 的沙箱对机队的压力差 32 倍。
- **怎么防一个循环不停创建沙箱？** 配额加预算告警；在代码里给每次运行设上限并按租户打标签归因。
- **超限怎么办？** Hobby 暂停创建；试用期返回 HTTP 402；Pro 按量计费，要靠 Spend Management 告警。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox/pricing（2026-12-15 读）

</details>

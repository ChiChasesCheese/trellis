---
id: vcl-sbx-say-state
node: stack.sandbox
type: qa
step: 9
---
## Q
面试里被问"沙箱状态该临时还是持久？快照和预热怎么缩短启动和准备时间"，怎么答？

## A
**一次性代码解释器要干净状态、冷启动快；多天工作区要状态不丢、恢复快；快照省依赖安装，drive 放要保留和共享的文件。**
1. 临时：每次干净、无物可泄露，适合一次性代码解释器。持久：停止时自动快照、恢复时还原，适合多天编码工作区；Vercel 默认持久。
2. 快照跳过依赖安装，恢复比新建快；会过期（默认最后一次使用后 30 天）并占存储费。
3. 冷启动 = 启动 VM + 加载运行时 + 加载代码。文档的缓解：快照、小镜像、工作数据放 drive；预热池文档没提。
4. 长期数据放数据库或对象存储；drive 是独立于沙箱的持久盘。

**追问：**
- **快照还是 drive？** 环境（装好的工具）用快照或镜像；要保留的文件用 drive：可共享、可做版本、不会 30 天过期。
- **为什么不全持久？** 残留会带进下一次，对不可信的一次性执行是泄露面。
- **并发读同一份数据？** 多个 sandbox 经 drive 快照只读挂载，同一时间只有一个读写挂载。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox/concepts/snapshots；https://vercel.com/docs/sandbox/concepts（2026-12-15 读）

</details>

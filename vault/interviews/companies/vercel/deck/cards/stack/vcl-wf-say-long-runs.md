---
id: vcl-wf-say-long-runs
node: stack.workflow
type: qa
step: 10
---
## Q
面试里被问"一个 run 有几万个事件，会坏在哪、怎么修"，怎么答？

## A
**历史越长越慢；先估事件预算，再拆子 workflow、批量处理或开 QuickJS 快照。**
1. 每次恢复重放所有事件：超过约 2,000 个就明显变慢；默认运行时到 25,000 个直接失败（`MAX_EVENTS_EXCEEDED`），不自恢复；单次重放上限 240 秒。
2. 先估预算：step 3 个事件，重试再加，sleep 2 个，hook 至少 2 个；agent 循环每轮两个 step 约 6 个，上限约 4,000 轮。
3. 拆子 workflow，每个独立工作自己记账。
4. 一个 step 处理一批 item，少写事件。
5. QuickJS 运行时每 1,000 个事件做一次内存快照，恢复只重放之后的事件，取消上限。
6. 载荷要小，大块数据放对象存储只传引用（单个 50 MB，run 实体存储 2 GB）。

**追问：**
- **别的系统？** continue-as-new（带状态启动全新 run）或子 workflow。
- **快照代价？** workflow 代码必须能在 QuickJS 里跑（不能用 `Intl`、`WebAssembly` 等），只对新启动的 run 生效。
- **怎么知道快撞上限？** 超过 20,000 个事件时 run 页面提示优化；自己按步数估算并告警。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/workflows/pricing；https://vercel.com/docs/workflows/concepts（2026-12-15 读）

</details>

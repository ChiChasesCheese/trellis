---
id: vcl-wf-say-long-runs
node: stack.workflow
type: qa
step: 10
---
## Q
面试里被问"一个 run 有几万个事件，会坏在哪、怎么修"，怎么答？

## A
**口述顺序：**
1. 重放成本随历史增长：每次恢复都重放所有事件，所以超过约 2,000 个事件就明显变慢；Vercel 默认运行时到 25,000 个事件直接失败（`MAX_EVENTS_EXCEEDED`），而且不会自己恢复；单次重放还有 240 秒上限。
2. 先估预算：一个 step 正常 3 个事件、重试再加、sleep 2 个、hook 至少 2 个。agent 循环每轮两个 step 约 6 个事件，所以上限折合约 4,000 轮。
3. 修法一：拆子 workflow，每个独立工作自己记账。
4. 修法二：一个 step 处理一批 item，少写事件。
5. 修法三：Vercel 的 QuickJS 运行时每 1,000 个事件做一次内存快照，恢复时只重放之后的事件，并取消上限。
6. 载荷要小，大块数据放对象存储，只传引用（单个载荷上限 50 MB，单个 run 实体存储 2 GB）。

**追问与一句话回答：**
- **别的系统怎么做？** 常见做法是 continue-as-new（带着状态启动一个全新的 run）或子 workflow。
- **快照有什么代价？** 必须保证 workflow 代码能在 QuickJS 里运行（不能用 `Intl`、`WebAssembly` 等），而且只对新启动的 run 生效。
- **怎么知道快撞上限了？** run 页面在超过 20,000 个事件时提示优化；自己也可以按步数估算并告警。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/workflows/pricing；https://vercel.com/docs/workflows/concepts（2026-12-15 读）

</details>

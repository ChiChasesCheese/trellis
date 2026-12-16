---
id: vcl-wf-replay-determinism
node: stack.workflow
type: qa
step: 2
---
## Q
`"use workflow"` 和 `"use step"` 底层怎么做到崩溃后接着跑？为什么 workflow 函数里不能随便写代码？

## A
**重放（replay）机制：** workflow 函数每次恢复都从头重新执行。执行到某个 step 时，如果事件日志里已经有这一步的结果，就直接返回记录的结果而不再运行；没有记录的第一个 step 才真正执行，结果追加进日志，workflow 随即挂起。这样局部变量靠重放重建，不用序列化整个调用栈。

```mermaid
sequenceDiagram
  participant W as workflow
  participant L as 事件日志
  participant S as step
  W->>S: 第1次：调 A
  S->>L: 记录 A 的结果
  Note over W: 挂起，不占算力
  W->>W: 恢复：从头重放
  W->>L: A 已记录，直接取
  W->>S: 调 B，真正执行
  S->>L: 记录 B 的结果
```

**所以 workflow 必须确定性（deterministic）：** 同样的日志必须把函数带到同样的位置。
- workflow 跑在受限的沙箱里，没有完整 Node.js，可用的 npm 包也受限；`Date` 是逻辑时钟：run 创建时间，直到第一个 step 结果、hook 载荷或等待完成到达，之后是该事件被记录的时间，随后续事件推进，每次重放都相同；`Math.random` 和 `crypto.randomUUID` 用 run 的种子，重放产生相同的序列，所以用它们是安全的。
- 但"固定的种子随机数"不是秘密：要生成令牌、密钥，放进 step。
- 凡是有副作用或依赖外部状态的事——调 API、写数据库、读文件、读会变的环境——都放进 step。step 有完整 Node 权限，自动重试，结果落日志。
- 参数按值传递（序列化），在 step 里修改对象不会影响 workflow 里的变量；要返回新数据。
- 如果 step 在 workflow 之外被调用，指令不起作用，就是普通函数：没有重试也没有可观测性。
- 开了 QuickJS 运行时后，workflow 函数里还不能用 `Intl`、`crypto.subtle`、`WebAssembly`、`Atomics`，要放进 step。

**常见错误：** 在 workflow 里用 `Date.now()` 比较时间不会出错（逻辑时钟），但全局 `fetch` 在 workflow 函数里**不可用，会直接抛错**（`Global "fetch" is unavailable in workflow functions`）；底层调用 `fetch` 的库（如 AI SDK 的 `generateText`）也一样。解法是把调用放进 step，或从 `workflow` 包导入它提供的 `fetch`。循环里的分支依赖某个外部可变量，重放走到不同分支，日志就对不上。

**Python 的最小示意**（说明重放语义，不是 SDK 的实现）：

```python
class Suspend(Exception): ...

class Run:
    def __init__(self, log): self.log, self.i = log, 0
    def step(self, fn, *args):
        if self.i < len(self.log):            # 已有记录：不执行，直接返回
            self.i += 1
            return self.log[self.i - 1]
        self.log.append(fn(*args))             # 第一个没记录的 step 才真执行
        raise Suspend()                        # 真实系统在这里结束本次调用

def workflow(run, order_id):                   # 必须确定性：只做编排
    order = run.step(fetch_order, order_id)
    pay = run.step(charge, order)
    return {"order": order_id, "pay": pay}
```

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/workflows/concepts；https://workflow-sdk.dev/docs/foundations/workflows-and-steps；https://workflow-sdk.dev/docs/api-reference/workflow-globals；https://workflow-sdk.dev/docs/errors/fetch-in-workflow（2026-12-15 读）

</details>

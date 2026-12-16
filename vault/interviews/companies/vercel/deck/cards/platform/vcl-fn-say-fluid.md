---
id: vcl-fn-say-fluid
node: platform.functions
type: qa
step: 9
---
## Q
面试里被问"Vercel 的 Fluid compute 比传统 serverless 改变了什么，为什么适合 agent"，怎么答？

## A
**口述顺序：**
1. **痛点：** 传统 serverless 一个实例一个调用，agent 的调用大部分时间在等模型，实例闲着也被占着，并发多就要起很多实例，冷启动多、内存按整段时间计费。
2. **做法：** 多个调用共享同一个函数实例（Node.js 和 Python），先用已有空闲资源再扩容，这是实例内并发。
3. **计费：** Active CPU（只在代码真占 CPU 时计）加 Provisioned Memory（实例存活期间计）。等 LLM 的 30 秒里只有几十毫秒是 CPU；十个并发请求共享一份内存。
4. **后台工作：** `waitUntil` 让响应发出后继续跑日志之类的后台任务。
5. **代价要说出来：** 隔离是进程级，不是每个调用一个 microVM，所以模块作用域里的可变状态会在并发请求间泄露；未捕获异常时 Fluid 让在飞的请求先完成再停进程。
6. **时长：** 默认 300 秒，Pro 和 Enterprise 最长 800 秒，1800 秒是 beta；更长的 agent 任务放进 Workflow，每步在上限之内。

```mermaid
flowchart TB
  A["多个调用"] --> B["同一实例"]
  B --> C["CPU 忙才计费"]
  B --> D["内存按实例计一次"]
  B --> E["全局状态要小心"]
```

**追问与一句话回答：**
- **为什么不用 microVM 隔离函数？** 启动慢、空闲浪费；函数跑的是自己的可信代码，microVM 留给不可信代码的 Sandbox。
- **默认从哪天开始？** 2025-04-23 起新项目默认开。
- **冷启动怎么减？** 字节码缓存（Node.js 20+，只在生产）、实例复用、生产部署预热、可用区再区域的故障转移。
- **一个例子的数字？** iad1，2 GB，等 30 秒用 40 毫秒 CPU：CPU 约 $0.0000014，独占内存约 $0.000177；10 个并发共享时内存不翻 10 倍。
- **函数里的全局变量为什么危险？** 共享进程，一个请求写的值，下一个并发请求能读到。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/fluid-compute；https://vercel.com/docs/functions/usage-and-pricing；https://vercel.com/docs/functions/limitations（2026-12-15 读）

</details>

---
id: vcl-fn-say-fluid
node: platform.functions
type: qa
step: 9
---
## Q
面试里被问"Vercel 的 Fluid compute 比传统 serverless 改变了什么，为什么适合 agent"，怎么答？

## A
**口述（6 点）：**
1. **痛点：** 传统 serverless 一个实例一个调用；agent 大部分时间在等模型，实例闲着也被占着，并发多就起很多实例，冷启动多、内存按整段时间计费。
2. **做法：** 多个调用共享同一函数实例（Node.js 和 Python），先用空闲资源再扩容，即实例内并发。
3. **计费：** Active CPU（代码真占 CPU 才计）加 Provisioned Memory（实例存活期间计）。等 LLM 的 30 秒里只有几十毫秒是 CPU；十个并发请求共享一份内存。
4. **后台：** `waitUntil` 让响应发出后继续跑日志之类的后台任务。
5. **说出代价：** 隔离是进程级，不是每调用一个 microVM，模块作用域里的可变状态会在并发请求间泄露；未捕获异常时 Fluid 让在飞请求先完成再停进程。
6. **时长：** 默认 300 秒，Pro 和 Enterprise 最长 800，1800 是 beta；更长的 agent 任务放 Workflow，每步在上限内。

```mermaid
flowchart TB
  A["多个调用"] --> B["同一实例"]
  B --> C["CPU 忙<br/>才计费"]
  B --> D["内存按<br/>实例计一次"]
  B --> E["全局状态<br/>要小心"]
```

**追问：**
- **为何不用 microVM 隔离函数？** 启动慢、空闲浪费；函数跑自己的可信代码，microVM 留给跑不可信代码的 Sandbox。
- **何时默认？** 2025-04-23 起新项目默认开。
- **冷启动怎么减？** 字节码缓存（Node.js 20+，仅生产）、实例复用、生产部署预热、可用区再区域的故障转移。
- **数字例子？** iad1，2 GB，等 30 秒用 40 毫秒 CPU：CPU 约 $0.0000014，独占内存约 $0.000177；10 并发共享内存不翻十倍。
- **全局变量为何危险？** 共享进程，一个请求写的值下一个并发请求能读到。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/fluid-compute；https://vercel.com/docs/functions/usage-and-pricing；https://vercel.com/docs/functions/limitations（2026-12-15 读）

</details>

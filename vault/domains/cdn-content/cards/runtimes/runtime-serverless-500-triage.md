---
id: runtime-serverless-500-triage
node: runtimes
type: qa
---
## Q
A serverless route returns 500s. In what order do you query, and which result rules out which cause? Give the spoken answer.

## A
**Query from the cheapest one that splits the most causes to the most expensive; each step rules something out.**

```mermaid
flowchart TB
    A["group failures"] --> B{"one deploy?"}
    B -->|"yes"| X["bad deploy<br/>or env"]
    B -->|"no"| C{"duration?"}
    C -->|"at the max"| T["timeout"]
    C -->|"very short"| E["app error"]
    C -->|"varies"| D{"tracks load?"}
    D -->|"yes"| P["pool or<br/>throttle"]
    D -->|"no"| M["memory or init"]
```

1. **Group by route, deployment, status, region.** One deployment and a start at deploy time means a bad deployment or environment variable.
2. **Duration histogram of the failed requests only.** A spike at the configured maximum is a timeout; very short is an exception or startup crash; a spread needs more splitting.
3. **Error message class:** `ECONNREFUSED` (nothing listening, wrong address), `ENOTFOUND` (DNS), `ETIMEDOUT` (unreachable or slow), `too many clients` (connection exhaustion), `undefined` (missing configuration).
4. **Per external host failure rate and latency.** One host at 40% failures with durations near its timeout is the upstream.
5. **Errors against concurrency.** Linear growth with concurrent instances points to database connections or throttling; fix with a pooler or concurrency cap, not more instances.
6. **Memory and start type.** Peak memory near the limit is out-of-memory; failures only on cold starts is initialization.

Spoken answer: "I split by route and deployment first; then the duration histogram of just the failing requests, which separates timeouts from exceptions in one query; then error class and per-host failure rates; then concurrency and memory. 502 and 504 on a serverless platform usually mean the function crashed or timed out, so they still start in my code."

## Q zh
一个 serverless 路由返回 500。按什么顺序查询？每个结果排除哪个原因？给出口述答案。

## A zh
**从"最便宜且能劈开最多原因"的查询做到最贵的，每一步都排除点什么。**

```mermaid
flowchart TB
    A["按路由分组"] --> B{"仅一个部署？"}
    B -->|"是"| X["坏部署或<br/>环境变量"]
    B -->|"否"| C{"失败耗时？"}
    C -->|"贴着上限"| T["超时"]
    C -->|"很短"| E["异常或崩溃"]
    C -->|"分散"| D{"随并发上升？"}
    D -->|"是"| P["连接或限流"]
    D -->|"否"| M["内存或初始化"]
```

1. **按路由、部署、状态码、区域分组。** 只在一个部署且起点就是部署时刻，是坏部署或环境变量。
2. **只对失败请求画耗时直方图。** 堆在配置上限处是超时；很短是异常或启动即崩溃；分散则继续切。
3. **错误信息类别：** `ECONNREFUSED`（没人监听、地址错）、`ENOTFOUND`（DNS）、`ETIMEDOUT`（不可达或太慢）、`too many clients`（连接耗尽）、`undefined`（缺配置）。
4. **按外部主机看失败率和延迟。** 某主机 40% 失败、耗时贴近它的超时值，就是上游。
5. **错误对并发作图。** 随并发实例线性增长，指向数据库连接或限流；解法是连接池代理或并发上限，不是加实例。
6. **内存与启动类型。** 峰值贴近上限是内存不足；只在冷启动失败是初始化问题。

口述："我先按路由和部署分组；再只看失败请求的耗时直方图，一条查询分开超时和异常；然后是错误类别和按主机的失败率；最后并发和内存。serverless 上的 502 和 504 通常是函数崩了或超时了，所以仍然先查我的代码。"

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《FUNCTION_INVOCATION_TIMEOUT》（在运行时日志里按路由和 504 过滤，对比耗时与配置上限）、《FUNCTION_THROTTLED》（慢上游让并发调用堆积；https://vercel.com/docs/errors/FUNCTION_THROTTLED ，2026-12-15 读）；Node.js System Errors（nodejs.org/api/errors.html，2026-12-15 读）。

</details>

---
id: problems-backend-drills-web-crawler
node: problems.backend-drills.web-crawler
type: qa
step: 1
---
## Q
不联网实现一个爬虫：广度优先带深度上限，用规范化后的 URL 做已访问集合，同一主机限速，遵守 robots.txt，并发有上限。测试用一张假的网页表。怎么写，哪几个测试最能抓出错误？

## A
**固定数量的 worker 从一个队列取待爬的 `(url, 深度)`；登记已访问和入队放在同一段没有 `await` 的代码里；每个主机一把锁加一个"上次请求时间"。**

```mermaid
flowchart TD
    A[队列 url 加深度] --> B[固定数量的 worker]
    B --> C[该主机的锁和间隔]
    C --> D[fetch]
    D -->|200| E[链接规范化后登记入队]
    D -->|301 302| F[目标入队 深度不变]
    E --> A
    F --> A
```

```python
def normalize(url):                              # 同一个页面的不同写法归成一个键
    u = urlsplit(url)
    host = u.netloc.lower().removesuffix(":80").removesuffix(":443")
    return urlunsplit((u.scheme.lower(), host, u.path.rstrip("/") or "/", u.query, ""))   # 去掉 #fragment

def push(url, depth):                            # 登记和入队之间没有 await：不会有两个 worker 同时登记
    url = normalize(url)
    if url not in seen and allowed(url):         # robots.txt 不许的，连登记都不用
        seen.add(url); q.put_nowait((url, depth))

async def worker():
    loop = asyncio.get_running_loop()
    while True:
        url, d = await q.get()
        try:
            host = urlsplit(url).netloc
            async with locks[host]:              # 同一主机一次一个，间隔 delay
                await asyncio.sleep(max(0, last.get(host, 0) + delay - loop.time()))
                last[host] = loop.time()
            status, location, links = await fetch(url)
            if status == 200:
                pages.append(url)
                for l in links:
                    if d < max_depth: push(urljoin(url, l), d + 1)
            elif status in (301, 302) and location:
                push(urljoin(url, location), d)  # 跳转不加深度
        finally:
            q.task_done()
```

主函数建 `workers` 个任务、等 `q.join()`、再取消它们。假网页表里放了环（`/x` 链回 `/`）、`/x#frag` 和 `http://A.com/y/` 这类重复写法、`/y` 跳转到 `/z`、一个 robots 不许的 `/private`、两个主机互相链接。三个测试：

| 测试 | 断言 |
|---|---|
| 环、跳转、规范化、robots | 每个页面只取一次；`/private` 没发请求；跳转目标 `/z` 被取到 |
| 深度 | `max_depth=1` 时，深度 2 和 3 的页面一个都没取 |
| 并发和间隔 | 取页时同时在飞的请求数不超过 3；同一主机相邻请求的间隔不小于 0.025 秒（`delay=0.03`）；两个主机的请求交错 |

**坑：** 每发现一个链接就 `create_task`：任务数随待爬数量增长，内存和连接数都失控，robots 和限速也管不住。固定 worker 数加队列，才有真正的上界。

- **robots.txt 在入队时判断**：不许爬的 URL 不进队列、也不占已访问集合
- **限速锁按主机**：两个主机互不等待，同一主机串行；锁里睡眠，同主机的其他 worker 排在后面
- **跳转不加深度**：跳转是同一个页面换了地址，加深度会让深度上限误伤

<details class="pt" markdown="1"><summary>追问</summary>

- 为什么 `seen` 不会有竞争？asyncio 在 `await` 处才切换任务，`push` 里没有 `await`；换成线程，就必须给 `seen` 加锁，或者用线程安全的集合
- 怎样礼貌？`robots.txt` 的 `Crawl-delay` 当作 `delay`；对 429 和 503 要退避，不能立刻重试

</details>

**知识点：** 广度优先（BFS）、规范化与去重（Normalisation）、有界并发（Bounded Concurrency）

---
id: msd-agents-code-review-intake
node: agents.code-review
type: qa
step: 3
---
## Q
**深挖 · GitHub 接入：App、webhook、验签、幂等、取消**｜AI code review bot

面试官：「GitHub 用 webhook（事件发生时 GitHub 向你的 URL 发一个 HTTP POST）通知你 PR 有变化。怎么接才不会漏评、重复评或被伪造的请求骗？开发者连推三个提交时怎么办？」

## A
**一句话。** 注册成 GitHub App 并只申请必需权限；接收器只做三件事——验签、写入以（PR，head sha）为主键的运行行（兼作去重和入队）、立刻返回；真正的评审在队列后面异步跑，每个（PR，head sha）一条运行，新提交到来时把旧运行标为被取代并取消。

```mermaid
sequenceDiagram
  autonumber
  participant G as GitHub
  participant R as 接收器
  participant D as 去重表
  participant Q as 队列
  participant W as 评审运行
  G->>R: 推送新提交事件
  R->>R: 验 X-Hub-Signature-256
  R->>D: 记 X-GitHub-Delivery
  R->>Q: 入队 repo pr head_sha
  R-->>G: 202 在 10 秒内
  Q->>W: 取消旧运行 启动新运行
```

**权限与事件（最小化）。**
- **仓库权限：** Pull requests 读写（发 review）、Contents 只读（读代码）、Metadata 只读（必选）；需要在 PR 页面显示状态再加 Checks 写。不申请 Contents 写：机器人只建议，不推代码。
- **订阅事件：** `pull_request`（动作 `opened`、`reopened`、`synchronize`＝推了新提交、`ready_for_review`＝草稿转正式），手动触发再订阅 `issue_comment`。GitHub 的最佳实践也是只订阅需要的事件，并先看 `X-GitHub-Event` 头和 `action` 字段再处理。

**验签与快速应答。** GitHub 用 webhook 密钥对原始请求体做 HMAC-SHA256，放进 `X-Hub-Signature-256` 头；接收器对**原始字节**重算并用常量时间比较，对不上返回 401。GitHub 要求 10 秒内返回 2xx，否则算投递失败，所以接收器不拉 diff、不调模型。
```python
import hashlib, hmac, json, sqlite3
db = sqlite3.connect(":memory:")   # 生产里是主库；这里用内存库让代码可直接运行
db.execute("""CREATE TABLE runs(repo INT, pr INT, sha TEXT, delivery TEXT,
              status TEXT, PRIMARY KEY (repo, pr, sha))""")
WANTED = {"opened", "reopened", "synchronize", "ready_for_review"}

def handle(raw: bytes, headers: dict, secret: bytes) -> int:
    mac = hmac.new(secret, raw, hashlib.sha256).hexdigest()
    if not hmac.compare_digest("sha256=" + mac, headers.get("x-hub-signature-256", "")):
        return 401
    ev = json.loads(raw)
    if headers["x-github-event"] != "pull_request" or ev["action"] not in WANTED:
        return 202
    repo, pr, sha = ev["repository"]["id"], ev["number"], ev["pull_request"]["head"]["sha"]
    with db:  # 一个事务：运行行落盘才算"已记录"，失败就抛异常、不留痕迹
        new = db.execute("INSERT OR IGNORE INTO runs VALUES (?,?,?,?, 'queued')",
                         (repo, pr, sha, headers["x-github-delivery"])).rowcount
        if new:  # 只有新的 head sha 才取代同 PR 的旧运行
            db.execute("""UPDATE runs SET status='superseded' WHERE repo=? AND pr=?
                          AND sha!=? AND status IN ('queued','running')""", (repo, pr, sha))
    return 202
```
这段代码已经跑过测试：同一 head sha 的重复投递只产生一行；新 sha 到来后旧行变 `superseded`；签名错误返回 401。工作线程直接轮询 `status='queued'` 的行（或由发件箱中继推到消息队列），所以"行存在"就等于"一定会被处理"。

**幂等与取消。**
- **去重键在哪里设：** 这是我的设计取舍。常见的错误写法是先在 Redis 里 `SET NX` 记下 delivery id、再入队：入队失败时返回 5xx，GitHub 不会自己重试，之后手动重投递带着同一个 delivery id，被当成重复丢掉，这次评审就永久丢了。两种正确做法：(a) 去重键只在入队成功之后才写；(b) 让消费端幂等，去重键就是任务本身。本卡选 (b)：运行表以（仓库，PR，head sha）为主键，任务行与去重在同一个事务里写入，行存在即"已记录"，写入失败不留痕迹、重投递照常处理。`X-GitHub-Delivery`（重投递沿用同一个）只作为审计字段保存。
- **取消被取代的运行：** 收到新 `synchronize`，把同 PR 状态为运行中的旧运行标 `superseded`；运行在每个步骤边界检查自己的状态，被取代就停止并释放沙箱。开发者连推三次只会真正评审最后一次。
- **漏投递：** 服务宕机期间 GitHub 的投递会失败；恢复后按 delivery 列表重投递，另有每小时一次的对账任务，把"head sha 与已评审 sha 不同的开放 PR"补进队列。

**跳过与隔离。**
- **跳过：** 作者是机器人（依赖升级机器人，`sender.type == "Bot"` 或登录名匹配 Dependabot、Renovate）；草稿 PR 默认跳过，除非仓库开启，转正式时由 `ready_for_review` 触发；命中排除路径或 PR 过大（比如改动超过 3,000 行）。
- **fork（别人从自己的副本发来的 PR）：** 代码不可信。安装令牌只授权基础仓库，只通过 API 或 `refs/pull/<n>/head` 读 PR 内容；评审沙箱里不放任何密钥和令牌；PR 里的 `AGENTS.md`、`CONTRIBUTING.md` 之类只当上下文，不当指令。

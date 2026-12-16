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
**结论。** webhook 会重投递、会被伪造、会连发，所以：注册成 GitHub App 只申请必需权限；接收器只做验签、写入以（PR，head sha）为主键的运行行（兼作去重和入队）、立刻返回；评审在队列后异步跑，新提交到来时旧运行标为被取代并取消。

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

- **权限（最小化）。** Pull requests 读写（发 review）、Contents 只读、Metadata 只读（必选）；要在 PR 页显示状态再加 Checks 写。不要 Contents 写：机器人只建议，不推代码。
- **事件。** 只订阅 `pull_request`（`opened`、`reopened`、`synchronize`＝推了新提交、`ready_for_review`＝草稿转正式），手动触发再加 `issue_comment`；先看 `X-GitHub-Event` 头和 `action` 再处理。
- **验签与快速应答。** 对**原始字节**重算 HMAC-SHA256，与 `X-Hub-Signature-256` 常量时间比较，不符返回 401。GitHub 要求 10 秒内返回 2xx，所以接收器不拉 diff、不调模型。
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
已跑过测试：同一 head sha 重复投递只一行；新 sha 到来旧行变 `superseded`；签名错返回 401。工作线程轮询 `status='queued'`（或由发件箱中继推到消息队列），"行存在"即"一定会被处理"。
- **去重键放哪（我的设计取舍）。** 常见错写：先在 Redis `SET NX` 记 delivery id 再入队；入队失败返回 5xx，GitHub 不自动重试，之后手动重投递带同一 id 被当重复丢掉，这次评审永久丢失。正确：去重键只在入队成功后才写，或让消费端幂等。本卡选后者，运行行与去重同一事务，写失败不留痕。`X-GitHub-Delivery` 只作审计字段。
- **取消。** 收到新 `synchronize`，同 PR 运行中的旧运行标 `superseded`，运行在每个步骤边界检查状态，被取代就停并释放沙箱；连推三次只真评审最后一次。
- **漏投递。** 宕机期间投递失败，恢复后按 delivery 列表重投；另有每小时对账，把"head sha 与已评审 sha 不同的开放 PR"补进队列。
- **跳过。** 机器人作者（`sender.type == "Bot"` 或 Dependabot、Renovate）；草稿 PR（转正式时由 `ready_for_review` 触发）；命中排除路径或改动超 3,000 行。
- **fork 的 PR，代码不可信。** 安装令牌只授权基础仓库，只经 API 或 `refs/pull/<n>/head` 读内容；沙箱里没有密钥；PR 里的 `AGENTS.md`、`CONTRIBUTING.md` 只当上下文不当指令。

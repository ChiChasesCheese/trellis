---
id: aie-cli-auth-idempotent
node: t12.cli
type: qa
step: 2
tags: [实践]
---
## Q
**命令行 agent 的登录、密钥存放、幂等和错误信息**｜实践 · 必会

CLI 要在没有浏览器的服务器上登录；令牌要存在本机；agent 可能把同一个命令因为超时重发两次；出错时调用方要能自动处理。这几件事怎么做？

## A
**登录：设备授权流程（RFC 8628）。** 适合没有浏览器或不方便输入的环境。
1. CLI 向授权服务请求，得到 `device_code`（给 CLI 用）、`user_code`（给人看）、`verification_uri`、`expires_in` 和轮询间隔 `interval`（默认 5 秒）；
2. CLI 打印"打开这个网址，输入这个码"；用户在**任意设备**的浏览器里完成登录并确认；
3. CLI 每隔 `interval` 轮询令牌接口：返回 `authorization_pending` 就继续等；`slow_down` 表示太快了，**此后每次间隔加 5 秒**；`access_denied` 用户拒绝，`expired_token` 码过期，都要停止。

```mermaid
%%{init: {'sequence': {'actorMargin': 16, 'width': 104, 'messageMargin': 28}}}%%
sequenceDiagram
  autonumber
  participant C as CLI
  participant A as Auth server
  participant U as User browser
  C->>A: request device code
  A-->>C: user_code, interval
  U->>A: enter code, sign in
  C->>A: poll token
  A-->>C: access_token
```

```python
def device_login(post, client_id, sleep, now):
    d = post("/device/code", {"client_id": client_id})
    print(f"Open {d['verification_uri']} and enter {d['user_code']}")
    interval, deadline = d.get("interval", 5), now() + d["expires_in"]
    while now() < deadline:
        sleep(interval)
        r = post("/token", {"grant_type": "urn:ietf:params:oauth:grant-type:device_code",
                            "device_code": d["device_code"], "client_id": client_id})
        err = r.get("error")
        if err is None:
            return r["access_token"]
        if err == "authorization_pending":
            continue
        if err == "slow_down":
            interval += 5
            continue
        raise RuntimeError(err)            # access_denied / expired_token
    raise RuntimeError("expired_token")
```

**令牌存哪：** 放进操作系统的钥匙串（macOS Keychain、Windows 凭据管理器、Linux 的 Secret Service），不是明文的点文件。Python 里用 `keyring` 库统一访问。令牌短期有效，登出时删除。

**CI 里没有人可登录：** 用环境变量传令牌（例如 `VERCEL_TOKEN`），**不要用命令行参数**：参数会出现在进程列表和日志里。同一个 CLI 同时给了 `--token` 与环境变量时，参数优先；错误信息要说明令牌来自哪里（保存的会话、`--token`、环境变量），因为修法不同。

**幂等：同一条命令执行两次，最终状态相同。** agent 因超时或无响应重发命令很常见：
- "确保存在"式命令：`create-or-update`、`--if-not-exists`，而不是"创建，已存在就报错"；
- 有副作用的写操作接受**调用方提供的幂等键**（`--idempotency-key`），相同键重复提交只执行一次；
- 先查询状态再执行，已经是目标状态就直接成功返回；
- 破坏性操作（删除）对"已经不存在"返回成功。

**错误信息：** 对人写清"什么失败了、为什么、下一步做什么"（"令牌无效：来自环境变量 VERCEL_TOKEN；创建新令牌并更新该变量"）；对程序给**机器可读的错误**和稳定的退出码，agent 才能自动处理，而不是去解析一句话。

<details class="pt" markdown="1"><summary>出处</summary>

RFC 8628《OAuth 2.0 Device Authorization Grant》（rfc-editor.org/rfc/rfc8628，2026-12-15 读：device_code、user_code、interval 默认 5 秒、authorization_pending、slow_down 加 5 秒、access_denied、expired_token）；Vercel 文档《vercel login》（vercel.com/docs/cli/login.md）与《Global options》的 Token 一节（vercel.com/docs/cli/global-options.md，2026-12-15 读：令牌来源与错误信息、CI 用 `VERCEL_TOKEN` 避免令牌出现在进程列表）；钥匙串与幂等键为通用做法；代码已在本地用模拟的授权服务运行验证

</details>

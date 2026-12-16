---
id: vcl-dep-triggers-states
node: platform.deployments
type: qa
step: 2
---
## Q
除了 git push，还有哪些方式创建 Vercel 部署？一个部署有哪些状态，怎么判断它已经在服务生产流量？

## A
**`READY` 只表示构建完成、可用；要等 `readySubstate` 变 `PROMOTED` 才在服务生产流量，判断故障起点要对齐 `PROMOTED` 的时间。**

**五种创建方式：**
- **Git：** 每个提交或 PR 一次部署。
- **CLI：** `vercel` 默认预览，`--prod` 才生产；项目不必连 Git。外部 CI 可 `vercel build` 再 `vercel deploy --prebuilt` 上传产物，跳过 Vercel 构建，也是突破 45 分钟构建上限的办法。
- **Deploy hook：** 项目设置里的唯一 URL，对它 `GET` 或 `POST` 就触发，不需新提交，但项目须连 Git 仓库。
- **Vercel Drop：** 把文件夹拖进浏览器。
- **REST API：** 先逐个上传文件，再创建部署。文件按 SHA-1 摘要引用，摘要必须对实际发送的字节（含结尾换行）计算。

```python
import hashlib, httpx
from pathlib import Path

def deploy_static(path, name, token, team):
    data = Path(path).read_bytes()                 # 读完即关闭文件
    sha = hashlib.sha1(data).hexdigest()          # 对原始字节取摘要
    base = "https://api.vercel.com"
    h = {"Authorization": f"Bearer {token}"}
    r = httpx.post(f"{base}/v2/files", params={"teamId": team}, content=data,
                   headers={**h, "x-vercel-digest": sha,
                            "Content-Type": "application/octet-stream"})
    r.raise_for_status()                           # 200 才继续
    body = {"name": name, "files": [{"file": Path(path).name, "sha": sha, "size": len(data)}]}
    return httpx.post(f"{base}/v13/deployments", params={"teamId": team},
                      json=body, headers=h).json()
```

文档没写"相同内容只传一次"和"摘要不符的具体报错"，不要当事实。示例假设文件在项目根；`file` 是相对根的路径，`name` 是项目名。

**环境与 URL：** 默认 Local、Preview、Production；Pro 和 Enterprise 可建自定义环境（如 `staging`），各有环境变量和分支跟踪。预览有两种 URL：分支 URL 永远指向该分支最新部署，提交 URL 指向某次提交的部署。

**状态（Get a deployment API）：**
- 新生产部署在 `readySubstate` 为 `PROMOTED` 时才服务生产流量。
- 开了 Rolling Releases（逐步放量），`ROLLING` 时只承担部分生产流量，`PROMOTED` 才是全部。
- 等上线用 `deployment.promoted` webhook，不要轮询。
- 关闭自动分配生产域名（staged production）的项目里，`READY` 和 `PROMOTED` 可隔很久。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/deployments；https://vercel.com/docs/deploy-hooks；https://vercel.com/docs/deployments/environments；https://vercel.com/docs/deployments/troubleshoot-a-build（2026-12-15 读）

</details>

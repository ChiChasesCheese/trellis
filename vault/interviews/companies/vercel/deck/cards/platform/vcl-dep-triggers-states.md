---
id: vcl-dep-triggers-states
node: platform.deployments
type: qa
step: 2
---
## Q
除了 git push，还有哪些方式创建 Vercel 部署？一个部署有哪些状态，怎么判断它已经在服务生产流量？

## A
**五种创建方式：**
- **Git：** 最常见，每个提交或 PR 一次部署。
- **CLI：** `vercel` 默认创建预览部署，加 `--prod` 才是生产；项目不必连 Git。外部 CI 可以先 `vercel build`，再 `vercel deploy --prebuilt` 上传构建产物，跳过 Vercel 自己的构建步骤，这也是突破 45 分钟构建上限的办法。
- **Deploy hook：** 项目设置里生成一个唯一 URL，对它发 HTTP `GET` 或 `POST` 就触发部署，不需要新提交，但项目必须连了 Git 仓库。
- **Vercel Drop：** 把文件夹拖进浏览器。
- **REST API：** 先逐个上传文件，再创建部署。

**REST API 的两步：** 文件内容用 SHA-1 摘要寻址。摘要必须对实际发送的字节计算，包括结尾换行。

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

文档只写了"按 SHA-1 摘要引用上传的文件，摘要要对实际发送的字节计算"；"相同内容只传一次"和"摘要不符时的具体报错"文档没有写，不要当事实。示例假设文件在项目根目录；`file` 要写相对项目根目录的路径，`name` 是项目名。

**环境与 URL：** 默认有 Local、Preview、Production 三个环境；Pro 和 Enterprise 还能建自定义环境（如 `staging`），各有自己的环境变量和分支跟踪。预览部署有两种 URL：分支 URL 永远指向该分支最新的部署，提交 URL 指向某一次提交的部署。

**状态怎么读（Get a deployment API）：**
- `readyState: "READY"` 只表示构建完成、部署可用，不表示在服务生产流量。
- 新的生产部署在 `readySubstate` 变成 `PROMOTED` 时才开始服务生产流量。
- 开了 Rolling Releases（逐步放量），部署在 `ROLLING` 时只承担一部分生产流量，到 `PROMOTED` 才是全部。
- 等待上线用 `deployment.promoted` webhook，不要轮询。

**对排查的意义：** 判断"某次部署是不是故障起点"，要对齐的是它变成 `PROMOTED` 的时间，而不是构建开始或 `READY` 的时间；关闭自动分配生产域名（staged production）的项目里，`READY` 和 `PROMOTED` 之间可以隔很久。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/deployments；https://vercel.com/docs/deploy-hooks；https://vercel.com/docs/deployments/environments；https://vercel.com/docs/deployments/troubleshoot-a-build（2026-12-15 读）

</details>

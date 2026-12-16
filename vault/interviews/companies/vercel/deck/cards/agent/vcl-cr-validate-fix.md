---
id: vcl-cr-validate-fix
node: agent.code-review
type: qa
step: 4
---
## Q
Vercel Agent 怎么验证它给出的修复？官方明确说了什么，没说什么？

## A
**官方说的：**
- **沙箱是项目的真实拷贝：** 生成的代码对着你真实的构建、测试和 linter 运行，只把通过的东西拿给你。例子：修失败的配置，它写出改动，在沙箱里跑确认通过，再作为 PR 展示。
- Code Review 能在沙箱里运行有针对性的测试和类型检查，用来调查问题和验证建议的修复。
- 私有依赖：配置共享的 registry 凭据，才能在这些流程里安装依赖；凭据留在沙箱外，在请求出站时由防火墙加上。
- Security Review 的修复：先确认漏洞仍存在，再做最小的修改并更新测试。
- 构建失败：读日志、找到出错的配置、请求权限去改、在沙箱里测试构建。

**没说的（不要当成事实）：**
- 没有未通过验证的修复是否会被展示、是否标注"未验证"；
- 超时和跑不完的测试如何处理、是否报告"哪些没跑"；
- flaky 测试的处理；
- 它会不会修改测试让它通过（文档只说"审查建议后再应用"，限制里说可能给出不正确的修改）。

**自己的设计答案：**
1. 在沙箱里检出 PR 的 head，安装依赖（含私有 registry 凭据），应用补丁，跑针对性的测试、类型检查和 linter，和基线比较。
2. 只展示能应用且通过的修复；其余明确标为"建议，未验证"。
3. 限制要写出来：flaky 测试、很长的测试套件、缺少密钥、构建时间。给执行设时限，并报告哪些没跑。
4. 测试是契约：agent 不能为了通过而削弱测试；对被修改的测试文件单独审。
5. 用户界面上区分"验证过"和"没验证"。

```mermaid
flowchart TD
  A["检出 PR head"] --> B["装依赖"]
  B --> C["应用补丁"]
  C --> D["跑测试 类型检查 lint"]
  D --> E{"与基线相比通过？"}
  E -- "是" --> F["标注已验证"]
  E -- "否" --> G["标注未验证或丢弃"]
```

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review；https://vercel.com/blog/vercel-agent；https://vercel.com/docs/agent/private-dependencies；https://vercel.com/blog/vercel-security-review（2026-12-15 读）

</details>

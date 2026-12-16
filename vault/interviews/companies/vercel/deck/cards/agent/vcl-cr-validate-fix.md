---
id: vcl-cr-validate-fix
node: agent.code-review
type: qa
step: 4
---
## Q
Vercel Agent 怎么验证它给出的修复？官方明确说了什么，没说什么？

## A
**官方只说：修复在沙箱（项目的真实拷贝）里对真实的构建、测试、linter 跑过，通过的才展示；未通过怎么展示、超时、flaky、会不会改测试，都没说。**

**官方说的：**
- 沙箱是项目真实拷贝，生成的代码对着真实构建、测试、linter 运行，只拿通过的给你。例：修失败的配置，写出改动，沙箱里跑通过，再作为 PR 展示。
- Code Review 能在沙箱里跑有针对性的测试和类型检查，调查问题和验证建议的修复。
- 私有依赖：配置共享 registry 凭据才能安装；凭据留在沙箱外，请求出站时由防火墙加上。
- Security Review 的修复：先确认漏洞仍存在，再做最小修改并更新测试。
- 构建失败：读日志、找出错配置、请求权限去改、沙箱里测试构建。

**没说的（别当事实）：** 未通过验证的修复是否展示、是否标"未验证"；超时和跑不完的测试怎么处理、是否报告"哪些没跑"；flaky 测试；会不会改测试让它通过（文档只说"审查建议后再应用"，限制里说可能给出不正确的修改）。

**我的设计答案：**
1. 沙箱检出 PR head，装依赖（含私有凭据），应用补丁，跑针对性测试、类型检查、linter，与基线比较。
2. 只展示能应用且通过的修复；其余标"建议，未验证"。
3. 限制写出来：flaky、很长的套件、缺密钥、构建时间；给执行设时限并报告哪些没跑。
4. 测试是契约：agent 不能为通过而削弱测试；被改的测试文件单独审。
5. 界面上区分"验证过"和"没验证"。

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

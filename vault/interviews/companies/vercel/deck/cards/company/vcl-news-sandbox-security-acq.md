---
id: vcl-news-sandbox-security-acq
node: company.news
type: qa
step: 3
---
## Q
Sandbox 正式发布、Security Review 和几次收购（NuxtLabs、Better Auth、Stakpak）各是什么？Security Review 怎么工作？

## A
**Sandbox 是 agent 的 microVM 执行层；Security Review 每次推送只扫 diff，并重新检查每个发现。**

**Sandbox GA（2026-01-30）：** Vercel 说它每天处理超过 270 万次部署，每个部署起一台隔离 microVM、跑用户代码、结束即消失；为此自研计算平台（内部代号 Hive，基于 Firecracker，跨区域编排 microVM），Sandbox 把同一套给 agent。需要亚秒级启动、完全隔离、临时环境、快照。同时开源 CLI 和 SDK。博文 2026-12 更新：sandbox 默认持久化，停止结束的是会话，不一定是保存的状态；内存和快照存储分别计量。

**Security Review（公开 beta，2026-11-02）：** Vercel Agent 的能力，每次推送到连接的 GitHub 仓库（含直接推生产分支）时扫漏洞。
1. 推送触发，扫改动的代码，找缺失的授权检查、泄漏的密钥等。
2. 只覆盖改动：基线是该分支上一次部署，只扫 diff 几秒完成，每个预览和生产部署都能跑；monorepo 限定在项目根目录。
3. agent 读 diff 和周围代码，追踪改动如何被触达、检查已有保护，并**报告前重新检查每个发现**，能抓到模式匹配扫描器漏掉的逻辑缺陷（如缺授权检查）。
4. 团队用自然语言写安全策略，可限定项目或整个团队（`vercel security policy`）。
5. 发现与已报告的去重，绑定首次出现的部署，所以有漏洞的 PR 合并进生产分支后生产里同样标出；后续不再检出就标"不再检出"并关闭 GitHub 评论。
6. 修复：控制台点 Fix with Vercel Agent，agent 先确认漏洞仍在，做最小改动并更新测试；也可用 `vercel security vulnerabilities` 把发现拉给自己的 agent。博文例子：发票下载接口没校验发票属于哪个组织，修复是查询条件加 `organizationId`。每个新发现产生审计日志事件，Enterprise 可送 SIEM。

**收购：**
- **NuxtLabs（2025-07-08）：** Nuxt 和 Nitro 的创建者与维护者加入；保持 MIT 许可、路线图公开。
- **Better Auth（2026-07-07）：** TypeScript 认证库（周下载 4.7M 以上，850 多位贡献者），核心团队加入，继续做开源库和 **agent 身份**：每个 agent 带自己限定范围、可撤销的权限（Agent Auth 协议），带进 Vercel Connect 和 eve。动机：agent 以你的身份行动，服务只看到你，没法限制或单独关掉某个 agent 或子 agent。
- **Stakpak：** 只有第三方报道（据称是开源 DevOps agent），Vercel 自己页面没有；不下结论，面试别当事实说。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/blog/vercel-sandbox-is-now-generally-available；https://vercel.com/blog/vercel-security-review；https://vercel.com/blog/nuxtlabs-joins-vercel；https://vercel.com/blog/vercel-acquires-better-auth；https://vercel.com/blog/sitemap.md（2026-12-15 读，在其中没有找到 Stakpak 的文章）

</details>

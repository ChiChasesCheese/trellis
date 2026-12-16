---
id: vcl-news-sandbox-security-acq
node: company.news
type: qa
step: 3
---
## Q
Sandbox 正式发布、Security Review 和几次收购（NuxtLabs、Better Auth、Stakpak）各是什么？Security Review 怎么工作？

## A
**Sandbox GA（2026-01-30）：** 执行层服务于 agent。Vercel 说它每天处理超过 270 万次部署，每个部署起一台隔离的 microVM、跑用户代码、结束就消失；为此自研了计算平台（内部代号 Hive，基于 Firecracker，跨多区域编排 microVM 集群），Sandbox 把同一套带给 agent。需要：亚秒级启动、完全隔离、临时环境、快照。同时开源了 Sandbox 的 CLI 和 SDK。博文后来加了更新（2026 年 12 月）：sandbox 默认持久化，停止结束的是会话，不一定是保存的状态；运行时内存和快照存储分别计量。

**Security Review（公开 beta，2026-11-02）：** Vercel Agent 的一项能力，在每次推送到连接的 GitHub 仓库时扫描漏洞（包括直接推到生产分支）。
1. 推送触发，扫描改动的代码，找缺失的授权检查、泄漏的密钥等。
2. 与基线对比，只覆盖改动：对部署，基线是该分支上一次部署，所以是"改动 vs 已在运行的"，只扫 diff 几秒完成，可以每个预览和生产部署都跑；monorepo 里限定在项目根目录。
3. agent 读 diff 和周围代码，追踪改动代码如何被触达，检查已有保护，并**在报告之前重新检查每一个发现**；这样能抓到模式匹配扫描器漏掉的逻辑缺陷，比如缺授权检查。
4. 团队可以用自然语言写安全策略，应用到特定项目或整个团队（`vercel security policy`）。
5. 发现会和已报告的比对去重，每个发现绑定首次出现的部署，所以一个有漏洞的 PR 合并进生产分支后，生产里同样标出；后续审查不再检出就标为"不再检出"并关闭 GitHub 评论。
6. 修复：控制台点 Fix with Vercel Agent，agent 先确认漏洞仍在，做最小改动并更新测试；也可以用 `vercel security vulnerabilities` 把发现拉给你自己的 agent。博文的例子：发票下载接口没校验发票属于哪个组织，修复是在查询条件里加 `organizationId`。每个新发现产生审计日志事件，Enterprise 可送 SIEM。

**收购：**
- **NuxtLabs（2025-07-08）：** Nuxt 和 Nitro 的创建者与维护者加入；项目保持 MIT 许可、路线图公开。
- **Better Auth（2026-07-07）：** TypeScript 认证库（周下载 4.7M 以上，850 多位贡献者），创始人和核心团队加入，继续做开源库和 **agent 身份**：每个 agent 带自己的、限定范围且可撤销的权限（Agent Auth 协议），把它带进 Vercel Connect 和 eve。动机是：agent 以你的身份行动，服务只看到你，没有办法限制某个 agent 或子 agent，也没法只关掉其中一个。
- **Stakpak：** 我只找到第三方报道（据称是开源 DevOps agent），Vercel 自己的页面里没有，所以这里不下结论；面试里不要把它说成确定的事实。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/blog/vercel-sandbox-is-now-generally-available；https://vercel.com/blog/vercel-security-review；https://vercel.com/blog/nuxtlabs-joins-vercel；https://vercel.com/blog/vercel-acquires-better-auth；https://vercel.com/blog/sitemap.md（2026-12-15 读，在其中没有找到 Stakpak 的文章）

</details>

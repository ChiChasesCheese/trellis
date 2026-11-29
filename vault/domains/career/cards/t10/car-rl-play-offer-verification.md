---
id: car-rl-play-offer-verification
node: t10.competing-offers-leverage
type: qa
step: 23
tags: [禁区]
---
## Q
**Offer verification · 让竞争 offer 过核验**｜禁区 · 灰色 · C

Google 要看你手上别家的 offer 文件，可上面有地址和生日，能不能打码？

## A
**结论：** 如实出示是合法的；只遮与薪酬无关的个人标识，不动任何数字、日期、公司名、职位；修改内容则是红线。

**步骤：**
1. 向对方 recruiter 要正式 offer 信或带公司抬头的邮件，确认基本工资、签字费、年度奖金、股权四个组成部分都写了；口头数字不出示。
2. 先问对方：「Do you need the original, or is a summary I prepare enough?」
3. 要原件时，可去掉的只有住址、社保号、生日；不改数字、日期、公司名、职位，不遮对方评审需要的字段（姓名、日期、级别、四个组成部分）。
4. 汇总表（公司、级别、四个组成部分、日期）是附加，不是替代原件。
5. 原件带保密条款时，先请开 offer 的那家 recruiter 确认可向其他雇主出示用于薪酬对比，或请他发一份可共享版本（源文件原文写的是回复 A 的 recruiter 确认；保密约束在出 offer 的一方，这里按后者写，推测）。
6. 拿不出原件就直说（以确实如此为限）：「They asked me to keep it confidential; I can share the numbers and dates but can't forward it.」让对方决定是否接受（见 `car-rl-play-verbal-only`）。

```mermaid
flowchart TD
  A["要正式 offer 信"] --> B["问对方要<br/>原件还是汇总"]
  B --> C["只去个人标识"]
  C --> D["附汇总表"]
  B --> E["有保密条款"]
  E --> F["先征得同意"]
```

**依据：** Google 要「书面、近期、姓名对得上、上市公司」（本仓库 `getting-hired.md` 第 1 条，二手整理）；Blind 上「能不能打码」没有一致说法（D）。没有公开的大厂因合法打码而被撤 offer 的案例。检查日期 2026-11-29，没读各公司原文。不是法律意见。

**越界：** 改数字、造文件，见 `car-rl-forged-offer`。

**边界：** 初创公司的 offer 不被 Google 接受；打码的接受度因 recruiter 而异，先问最稳。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C：本仓库 `research/domains/career/redlines/wave2-playbooks.md` 第 4 条；`getting-hired.md` 第 1、2 条；`insider/wave2-hiring-leveling.md` 第 13 条

</details>

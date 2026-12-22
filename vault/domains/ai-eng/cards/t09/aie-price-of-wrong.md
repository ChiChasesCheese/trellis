---
id: aie-price-of-wrong
node: t09.defensive-ux
type: qa
step: 3
tags: [考点]
---
## Q
**Defensive UX · 答错越贵，开口的门槛越高**｜考点 · 必会

两个版本答对的一样多（都是 40%）。版本 A 其余 60% 都答错；版本 B 答错 20%，其余 40% 说不知道。该选哪个？

## A
**一句话：** 通常选 B：同样多的正确答案，少给了很多错的，用户更愿意继续看。只有答错几乎没有代价时，两者才差不多。

**为什么：** 答错和不答都是 0 分时，猜永远不吃亏，系统会被推向乱猜。OpenAI 的论文给了换算：只在把握大于 t 时才回答，答对得 1 分，答错扣 t/(1−t) 分。

| t | 答错扣分 |
|---|---|
| 0.5 | 1 |
| 0.75 | 3 |
| 0.9 | 9 |

（0.75 那一行是按公式算的，论文原文这里印的是 2。）t=0.5 时：A 得 0.4−0.6 = −0.2，B 得 0.4−0.2 = +0.2；按对错各 0 分算，两者都是 0.4。

**OpenAI 自测的 SimpleQA：** o4-mini 准确率 24%、错误率 75%、不答 1%；gpt-5-thinking-mini 准确率 22%、错误率 26%、不答 52%。准确率差不多，错误率差了近 3 倍。

**做法：** 在频道里答错会损失信任，所以默认允许说"没找到可靠的旧记录"，并附上最接近的两条。用题库画出不同门槛下的回答率和错误率，再选门槛。

**反方：** 模型变强不会自动更会说不知道：AbstentionBench 发现，reasoning 微调平均让弃答能力变差 24%；在 system prompt 里写清哪些情况不该答有帮助，但治不了根。门槛没有通用值：Google 的 code review 修改建议 2023 年就以 50% 的 precision 为目标上线（错的建议容易被忽略，这只是猜测）。

<details class="pt" markdown="1"><summary>出处</summary>

- https://cdn.openai.com/pdf/d04913be-3f6f-4d2b-b283-ff432ef4aaa5/why-language-models-hallucinate.pdf
- https://openai.com/index/why-language-models-hallucinate/
- https://arxiv.org/html/2506.09038 （AbstentionBench）
- https://research.google/blog/resolving-code-review-comments-with-ml/

</details>

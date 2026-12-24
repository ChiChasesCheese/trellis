# 让 agent 工具靠得住：九条新的，九条补充

2026-12-24 整理。只是笔记，没有做卡。引用的说法都回原文看过，没看原文的在「核对」里写明。这个仓库里已经有卡的，不重写，只在第二部分补一点。

| # | 结论 | Leaf | 证据强度 |
|---|---|---|---|
| 1 | 批准要绑住内容，也要保证人看全了 | `t04.human-in-the-loop-approval-escalation` | 支付法规原文；签名领域的老概念（转引） |
| 2 | 「没有」和「没查成」是两个答案 | `t04.error-handling-retry-observation` | 统计学短文，两家厂商文档 |
| 3 | 检查坏东西的办法，先在好东西上跑一遍 | `testing.coverage-limits`（low-level-design） | 工具文档，加推理 |
| 4 | 拿副本回答「现在」，要带上副本的年龄 | `t03.index-incremental-update-data-freshness` | HTTP 标准；git 邮件列表 |
| 5 | 量「过了多久」，先问电脑睡着时钟走不走 | `fluency.time-numbers`（low-level-design） | Linux 手册 |
| 6 | 拿 `NOT IN` 删东西，右边是空集时会全删 | `craft.patterns.predicate-algebra-three-valued`（python） | SQLite 文档，本地跑过 |
| 7 | 有一种文件锁，同进程里关一下文件就没了 | `concurrency.primitives`（low-level-design） | SQLite 文档，本地跑过 |
| 8 | 报错先分清谁能修，再决定说什么 | `errors.bug-vs-failure`（low-level-design） | 只有推理，加一句 SRE 书的旁证 |
| 9 | 考题看过就旧，题少时要报区间 | `t05.eval-statistical-power-sample-size-confidence-in` | 一篇方法、一篇反面证据、一条统计规则 |

Leaf 没写领域的都在 ai-eng。

# 第一部分：新的

## 1. 批准要绑住内容，也要保证人看全了

**结论**：hash 只能证明「执行的和提交批准的是同一串字节」，不能证明人看过整串字节。

**为什么**：
1. 人同意的是屏幕上的样子，机器执行的是字节，中间隔着显示层。
2. 显示层会截断、折叠、藏起链接的真实地址。这一截差别 hash 看不见。
3. 所以显示放不下时，要么拆开全放，要么拒收，不能截断了还给「同意」按钮。
4. 指纹要从**屏幕上那一份**算。按下的那一刻重新读一份来算，等于自己和自己比，永远对得上。

**证据**：
- 欧盟的强认证规则叫 dynamic linking，两半都写了：付款人要被告知金额和收款人；金额或收款人一变，认证码作废。
- 数字签名里叫 WYSIWYS（what you see is what you sign）。

**局限**：
- 内容大到人本来不会读时（几万行 diff），全摆出来只是走形式。应该批准一份读得完的摘要，加上摘要怎么生成的规则。
- 显示层自己被人动过手脚时，这些都不够，所以硬件钱包有自己的屏幕。

**核对**：WYSIWYS 的两篇论文（Landrock、Pedersen 1998；Spalka 等，标题称它是 fairy tale）是从 Wikipedia 条目转引的，没读原文。

**自测**：审批卡最多显示 3,000 字，正文 3,500 字。截断、拆成两段、拒收，哪个不能选？
<details><summary>答案</summary>

截断。人看了 3,000 字，发出去 3,500 字，hash 完全对得上，事后也查不出来。
</details>

**相关的卡**：`aie-hitl-resume-verify-approver` 讲了「审批时存 hash，恢复时比对」。这里补的是它管不到的那一截。

**出处**：Commission Delegated Regulation (EU) 2018/389 第 5 条，https://www.legislation.gov.uk/eur/2018/389/article/5/data.html ；https://en.wikipedia.org/wiki/WYSIWYS

## 2. 「没有」和「没查成」是两个答案

**结论**：只有真的查完了，才有资格说「没有」。

**为什么**：
1. 查找有三种结局：找到了；查完了，没有；没查完（断网、没权限、读不懂）。
2. 后两种在代码里常常都是空列表，听的人反应却相反：一个停下来，一个该换办法再查。
3. 没有人会去复查一个「没有」，所以错误会悄悄传下去。
4. 一批里有一个坏的，也是同一件事。整批失败，一个坏文件就让工具永远不能用；悄悄跳过，结论看着完整，其实少看了一个。要放到一边，说出是哪个、怎么救，并且把「没有」「总数」这类结论降级。

**证据**：
- Altman 和 Bland 1995 年的短文 *Absence of evidence is not evidence of absence*：引 Freiman 等的统计，71 个 P>0.1 的临床试验里，只有 30% 大到有九成把握看出 50% 的疗效差别。
- Grafana 把两种都和「正常」分开：查询失败是 Error，查询成功但一个数据点都没有是 No Data。两种默认都触发专门的告警。
- Amazon SQS 的 dead-letter queue：处理不了的消息单独放，方便查为什么失败。

**局限**：
- 每次都报「没查成」会变成噪音。Grafana 对 No Data 也给了「当成正常」和「保持上次状态」，适合本来就断断续续的数据源。
- 顺序要紧时不能抽走坏的那个。SQS 文档写明：不想打乱严格顺序，就不要给 FIFO queue 配 dead-letter queue，例子是视频剪辑的指令表。
- 漏掉也没关系、马上会再来一次的查找（自动补全），空着就好。

**自测**：一个函数返回 `[]`。说出三种不同的原因。
<details><summary>答案</summary>

真的没有；来源读不到；来源读到了，但格式变了，一条都没解析出来。返回值要带上「查了哪些、哪些没查成」，或者没查成就抛错。
</details>

**出处**：BMJ 1995;311:485，https://www.acsu.buffalo.edu/~wdmccall/os512d/EvidAbs.html （转载）；https://grafana.com/docs/grafana/latest/alerting/guides/missing-data/ ；https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html

## 3. 检查坏东西的办法，先在好东西上跑一遍

**结论**：故意改坏代码、看测试叫不叫之前，先跑一次什么都没改的。它必须全过，后面的数字才算数。

**为什么**：
1. 测试红了有两种原因：真的抓到了，或者测试本来就跑不起来（目录不对、超时、少文件）。
2. 环境坏了，每一处改动都会「被抓到」，分数是满分。最坏的情况长得像最好的情况。
3. 反过来也要做：放一处肯定会失败的，确认失败真的传得回来。这就是实验里的阴性对照和阳性对照。
4. 「没人发现」也有两种意思：没有测试看着，或者测试根本没走到那一行。先分清，再去补测试。

**证据**：StrykerJS 先做一次 initial test run，这时哪一处改坏都还没启用。默认情况下，这一次一条测试都没跑到就报错退出；后面每次的超时也是拿这一次的用时算的。

**局限**：每次多跑一遍要花时间，贵的检查可以少跑几次对照，不能不跑。

**自测**：新加的安全扫描跑了一个月，一次都没报警。你怎么知道它在工作？
<details><summary>答案</summary>

放一个肯定该报的进去，看它报不报。
</details>

**相关的卡**：`ai-verification-mutation`、`testing-coverage-cannot-prove`。两张都没提对照组。

**出处**：https://stryker-mutator.io/docs/stryker-js/configuration/

## 4. 拿副本回答「现在」，要带上副本的年龄

**结论**：从副本里读出来的「现在」，要同时说这份副本是什么时候的，和原件可能差多少。

**为什么**：
1. 本地仓库、缓存、只读副本、上个月的报表，都是副本。副本变旧时不会告诉你，答得一样快、一样肯定。
2. 听的人默认「现在」就是现在，所以旧副本的真话到他那里会变成假话。
3. 每次都看原件又太慢，还可能没网。折中是照样用副本答，但带上年龄。
4. 年龄自己也要有证据。说不准就说「说不准」，不要编一个日期。

**证据**：
- HTTP 有专门的 `Age` header。缓存只有在断网，或者得到明确许可时，才可以给出过期的回答。
- 2026-04-07 有人在 git 邮件列表里说，`Your branch is up to date with 'origin/master'` 会让人误会成刚问过服务器。维护者 Junio C Hamano 欢迎 patch，设想在知道的时候加上 "as of N days ago"。

**局限**：每句话都挂年龄，会变成没人看的小字。可以只在「旧到会改变结论」时说，难处是要事先定多旧算旧。内容不会变的东西（按 commit hash 取的文件）不需要年龄。

**核对**：git 那条讨论在 marc.info 上共六封，全读了，里面没有 patch。2026-12-24 看 git 的 master，这句提示还是原来的写法。

**自测**：`git status` 说 up to date，你其实落后同事 20 个 commit。说出两种原因。
<details><summary>答案</summary>

三个星期没 fetch；或者 fetch 了但那次断网失败，本地记着的还是旧的。
</details>

**出处**：RFC 9111 第 4.2.4、5.1 节，https://datatracker.ietf.org/doc/html/rfc9111 ；https://ratatoskr.run/git/2026/04/8033992 ；https://ratatoskr.run/git/2026/04/8033998/t ；同一串讨论的另一份存档 https://marc.info/?t=177557065200001&r=1&w=2

## 5. 量「过了多久」，先问电脑睡着时钟走不走

**结论**：monotonic clock 不会往回跳，但在 Linux 上，机器挂起的时间它不算。

**为什么**：
1. 教科书说量时长用 monotonic，因为墙上的钟会被校准、会跳。
2. 笔记本合上两天半，monotonic 觉得只过了一会儿。「缓存 10 分钟过期」第二天早上还没过期。
3. 换成墙上的钟也会错：「距上次已经两天，放弃」，其实一次都没试过，而刚醒的几秒网络还没好。
4. 先想清楚要数的是什么。要数「醒着而且一直在试的时间」，就得自己记：两次尝试隔得太久，从头数。

**证据**（Linux 手册）：`CLOCK_MONOTONIC` 不算 suspend 的时间；`CLOCK_BOOTTIME` 和它一样，只多算 suspend 的时间；`CLOCK_REALTIME` 会受改系统时间影响。

**局限**：服务器很少睡，但虚拟机暂停可能是同一类问题（推断）。和别人约好的时间（证书到期、24 小时内免费取消）只能用墙上的钟。

**核对**：只查了 Linux。macOS 和 Windows 的 monotonic 在睡眠时走不走，要另查，不要套用这一条。

**自测**：你用 `time.monotonic()` 写了「缓存 10 分钟后过期」，在 Linux 笔记本上合盖一晚再打开，读到什么？
<details><summary>答案</summary>

很可能还是昨晚的内容，程序觉得还没到 10 分钟。
</details>

**相关的卡**：`fluency-time-monotonic-vs-wall` 只讲了校时和精度，没讲睡眠。

**出处**：clock_gettime(3)，https://man7.org/linux/man-pages/man3/clock_gettime.3.html

## 6. 拿 `NOT IN` 删东西，右边是空集时会全删

**结论**：`x NOT IN (空集)` 对每一行都成立，连 `x` 是 NULL 也成立。

**为什么**：
1. `DELETE FROM files WHERE owner NOT IN (SELECT id FROM users)` 读起来是「没有主人的才删」。
2. 右边有数据时，`owner` 是 NULL 的那行得到 NULL，不删。测试里有数据，所以一切正常。
3. 右边一空，同一句话突然对每一行都成立。第一天刚装好，或者用户表同步失败，就是这种时候。

**证据**：SQLite 文档的真值表：右边是空集时，`NOT IN` 一律为 true，不管左边是不是 NULL。本地跑了三种情况：

| 右边 | `NOT IN` 会删 | `NOT EXISTS` 会删 |
|---|---|---|
| 空 | 全部，含 NULL 行 | 全部，含 NULL 行 |
| 有值，没有 NULL | 只有没主人的 | 没主人的，加上 NULL 行 |
| 有值，混进一个 NULL | 一行都不删 | 没主人的，加上 NULL 行 |

**局限**：换成 `NOT EXISTS` 不解决空表的问题，对 NULL 行反而更狠。要做的是两件事：把 `owner IS NOT NULL` 写出来；删之前先看右边是不是空得不正常。

**自测**：上面那句清理脚本，用户表同步失败变成空的。会怎样？
<details><summary>答案</summary>

所有文件都被删掉。
</details>

**相关的卡**：`craft-predicate-algebra-three-valued-3-not-in-null-trap` 讲的是列表里混进 NULL、一行都不返回。空集正好是反方向。

**出处**：https://www2.sqlite.org/lang_expr.html

## 7. 有一种文件锁，同进程里关一下文件就没了

**结论**：POSIX advisory lock 属于「这个进程和这个文件」，不属于你打开的那一次。进程关掉这个文件的任何一个描述符，它在这个文件上的锁就全没了。

**为什么会出事**：
1. 一个线程正在改数据库，另一个线程只是打开看一眼权限，再关上，锁就没了。SQLite 举的例子是拷一份备份，或者读开头 16 字节认文件类型。
2. 改的那个线程不知道，继续写；别的进程以为没人在用，也开始写，文件坏了。
3. 普通的单线程测试很难看到：要正好在持锁时关一次文件，还要有另一个进程来抢。
4. 所以数据库文件只让数据库自己的库打开。要看权限，用不打开文件的办法（`stat`）。

**证据**：SQLite 的 *How To Corrupt An SQLite Database File* 第 2.2 节专讲这个，3.51.0（2025-11-04）加了防护，只在 WAL 模式、多个进程访问时有帮助，自己说 "not a cure-all"。本地试过：持锁时另一个进程被挡住；同进程再打开、关上一次，另一个进程就拿到了锁。

**局限**：只跑了 Linux 和 macOS，两边结果一样。`flock` 和 open file description lock 不是这个规矩，没有核对细节。

**自测**：备份脚本每晚 `cp app.db backup.db`，它是另一个进程。会把应用的锁弄丢吗？那它安全吗？
<details><summary>答案</summary>

不会弄丢，锁按进程算。但不安全：正好有事务在写时，会抄到新旧混在一起的内容。用 `VACUUM INTO`、backup API 或 `sqlite3_rsync`。
</details>

**出处**：https://sqlite.org/howtocorrupt.html

## 8. 报错先分清谁能修，再决定说什么

**结论**：用的人能修的（硬盘满、没网、文件坏了），说清什么没做成、东西还在不在、接下来敲什么。只有写程序的人能修的，原样给 traceback。

**为什么**：
1. traceback 是给修程序的人看的，用的人在里面找不到该做什么。
2. 全都接住、打印 `Something went wrong`，两边都更难受：用的人不知道怎么办，修的人连线索都没了。
3. 「之前的都还在」必须是真话。给出的命令也要试过，它已经是产品的一部分。

**证据**：没有找到直接的研究。旁证是 Google SRE 书讲监控的一句：监控系统要回答 what's broken 和 why。给用的人看的，还要多一个 what now（这是引申，不是书里说的）。

**局限**：库不知道谁在用它，只该抛出清楚的错误类型，由外面的程序决定怎么说。

**自测**：硬盘满，设置没存上。写一句给用户看的报错。
<details><summary>答案</summary>

例：「硬盘满了，新设置没有存上，原来的设置还在。腾出空间后再运行一次 `app config set …`。」前提是原来的设置真的还在，见第二部分的「写文件」。
</details>

**出处**：https://sre.google/sre-book/monitoring-distributed-systems/

## 9. 考题看过就旧，题少时要报区间

**结论**：调 prompt 用一堆题，考试用另一堆没看过的；目标在跑之前写下来；题少就报区间，不报「0 错误」。

**为什么**：看了题再改，改的有一部分是在迁就这几道题。分数涨了，分不清是变强了还是背下来了。跑很多次挑最好的，也是把运气当本事。

**证据**：
- 3/n 规则：n 次里 0 次出事，真实概率的 95% 上限约是 3/n。
- Dwork、Hardt 等的 reusable holdout：只通过一个 differentially private 的算法去碰 holdout，能安全重用的次数大约随数据量的平方增长。

**反面证据**：Roelofs 等查了 120 场 Kaggle 分类比赛，反复对着公开榜单调，几乎没看到严重的过拟合。所以「多看几眼就毁了」说重了。差距大的那几场，多半是数据切分不是 i.i.d.，或者测试集特别小（例如总共 300、500 条）。**自己手写的几十道题，正好落在「特别小」这一边**（推断）。

**局限**：必须永远对的题（以前出过的 bug）是 regression test，本来就该每次都跑、每次都看。

**核对**：
- 3/n 原文只在 n > 30 时给出。12 道题 0 错，3/n 是 25%；直接算，单侧 95% 上限是 22%，双侧是 26%。
- 3/n 那篇只读到摘要。

**自测**：12 道攻击题，0 道成功。能说「防住了」吗？
<details><summary>答案</summary>

不能。真实的成功率仍可能高到两成多。只能说「这 12 道没中」。
</details>

**出处**：Eypasch 等，BMJ 1995;311:619，https://pmc.ncbi.nlm.nih.gov/articles/PMC2550668 ；Hardt，2015-08-06，https://research.google/blog/the-reusable-holdout-preserving-validity-in-adaptive-data-analysis/ ；Roelofs 等，NeurIPS 2019，https://par.nsf.gov//servlets/purl/10146131

# 第二部分：已经有卡，只补一点

「出处」只管能在里面查到的事实。把它搬到新场景的那半句是推理，标了（推理）。

| 已有的卡 | 补的一点 | 出处 |
|---|---|---|
| `hi-c-lld-inventory-management-x01-toctou` | 人的批准也是一次 check（推理）。CWE-367 的缓解办法：先锁再 check、用完再核对；缩短 check 和 use 的间隔只是让人更难得手，治不好。GitHub 的「diff 一变旧 approve 作废」是选项，不是默认 | cwe.mitre.org/data/definitions/367.html；GitHub Docs，About protected branches |
| `errors-retry-budget` | 失败分三类，不是两类：过会儿再试；放弃并说明；**不知道对方收没收到，先查再定**（三类是归纳，AWS 那篇只说：重试也好不了的错别重试，不幂等的调用别直接重试）。429 是「太快」，不是「内容错」，和别的 4xx 一起处理会把好内容降级发出去（推理） | AWS Well-Architected REL05-BP03；RFC 6585 |
| `hi-c-sd-dealing-with-contention-n08-optimistic-concurrency` | 抢输的一方手里是旧状态。「重新读取」卡上已有，补的是：回答人的那句话也要来自重读之后，不然双击付款会得到「扣款成功」加一句「付款失败」（推理）。MDN 只说：对不上就返回 412，用来防 lost update | MDN，If-Match |
| `aie-slack-inbox-outbox` | outbox 也要管「告诉用户的话」，不只是发给别的系统的。状态改成作废，那句「作废了」没送到，人会以为一切正常（推理）。relay 可能发两次，卡上已有 | microservices.io，Transactional outbox |
| `k8s-reconcile-loop-prereq` | 同一招可以管界面：不问「刚发生什么」，问「现在该显示什么」，不一样才改。事件只用来催一下，漏了只是慢，不会错。账本和审计除外，那里每次变化都要留（用到界面和这个例外是推理，「漏了只是慢」卡上已有） | kubernetes.io，Controllers |
| `fsm-persistence-atomic-file-write` | 目标是 symlink 时，`rename` 换掉的是 link 本身，要先解析到它指的文件。硬盘满时最危险：清空那一步照样成功，写入那一步才失败（推理，没有真的写满硬盘试） | rename(2) |
| `testing-coverage-cannot-prove` | Google 不看 mutation 总分（"neither concrete nor actionable"），只在 review 时一行最多给一处；靠规则去掉没意义的改动后，开发者认为有用的从 15% 升到 89%。接触 mutant 越多的开发者写的测试也越多，1,502 个高优先级 bug 里 70% 有对应的 mutant。只是一家公司的数据，作者自己说不是完全随机的对照实验 | arXiv 2102.11378；arXiv 2103.07189 |
| `aid-property-fuzz` | 用在并发上：定下「无论什么顺序都成立」的几句（没发两次、没有悄悄消失），随机排顺序、随机杀进程，最后只查这几句。Jepsen 就是边注入故障边记 history，结束后再查。有线程时，同一个 seed 也不保证同样的顺序（推理） | jepsen README |
| `aie-guardrail-detector-limits` | 不能让读了外来内容的模型自己报告「有没有人想操纵我」：被骗到时，它恰好不会报（推理）。新数据：12 种防护，自适应攻击对多数的成功率超过 90%。单看四种检测器，底层模型用 Gemini-2.5 Pro 时，三种约 90% 或更高，PIGuard 71%；换别的底层模型有高有低，最低一组 49%。作者仍认为检测器能挡住不太高明的攻击，但多叠几层解决不了根本问题 | arXiv 2510.09023 |

**考自己（合起来）**：用户在手机上点「发送」，服务器回了 429，程序换成纯文字又发了一次，然后进程被杀。列出这里用到的四条。
<details><summary>答案</summary>

批准绑内容（纯文字版他没看过）；429 是等一下，不是内容错；进程死后不知道收没收到，先查再定；要告诉用户的结果得先存下来，再去说。
</details>

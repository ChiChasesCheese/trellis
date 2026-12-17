# AI 工程面试（AI Engineering Interviews）：从应用到模型

术语规则：技术术语一律用英文原词，正文用中文（Chi 2026-11-20）

读者：资深后端工程师，机器学习基础薄弱，目标是备考 Sr/Staff AI engineer 面试；每个术语在用到之前先定义，答案要到 Sr/Staff 的深度。
来源：书 AI Engineering Interviews（14 章、354 道面试题）；每道题都映射到一个 leaf（qmap.json）。每章内部按难度排序：定义与机制在前，比较与权衡其次，场景、推导与前沿在最后。
记号：`*` = 面试最常问的核心；`(需先: …)` = 真依赖（先学被需要的 leaf）。

## 1. 全景（Hello AI Engineering）
- 语言模型的三个时代与 GenAI 版图 GenAI landscape — 从 n-gram 的 statistical LM 到 neural LM 再到 LLM，加上厂商与社区的格局；判断一个新模型处在哪一代、能指望它什么 〔出处：aiei ch1 §Language Modeling; Industry Landscape〕
- * LLM 生命周期四阶段 LLM lifecycle — Pretraining、Fine-tuning、Alignment、Inference and deployment 各自产出什么、各自的失败点在哪 〔出处：aiei ch1 §Building Large Language Models〕
- ML Engineer 与 AI Engineer 的分工 — building models 与 building with models 的分界、重叠在 evaluation 和 deployment；决定面试里该讲哪一层 〔出处：aiei ch1 §Career Paths in Generative AI〕
- 模型性能现状与 leaderboard 盲区 Performance landscape — pretrained 与 instruction-tuned 模型的当前水平、榜单没说的事（污染、任务不符） 〔出处：aiei ch1 §Current State of Performance〕
- 对齐微调与任务微调 Alignment vs task fine-tuning — task-specific 提升某个应用上的 performance，alignment 改的是行为与价值取向；混淆两者会选错数据和目标 (需先: LLM 生命周期四阶段 LLM lifecycle) 〔出处：aiei ch1 §Building Large Language Models (Stage 2-3)〕
- 各阶段的 evaluation Lifecycle evaluation — evaluation 随阶段变化：pretraining 看 loss 与 benchmark，alignment 看偏好与安全，上线看线上指标 (需先: LLM 生命周期四阶段 LLM lifecycle) 〔出处：aiei ch1 §Evaluation as a Continuous Process〕
- AI 面试的类型与备考 Interview types — coding、ML 基础、system design、behavioral 各考什么；备考时把时间花在哪 〔出处：aiei ch1 §Interview Types and Preparation〕
- 动机、学习方式与行业判断 Motivation and AI outlook — 开放题：为什么做 AI、怎么跟进变化、最担心什么；答具体经历而不是口号 〔出处：aiei ch1 §Interview Questions Thread 1 (Why AI?)〕
- * 项目故事与 STAR Project story — 几乎每场必问：用 STAR 讲一个用语言模型解决真实问题的项目，突出你的决策和度量 (需先: ML Engineer 与 AI Engineer 的分工) 〔出处：aiei ch1 §Interview Questions Thread 2〕
- * 从零做 GenAI 产品的首要决策 GenAI product decisions — 先定 evaluation 标准、再选 model 与 data 策略、再定 deployment；第一周做错的决定后面很贵 (需先: LLM 生命周期四阶段 LLM lifecycle) (需先: 各阶段的 evaluation Lifecycle evaluation) 〔出处：aiei ch1 §Interview Questions Thread 4〕

## 2. 预训练模型（Pretrained Models）
- * Pretraining 与 foundation model — 在无标注文本上做 next-token 预训练得到通用能力；foundation model 是在其上做各种下游任务的底座 〔出处：aiei ch2 §Why Pretraining Matters〕
- * Base model 与 instruction-tuned model — base 只会续写，instruct 会听指令；做 fine-tuning 或需要原始分布时用 base，直接做产品时用 instruct (需先: Pretraining 与 foundation model) 〔出处：aiei ch2 §Evolution of Pretrained Model Families〕
- * Scaling laws：Kaplan 与 Chinchilla — loss 随参数、token、算力呈幂律下降；Chinchilla 指出参数与 token 应同比例增长，决定怎么分预算 (需先: Pretraining 与 foundation model) 〔出处：aiei ch2 §Scaling Laws and Compute〕
- 训练算力估算 6ND Training FLOPs estimate — dense transformer 训练 FLOPs 约 6ND：前向 2ND 加反向 4ND；用来估 GPU 天数和预算 (需先: Scaling laws：Kaplan 与 Chinchilla) 〔出处：aiei ch2 §Scaling Laws and Compute〕
- Compute-optimal 与刻意 overtraining — compute-optimal 只最小化训练成本；推理量大时多训 token 换更小的模型更划算 (需先: Scaling laws：Kaplan 与 Chinchilla) 〔出处：aiei ch2 §Scaling Laws and Compute〕
- 预训练偏见与 alignment 能修什么 Bias and fairness — 偏见来自数据；alignment 压低表面输出但不抹掉表征中的偏见，要靠评测发现 (需先: Base model 与 instruction-tuned model) 〔出处：aiei ch2 §Interview Questions Thread 4〕
- 预训练模型家族演进与前沿 Model families and frontier — GPT、Llama、Qwen、DeepSeek 等家族的演进脉络，以及 MoE、长上下文、多模态等前沿方向 (需先: Pretraining 与 foundation model) 〔出处：aiei ch2 §Evolution of Pretrained Model Families〕
- * Open-weight、open-source 与 closed API 选型 — 权重可下载不等于开源；按性能、隐私、成本结构、延迟和锁定度决定自建还是调 API (需先: Pretraining 与 foundation model) 〔出处：aiei ch2 §Licensing and Openness; A Practical Decision Framework〕
- Model selection：任务、部署约束与决策框架 — 按任务需求和部署约束缩小候选，再用自己的评测集排序；榜单只能当粗筛 (需先: Open-weight、open-source 与 closed API 选型) 〔出处：aiei ch2 §Choosing the Right Pretrained Model〕

## 3. 提示工程与上下文工程（Prompt Engineering）
- * Prompt engineering 与 context engineering — 从写一句 prompt 到管理整个 context window 的内容和预算；工程问题在于每次调用放什么 〔出处：aiei ch3 §What Is Prompt Engineering?; From Prompt Engineering to Context Engineering〕
- * Context window 的七个组成 — system prompt、user message、few-shot、retrieved context、tool definitions、history、output schema 各占多少 token (需先: Prompt engineering 与 context engineering) 〔出处：aiei ch3 §Anatomy of the Context Window〕
- 有效 prompt 的要素与 edge cases Prompt elements — 清晰指令、上下文、输入数据、输出格式四块；写明边界情况比堆形容词有效 (需先: Context window 的七个组成) 〔出处：aiei ch3 §Fundamentals of Effective Prompting〕
- * Zero-shot、few-shot 与 example 选择 In-context learning — 什么时候加示例、选几条、怎么选（多样性、相关性、顺序）；示例会把模型锁进示例的模式 (需先: 有效 prompt 的要素与 edge cases Prompt elements) 〔出处：aiei ch3 §In-Context Learning; Few-shot prompting〕
- Role prompting 与 rephrase 技巧 — persona 主要调风格与词汇，对事实正确率帮助有限；Rephrase and Respond 让模型先改写问题 (需先: 有效 prompt 的要素与 edge cases Prompt elements) 〔出处：aiei ch3 §Role, style, and emotion prompting〕
- * Structured output：prompt、JSON mode 与 constrained decoding — 三层控制：prompt 约定、API 的 JSON mode、解码时 constrained decoding 保证语法合法 (需先: Context window 的七个组成) 〔出处：aiei ch3 §Anatomy: Output schema〕
- Production 里的 system prompt — 每次请求都带的基础层：角色、规则、格式、安全边界；它的版本管理和缓存影响成本 (需先: Context window 的七个组成) 〔出处：aiei ch3 §Anatomy: System prompt〕
- * Chain-of-thought prompting 与 Auto-CoT — 让模型写出中间步骤提高多步推理正确率；示例质量决定效果，Auto-CoT 自动生成示例 (需先: Zero-shot、few-shot 与 example 选择 In-context learning) 〔出处：aiei ch3 §Chain-of-thought prompting; Automatic Chain-of-Thought〕
- Step-back 与 Program-of-Thoughts CoT alternatives — CoT 可能放大错误：Step-back 先抽象原理，PoT 让模型写代码而不是心算 (需先: Chain-of-thought prompting 与 Auto-CoT) 〔出处：aiei ch3 §Step-Back prompting; Program-of-Thoughts〕
- Decomposition 与 prompt chaining — 把大问题拆成子任务：Least-to-Most 让模型自己拆，prompt chaining 由工程师固定流程 (需先: Chain-of-thought prompting 与 Auto-CoT) 〔出处：aiei ch3 §Decomposition; Least-to-Most; Prompt chaining〕
- Self-consistency 与 Tree-of-thought Multi-path reasoning — 多路径采样后投票，或在搜索树里提前剪枝；用 token 换正确率 (需先: Chain-of-thought prompting 与 Auto-CoT) 〔出处：aiei ch3 §Self-consistency; Tree-of-thought〕
- Generated knowledge 与 RAG 的取舍 — 先让模型写出相关事实再作答；事实必须新或必须可核对时改用 RAG (需先: Chain-of-thought prompting 与 Auto-CoT) 〔出处：aiei ch3 §Generated knowledge〕
- Self-refinement、CoVe 与 Self-calibration Self-critique — 没有外部信号的自我批评常常无效；Chain-of-Verification 独立回答验证问题更可靠 (需先: Chain-of-thought prompting 与 Auto-CoT) 〔出处：aiei ch3 §Self-Criticism and Verification〕
- Multimodal prompting — 图像等模态进入同一个 context window，原则不变，但 token 成本和定位描述要单独考虑 (需先: Context window 的七个组成) 〔出处：aiei ch3 §Interview Questions Thread 5〕
- * Prompt injection 与 jailbreaking — 把恶意指令埋进输入或检索内容；system prompt 防不住，要分隔不可信输入并限制工具权限 (需先: Production 里的 system prompt) 〔出处：aiei ch3 §Prompt injection and jailbreaking〕
- * Prompt 测试、迭代与自动优化 Prompt testing and DSPy — 用测试集、回归和版本管理迭代 prompt；波动先分采样随机性与 prompt 不稳；DSPy 自动搜 prompt (需先: 有效 prompt 的要素与 edge cases Prompt elements) 〔出处：aiei ch3 §Testing and iteration; Automated prompt optimization〕
- * 技术选择的 escalation ladder Technique escalation — 从最简单的 prompt 起步，只有测到失败才上一级；每一级对应一个可观测信号 (需先: Chain-of-thought prompting 与 Auto-CoT) (需先: Decomposition 与 prompt chaining) 〔出处：aiei ch3 §Challenges and Best Practices〕

## 4. RAG 与智能体（RAG and Agents）
- * RAG 解决什么问题 Why use RAG — 运行时检索外部证据并让模型据此生成，缓解知识截止和幻觉；知识大、会变、要引用时选它 〔出处：aiei ch4 §Retrieval-Augmented Generation (RAG)〕
- * RAG pipeline 与失败点 — ingest、chunk、embed、index、retrieve、rerank、generate 逐段，各段典型失败不同 (需先: RAG 解决什么问题 Why use RAG) 〔出处：aiei ch4 §RAG pipeline〕
- * Chunking 与 chunk 上下文技术 — 固定长度、递归、语义切分的取舍；parent-document 与 contextual retrieval 让检索单元和生成单元不同 (需先: RAG pipeline 与失败点) 〔出处：aiei ch4 §RAG: chunking〕
- * Embedding 检索、BM25、Hybrid 与 Re-ranking Hybrid retrieval — embedding 擅长语义、BM25 擅长精确词；两阶段召回加 cross-encoder 重排换精度 (需先: Chunking 与 chunk 上下文技术) 〔出处：aiei ch4 §RAG: retrieval〕
- * RAG evaluation triad — context relevance、groundedness、answer relevance 三分，定位问题出在检索还是生成 (需先: RAG pipeline 与失败点) 〔出处：aiei ch4 §RAG Evaluation Triad〕
- RAG 数据治理：冲突与更新 RAG data freshness — 来源互相矛盾时按时间和权威度处理；文档更新、删除要同步到索引 (需先: RAG pipeline 与失败点) 〔出处：aiei ch4 §RAG: operations〕
- * Agent loop：CoT、ReAct 与 plan-and-execute — 观察、思考、行动的循环；先规划后执行与边做边规划各适合什么任务 (需先: Chain-of-thought prompting 与 Auto-CoT) 〔出处：aiei ch4 §Agents and Tool Use; Agent Loop〕
- * Tool use、MCP 与知识来源选择 — 标准化工具接口降低集成成本；什么时候查检索、调工具、还是靠模型自身知识 (需先: Agent loop：CoT、ReAct 与 plan-and-execute) 〔出处：aiei ch4 §Tools; Model Context Protocol (MCP)〕
- * Agentic RAG 与 static RAG — 静态管线每次同样检索；agentic 让模型决定查什么、查几次，换来灵活也带来循环和停止问题 (需先: RAG pipeline 与失败点) (需先: Agent loop：CoT、ReAct 与 plan-and-execute) 〔出处：aiei ch4 §Agentic RAG〕
- Agent memory tiers — 按时间跨度与用途分层：working、short-term、long-term；决定放进 context 还是外存 (需先: Agent loop：CoT、ReAct 与 plan-and-execute) 〔出处：aiei ch4 §Core Design Choices〕
- Self-RAG、CRAG、query reformulation 与 HyDE — 评估检索质量再纠错，或改写查询、用假想文档做检索 (需先: Agentic RAG 与 static RAG) 〔出处：aiei ch4 §Adaptive RAG Patterns〕
- GraphRAG — 用实体与关系图支持跨文档的全局问题；成本高，只在多跳关系问题上值得 (需先: Embedding 检索、BM25、Hybrid 与 Re-ranking Hybrid retrieval) 〔出处：aiei ch4 §Retrieval-Augmented Generation〕
- * Multi-agent：何时用、协调模式与失败 — 默认单 agent；拆多个只在职责、上下文或并行确实需要时；协调失败比推理失败更常见 (需先: Agent loop：CoT、ReAct 与 plan-and-execute) 〔出处：aiei ch4 §Core Design Choices; Structured Workflow Patterns〕
- Bounded autonomy 与 human-in-the-loop — 限定 agent 能自主做的动作和预算，越界升级给人；边界按风险定 (需先: Agent loop：CoT、ReAct 与 plan-and-execute) 〔出处：aiei ch4 §Production Reality Check〕
- Agent security：guardrails 与 sandboxing — 工具调用带来注入、越权、数据外泄；用最小权限、沙箱和输出校验防御 (需先: Tool use、MCP 与知识来源选择) (需先: Prompt injection 与 jailbreaking) 〔出处：aiei ch4 §Production Reality Check〕
- Agent observability 与 evaluation — trace 每一步、量任务成功率与成本；失败常是多步累积而不是单步错 (需先: Agent loop：CoT、ReAct 与 plan-and-execute) (需先: RAG evaluation triad) 〔出处：aiei ch4 §Evaluation: Agent Evaluation〕
- Agent FinOps — token 成本按调用链累积；缓存、路由、限步数和小模型降本 (需先: Agent loop：CoT、ReAct 与 plan-and-execute) 〔出处：aiei ch4 §Production Reality Check〕

## 5. 评测（Evaluation）
- * Evaluation axes：评什么 — 没有单一指标；按能力、事实性、安全、效率、体验分轴量 〔出处：aiei ch5 §Evaluation Axes〕
- Intrinsic、extrinsic 与 reference-based metrics Text metrics — perplexity 是内在指标，BLEU、ROUGE、BERTScore 对照参考文本；开放生成里它们都不够 (需先: Evaluation axes：评什么) 〔出处：aiei ch5 §Automated Metrics〕
- Calibration 与 ECE — 模型说 80% 有把握时是否真有 80% 正确；ECE 分桶量化 (需先: Evaluation axes：评什么) 〔出处：aiei ch5 §Evaluation Axes〕
- * Capability benchmarks 全景 — MMLU、GSM8K、HumanEval 等各测什么、已经饱和的有哪些，为什么单看榜单不可靠 (需先: Evaluation axes：评什么) 〔出处：aiei ch5 §Standard Capability Benchmarks〕
- Code evaluation：pass@k 与 SWE-bench — 代码能执行，所以有可验证奖励；pass@k 与真实 repo 任务衡量不同能力 (需先: Capability benchmarks 全景) 〔出处：aiei ch5 §Code Generation Benchmarks〕
- * Hallucination：类型与检测 — intrinsic 与 extrinsic 两类；用 claim 分解、检索核对、一致性采样和 judge 检测 (需先: Evaluation axes：评什么) 〔出处：aiei ch5 §Hallucination Evaluation〕
- * LLM-as-judge：原理、bias 与可信度 — 用强模型打分扩大评测规模；position、verbosity、self-preference 偏差要用交换顺序与人工校准压住 (需先: Hallucination：类型与检测) 〔出处：aiei ch5 §LLM-as-Judge Evaluation〕
- Human evaluation 与 Chatbot Arena — 高风险比较、校准 judge、主观质量仍要人；Arena 用成对偏好加 Elo 排序，有分布偏差 (需先: LLM-as-judge：原理、bias 与可信度) 〔出处：aiei ch5 §Human Evaluation〕
- * Benchmark contamination 与 dynamic benchmarks — 测试集泄漏进训练数据让分数虚高；用 n-gram 重叠检测，用持续刷新的题库规避 (需先: Capability benchmarks 全景) 〔出处：aiei ch5 §Benchmark Contamination〕
- Red-teaming 与 adversarial evaluation — 上线前主动攻击模型；有效的红队要迭代、覆盖多类风险、结果回流到训练 (需先: LLM-as-judge：原理、bias 与可信度) 〔出处：aiei ch5 §Red-Teaming and Adversarial Evaluation〕
- * Golden test set、CI/CD 与 shadow deployment — 固定测试集做回归，prompt 或模型改动在 CI 里跑评测，新版本先 shadow 再切流 (需先: LLM-as-judge：原理、bias 与可信度) 〔出处：aiei ch5 §Evaluation in Practice〕
- * Production monitoring — 线上看用户反馈、延迟、成本、质量抽样与漂移，发现离线评测漏掉的问题 (需先: Golden test set、CI/CD 与 shadow deployment) 〔出处：aiei ch5 §Production Monitoring〕
- Evaluation 的开放难题 Open evaluation challenges — 开放式生成没有标准答案、judge 自身可信度、benchmark 衰减，仍无定论 (需先: LLM-as-judge：原理、bias 与可信度) (需先: Benchmark contamination 与 dynamic benchmarks) 〔出处：aiei ch5 §Interview Questions Thread 6〕

## 6. 机器学习基础（Machine Learning Foundation）
- Activation functions：非线性与 LLM 常用选择 — 没有非线性，堆叠线性层等于一层；ReLU、GELU、SwiGLU 的取舍 〔出处：aiei ch6 §From Neurons to Deep Networks; Activation Functions〕
- 深层网络与 universal approximation Deep networks — 深网络是层函数的复合；universal approximation 说能拟合，不说好训 (需先: Activation functions：非线性与 LLM 常用选择) 〔出处：aiei ch6 §Universal Approximation〕
- Transformer 里的层类型 Transformer layer types — embedding、attention、FFN、norm、输出头各负责什么 (需先: 深层网络与 universal approximation Deep networks) 〔出处：aiei ch6 §Layer Types in Transformers〕
- Learning paradigms：监督、自监督、无监督与 RL — 四种范式各自的信号来源；LLM 预训练是自监督，对齐用 RL 〔出处：aiei ch6 §Learning Paradigms〕
- * CLM 与 MLM 自监督目标 — causal LM 预测下一个 token 用于生成，masked LM 双向填空用于理解；预训练目标决定模型能做什么 (需先: Learning paradigms：监督、自监督、无监督与 RL) 〔出处：aiei ch6 §Learning Paradigms〕
- * Cross-entropy 与 Perplexity — next-token 的 loss 是正确 token 概率的负对数；perplexity 是它的指数，量化模型有多困惑 (需先: CLM 与 MLM 自监督目标) 〔出处：aiei ch6 §Loss Functions〕
- 其他 loss：contrastive 与 KL divergence Other loss functions — embedding 训练用 contrastive loss，对齐里的约束用 KL；各自惩罚什么 (需先: Cross-entropy 与 Perplexity) 〔出处：aiei ch6 §Loss Functions〕
- * Gradient descent、SGD 与 momentum — 沿负梯度更新；mini-batch 噪声大，momentum 平滑方向 (需先: Cross-entropy 与 Perplexity) 〔出处：aiei ch6 §Optimization and Training Stability〕
- * Adam 与 AdamW — Adam 同时用一阶矩与二阶矩给每个参数自适应步长；AdamW 把 weight decay 与梯度更新解耦 (需先: Gradient descent、SGD 与 momentum) 〔出处：aiei ch6 §Optimization and Training Stability〕
- * Learning rate schedule：warmup 与 cosine decay LR schedule — 先 warmup 避免早期不稳，再 cosine 衰减；batch size 变大时学习率要跟着调 (需先: Adam 与 AdamW) 〔出处：aiei ch6 §Optimization and Training Stability〕
- Weight initialization — 初始化过大梯度爆炸、过小消失；Xavier、He 按 fan-in/out 缩放 (需先: Gradient descent、SGD 与 momentum) 〔出处：aiei ch6 §Optimization and Training Stability〕
- Gradient clipping — 按全局范数裁剪梯度防止爆炸，是 LLM 训练的标配 (需先: Gradient descent、SGD 与 momentum) 〔出处：aiei ch6 §Optimization and Training Stability〕
- Overfitting 与 regularization — 记训练集而不泛化；dropout、weight decay、early stopping、更多数据 (需先: Gradient descent、SGD 与 momentum) 〔出处：aiei ch6 §Regularization and Generalization〕
- RL 在 LLM pipeline 中的位置 — RL 用在 alignment 阶段：用奖励信号而不是示范来优化策略 (需先: Learning paradigms：监督、自监督、无监督与 RL) 〔出处：aiei ch6 §Learning Paradigms〕
- * LLM training loop 总览 — 从数据、前向、loss、反向、优化器到收敛的完整流程，逐段说哪里会出问题 (需先: Adam 与 AdamW) (需先: Cross-entropy 与 Perplexity) (需先: Learning rate schedule：warmup 与 cosine decay LR schedule) 〔出处：aiei ch6 §Interview Questions Thread 4〕

## 7. Transformer 架构（Transformer Architecture）
- * Transformer 相对 RNN/CNN 的优势与二次代价 Transformer advantages — 并行训练、直接建模长距离依赖；代价是 attention 对序列长度二次增长 〔出处：aiei ch7 §Why Transformers〕
- * Self-attention：Q/K/V 与 scaling — 每个 token 用 query 对所有 key 打分再加权 value；除以根号 d 防止 softmax 饱和 (需先: Transformer 相对 RNN/CNN 的优势与二次代价 Transformer advantages) 〔出处：aiei ch7 §Self-Attention〕
- * Multi-head attention — 多个头在不同子空间看不同关系，再拼接投影 (需先: Self-attention：Q/K/V 与 scaling) 〔出处：aiei ch7 §Multi-Head Attention〕
- Masked self-attention 与 cross-attention Attention variants — causal mask 禁止看未来，cross-attention 的 K/V 来自另一序列 (需先: Self-attention：Q/K/V 与 scaling) 〔出处：aiei ch7 §Masked Self-Attention; Cross Attention〕
- Transformer block — attention 子层加 FFN 子层，各带 residual 与 normalization；堆叠 N 层 (需先: Multi-head attention) 〔出处：aiei ch7 §Transformer Block〕
- FFN 与 SwiGLU Feed-forward network — 逐 token 的两层 MLP，先升维再降维，占大部分参数；现代模型用 gated 变体 (需先: Transformer block) 〔出处：aiei ch7 §Feed-Forward Network (FFN)〕
- Residual connection 与 pre-norm — skip connection 让梯度直通；pre-norm 把 norm 放进残差支路，深层更稳 (需先: Transformer block) 〔出处：aiei ch7 §Residual Connection and Layer Normalization〕
- LayerNorm、RMSNorm 与 BatchNorm Normalization — 按样本内特征归一化适合变长序列；RMSNorm 去掉均值更省 (需先: Residual connection 与 pre-norm) 〔出处：aiei ch7 §Residual Connection and Layer Normalization〕
- * Positional encoding：为什么要、有哪几类 — attention 对顺序不敏感，必须注入位置；absolute、relative、rotary 三条路线 (需先: Self-attention：Q/K/V 与 scaling) 〔出处：aiei ch7 §Positional Encoding〕
- * RoPE — 按位置旋转 query 和 key，使点积只依赖相对距离；现在的默认选择 (需先: Positional encoding：为什么要、有哪几类) 〔出处：aiei ch7 §Rotary Positional Embeddings (RoPE)〕
- ALiBi — 不改 embedding，直接在 attention 分数上加与距离成正比的惩罚，外推友好 (需先: Positional encoding：为什么要、有哪几类) 〔出处：aiei ch7 §Attention with Linear Biases (ALiBi)〕
- 参数计数与 weight tying Parameter counting — 数一个 decoder-only 的参数：embedding、attention、FFN、norm；输入输出 embedding 可共享 (需先: FFN 与 SwiGLU Feed-forward network) (需先: Multi-head attention) 〔出处：aiei ch7 §Interview Questions Thread 4〕
- * 三类架构与 decoder-only 胜出 Architecture types — encoder-only 理解、decoder-only 生成、encoder-decoder 转换；统一目标与 scaling 让 decoder-only 成为主流 (需先: Masked self-attention 与 cross-attention Attention variants) 〔出处：aiei ch7 §Transformer Architecture Types〕
- * LLaMA 配方：RMSNorm、SwiGLU、RoPE 与 GQA LLaMA architecture — 把已知改进组合成干净的参考设计；Llama 各代与 Mistral 的差别 (需先: RoPE) (需先: LayerNorm、RMSNorm 与 BatchNorm Normalization) (需先: FFN 与 SwiGLU Feed-forward network) 〔出处：aiei ch7 §The LLaMA Recipe〕
- Multi-token prediction — 一次预测多个后续 token，提高训练信号密度并可用于推测解码 (需先: 三类架构与 decoder-only 胜出 Architecture types) 〔出处：aiei ch7 §Emerging Architectures〕
- Scaling laws 指导架构尺寸 Architecture sizing — 给定算力预算怎么选深度与宽度、参数与 token (需先: Scaling laws：Kaplan 与 Chinchilla) (需先: 参数计数与 weight tying Parameter counting) 〔出处：aiei ch7 §The LLaMA Recipe〕

## 8. 数据准备与 tokenization（Data Preparation）
- 预训练数据来源 Pretraining data sources — 网页、书籍、代码、论文、对话等来源与各自的质量、授权特点 〔出处：aiei ch8 §Data Collection〕
- * Tokenization 的层级与取舍 Tokenization levels — 字符、词、subword 三层：词表大小、OOV 与序列长度的权衡 〔出处：aiei ch8 §Tokenization〕
- * BPE — 从字符起不断合并最高频相邻对构建词表，编码时按合并顺序应用 (需先: Tokenization 的层级与取舍 Tokenization levels) 〔出处：aiei ch8 §Tokenization〕
- WordPiece 与 Unigram — WordPiece 按似然合并，Unigram 自顶向下裁剪大词表 (需先: BPE) 〔出处：aiei ch8 §Tokenization〕
- Byte-level BPE 与 SentencePiece — 以字节为基本单位不会有 unk；SentencePiece 直接处理原始文本、不依赖空格预切分 (需先: BPE) 〔出处：aiei ch8 §Tokenization〕
- Special tokens — BOS、EOS、PAD 与对话角色标记的作用；训练与推理的模板必须一致 (需先: Tokenization 的层级与取舍 Tokenization levels) 〔出处：aiei ch8 §Tokenization〕
- Vocabulary size 与 tokenizer 训练 — 词表大则序列短但 embedding 大、稀有 token 欠训练；怎么用语料训练 tokenizer (需先: Tokenization 的层级与取舍 Tokenization levels) 〔出处：aiei ch8 §Tokenization〕
- Tokenizer fertility、多语言与 effective context — 每词 token 数决定不同语言的成本与有效上下文长度 (需先: Tokenization 的层级与取舍 Tokenization levels) 〔出处：aiei ch8 §Tokenization〕
- * Web 数据 cleaning pipeline — 语言识别、启发式过滤、去重、质量分类、安全过滤的顺序 (需先: 预训练数据来源 Pretraining data sources) 〔出处：aiei ch8 §Data Cleaning〕
- Deduplication：MinHash 与规模 — 重复数据导致记忆与评测泄漏；精确去重加 MinHash 近似去重 (需先: Web 数据 cleaning pipeline) 〔出处：aiei ch8 §Data Cleaning〕
- Quality classifier 与 perplexity filtering — 用分类器或小模型困惑度挑出高质量文本 (需先: Web 数据 cleaning pipeline) 〔出处：aiei ch8 §Data Cleaning〕
- PII removal — 正则与 NER 识别并脱敏邮箱、电话、地址 (需先: Web 数据 cleaning pipeline) 〔出处：aiei ch8 §Data Cleaning〕
- Toxicity 过滤与 over-filtering — 过滤有害内容，但过度过滤会丢掉稀有与边缘语言，伤害泛化 (需先: Web 数据 cleaning pipeline) 〔出处：aiei ch8 §Data Cleaning〕
- Data mixture 与 temperature sampling — 按数据源配比，temperature 平滑大小源的权重；过采样小数据集有过拟合风险 (需先: 预训练数据来源 Pretraining data sources) 〔出处：aiei ch8 §Corpus Sampling〕
- Data scheduling、curriculum 与 annealing — 训练阶段不同配比，末期用高质量数据 annealing (需先: Data mixture 与 temperature sampling) 〔出处：aiei ch8 §Data Scheduling〕
- Synthetic data 与 model collapse — 用模型生成训练数据补稀缺领域；错误放大与多样性下降最终导致 collapse (需先: Data mixture 与 temperature sampling) 〔出处：aiei ch8 §Synthetic Data Generation〕

## 9. 训练生成式模型（Training of Generative AI Models）
- 训练数据流水线 Training data pipeline — raw text 到 token、batch、loss、梯度更新；大数据集用流式读取，epoch 的含义随之改变 〔出处：aiei ch9 §Dataset and DataLoader〕
- Batching 与 loss mask — 按长度分桶或 packing 减少 padding；attention mask 与 label 的构造 (需先: 训练数据流水线 Training data pipeline) 〔出处：aiei ch9 §Tokenizer and Data Collator〕
- GPU 显存构成 GPU memory — 参数、梯度、优化器状态、activation 四块抢显存；定位 OOM 先看哪块 (需先: 训练数据流水线 Training data pipeline) 〔出处：aiei ch9 §Forward Pass, Loss, and Backpropagation〕
- * Mixed precision：FP16、BF16 与 loss scaling — 低精度算、高精度存 master weights；FP16 要 loss scaling，BF16 动态范围大 (需先: GPU 显存构成 GPU memory) 〔出处：aiei ch9 §Mixed Precision Training〕
- * Activation checkpointing 与 gradient accumulation — 重算换显存；累积小 batch 的梯度模拟大 batch；两者解决的问题不同 (需先: GPU 显存构成 GPU memory) 〔出处：aiei ch9 §Activation Checkpointing; Gradient Accumulation〕
- 训练监控、MFU 与 checkpoint resume Training monitoring — 看 loss、grad norm、吞吐；MFU 衡量算力利用率；checkpoint 要含优化器与数据位置 (需先: 训练数据流水线 Training data pipeline) 〔出处：aiei ch9 §Training Optimization〕
- * 分布式训练策略全景 Parallelism overview — data、tensor、pipeline、sequence、expert 并行各切什么 (需先: GPU 显存构成 GPU memory) 〔出处：aiei ch9 §Parallelism in Training〕
- DDP、FSDP 与 ZeRO — DDP 复制模型并 all-reduce 梯度；ZeRO 与 FSDP 把优化器、梯度、参数分片 (需先: 分布式训练策略全景 Parallelism overview) 〔出处：aiei ch9 §Parallelism in Training〕
- Tensor parallelism — 层内按矩阵切分，每层都要通信，通常限在节点内 (需先: 分布式训练策略全景 Parallelism overview) 〔出处：aiei ch9 §Parallelism in Training〕
- Pipeline parallelism 与 bubble — 按层分 stage，micro-batch 填充流水线减小 bubble (需先: 分布式训练策略全景 Parallelism overview) 〔出处：aiei ch9 §Parallelism in Training〕
- Hybrid parallelism — 3D 并行组合，按通信带宽把维度映射到拓扑 (需先: DDP、FSDP 与 ZeRO) (需先: Tensor parallelism) (需先: Pipeline parallelism 与 bubble) 〔出处：aiei ch9 §Parallelism in Training〕
- * MoE 架构与 routing — 用 router 稀疏激活少数 expert，参数多而每 token 算力不变；Mixtral 的总参数与激活参数不同 (需先: FFN 与 SwiGLU Feed-forward network) 〔出处：aiei ch9 §Mixture of Experts (MoE): Architecture and Routing〕
- MoE load balancing 与 expert collapse — router 偏向少数 expert 导致塌缩，用辅助 loss 或无损均衡手段维持分布 (需先: MoE 架构与 routing) 〔出处：aiei ch9 §Training Challenges〕
- Expert parallelism — 把 expert 分到不同设备，用 all-to-all 路由 token，处理容量与通信 (需先: MoE 架构与 routing) (需先: 分布式训练策略全景 Parallelism overview) 〔出处：aiei ch9 §Scaling and Systems Considerations〕
- MoE vs dense：推理代价与选型 — MoE 的显存和小 batch 效率比 dense 差；容量大、推理并发高时才划算 (需先: MoE load balancing 与 expert collapse) 〔出处：aiei ch9 §Design Trade-offs〕
- Knowledge distillation — 小模型学习大模型的输出分布或生成样本；soft 与 hard distillation 的区别 (需先: Cross-entropy 与 Perplexity) 〔出处：aiei ch9 §Knowledge Distillation〕

## 10. 微调（Fine-Tuning）
- * SFT 改变什么与 continual pretraining What SFT changes — SFT 主要改行为而不是知识；continual pretraining 继续 next-token 学领域知识 〔出处：aiei ch10 §Types of Fine-Tuning〕
- * Prompting、RAG 与 fine-tuning 的选择 — 先判断瓶颈是行为还是知识；缺信息或信息常变时别 fine-tune (需先: SFT 改变什么与 continual pretraining What SFT changes) (需先: RAG 解决什么问题 Why use RAG) 〔出处：aiei ch10 §When to Fine-Tune vs Not?〕
- * SFT objective 与 loss masking — 自回归 cross-entropy，只在 response token 上算 loss (需先: SFT 改变什么与 continual pretraining What SFT changes) 〔出处：aiei ch10 §SFT Training Basics〕
- * SFT 数据：来源、质量与数量 SFT data — 几千条高质量胜过海量低质（LIMA）；多样性、一致性、正确性 (需先: SFT 改变什么与 continual pretraining What SFT changes) 〔出处：aiei ch10 §Where the Data Comes From〕
- Chat template 与 example packing — 按模板分隔 system、user、assistant；packing 提效但可能跨样本污染 (需先: SFT objective 与 loss masking) 〔出处：aiei ch10 §SFT Training Basics〕
- * Full fine-tuning vs PEFT — PEFT 便宜、可切换、不易遗忘；full fine-tuning 容量最大 (需先: SFT 改变什么与 continual pretraining What SFT changes) 〔出处：aiei ch10 §Parameter-Efficient Fine-Tuning (PEFT)〕
- * LoRA 原理 — 冻结原权重，学低秩增量 BA；低秩假设使训练参数大幅减少 (需先: Full fine-tuning vs PEFT) 〔出处：aiei ch10 §LoRA (Low-Rank Adaptation)〕
- * LoRA 超参：rank 与作用层 LoRA hyperparameters — rank、alpha、dropout 与挂在哪些线性层；任务离基座越远 rank 越大 (需先: LoRA 原理) 〔出处：aiei ch10 §LoRA (Low-Rank Adaptation)〕
- QLoRA — 基座 4-bit NF4 量化冻结，只训 LoRA；单卡微调大模型 (需先: LoRA 原理) 〔出处：aiei ch10 §QLoRA (Quantized LoRA)〕
- Prompt tuning 与 prefix tuning — 学习软 token：prompt tuning 只在输入层，prefix tuning 每层都加 (需先: Full fine-tuning vs PEFT) 〔出处：aiei ch10 §Prompt Tuning; Prefix Tuning〕
- Adapters — 在层内插入小瓶颈 MLP；相比 LoRA 增加推理延迟 (需先: Full fine-tuning vs PEFT) 〔出处：aiei ch10 §Adapters〕
- LoRA merge 与变体 — 推理前把增量并回基座没有额外延迟；DoRA、LoRA+ 等变体 (需先: LoRA 原理) 〔出处：aiei ch10 §LoRA (Low-Rank Adaptation)〕
- * Catastrophic forgetting — 微调后通用能力下降；混合通用数据、降学习率、用 PEFT 缓解 (需先: SFT 改变什么与 continual pretraining What SFT changes) 〔出处：aiei ch10 §Failure Modes〕
- SFT 上线前的 evaluation gate — 目标任务提升、通用能力不退化、安全不退化三条都过才发布 (需先: Catastrophic forgetting) 〔出处：aiei ch10 §Evaluation of SFT〕
- NEFTune — 训练时给输入 embedding 加噪声，提高指令跟随质量 (需先: SFT objective 与 loss masking) 〔出处：aiei ch10 §Fine-Tuning Knobs That Actually Change Outcomes〕
- PEFT failure modes 与 capacity ladder — PEFT 质量到顶时按容量阶梯：加 rank、扩作用层、再考虑 full fine-tuning (需先: LoRA 超参：rank 与作用层 LoRA hyperparameters) 〔出处：aiei ch10 §Failure Modes〕
- Multi-adapter serving — 一个基座加多个 LoRA adapter 在线切换，服务大量任务变体 (需先: LoRA merge 与变体) 〔出处：aiei ch10 §Failure Modes〕

## 11. 对齐（Alignment）
- * Alignment 与 RLHF pipeline — 预训练模型有知识但不可控；RLHF 三步：SFT、训练 reward model、用 RL 优化策略 (需先: RL 在 LLM pipeline 中的位置) 〔出处：aiei ch11 §Reinforcement Learning from Human Feedback (RLHF)〕
- Reward model 与 Bradley-Terry — 用成对偏好训练打分模型，概率正比于两个回答得分之差的 sigmoid (需先: Alignment 与 RLHF pipeline) 〔出处：aiei ch11 §Stage 2: Reward Model Training〕
- KL penalty — 约束策略不要偏离参考模型，防止 reward hacking 和语言退化 (需先: Reward model 与 Bradley-Terry) 〔出处：aiei ch11 §Stage 3: Optimize Policy Against the Reward Model〕
- * PPO — clip 概率比限制每步更新幅度的 policy gradient；RLHF 要同时维护四个模型 (需先: KL penalty) 〔出处：aiei ch11 §Stage 3: Optimize Policy Against the Reward Model〕
- * DPO — 把偏好损失直接写成策略与参考模型的对数比，不需要 reward model 与 RL 循环 (需先: Reward model 与 Bradley-Terry) 〔出处：aiei ch11 §Direct Preference Optimization〕
- DPO 变体与 RLHF vs DPO — IPO、KTO、SimPO 修补 DPO 的缺陷；连续奖励、在线探索时仍选 RLHF (需先: DPO) (需先: PPO) 〔出处：aiei ch11 §DPO Variants〕
- Constitutional AI 与 RLAIF — 用成文原则让模型自评自改，AI 反馈替代人工标注；准则能写清楚时才可靠 (需先: Alignment 与 RLHF pipeline) 〔出处：aiei ch11 §Constitutional AI and RLAIF〕
- * Reward hacking — 策略钻奖励代理的空子，得分高但偏离真实目标 (需先: Reward model 与 Bradley-Terry) 〔出处：aiei ch11 §Reward Hacking and Specification Gaming〕
- Sycophancy — 偏好数据奖励附和，模型就学会迎合用户 (需先: Reward hacking) 〔出处：aiei ch11 §Reward Hacking and Specification Gaming〕
- Alignment tax — 对齐可能降低某些能力，现代配方已大幅缓解 (需先: Alignment 与 RLHF pipeline) 〔出处：aiei ch11 §The Alignment Tax〕
- Inner vs outer alignment — outer 问目标是否写对，inner 问模型学到的目标是否就是写下的目标 (需先: Reward hacking) 〔出处：aiei ch11 §Inner vs. Outer Alignment〕
- * Jailbreak attacks — 对齐是行为层面的，可被角色扮演、编码、many-shot 等绕过 (需先: Alignment 与 RLHF pipeline) 〔出处：aiei ch11 §Jailbreak Attacks〕
- 分层防御 Safety defenses — 输入过滤、模型层对齐、输出过滤、监控叠加，没有单点可靠 (需先: Jailbreak attacks) 〔出处：aiei ch11 §Defense Strategies〕
- Scalable oversight 与 weak-to-strong — 模型强过人类评估者时怎么监督：辩论、递归 reward、弱监督强 (需先: Reward hacking) 〔出处：aiei ch11 §Scalable Oversight〕
- Alignment evaluation 与 open problems — 多维度评估对齐程度；scalable oversight、欺骗性对齐等仍无解 (需先: Scalable oversight 与 weak-to-strong) (需先: Inner vs outer alignment) 〔出处：aiei ch11 §Evaluation〕

## 12. 推理模型（Reasoning Models）
- * Reasoning model 与普通 LLM 的区别 — 普通 LLM 每个答案用固定算力，reasoning model 先生成长 thinking tokens 再作答，算力随难度变 〔出处：aiei ch12 §Types of Reasoning; Thinking Tokens〕
- CoT 长度、模型规模与 emergence Thinking length — CoT 长度与质量非单调；推理能力随规模涌现，小模型加 CoT 反而差 (需先: Reasoning model 与普通 LLM 的区别) 〔出处：aiei ch12 §Thinking Tokens〕
- * RLVR 与 RLHF 的区别 — RLVR 用可程序验证的奖励（数学答案、代码测试），不需要 reward model (需先: Alignment 与 RLHF pipeline) 〔出处：aiei ch12 §Reinforcement Learning with Verifiable Rewards (RLVR)〕
- Format rewards — 用规则奖励强制 thinking 标签等输出结构 (需先: RLVR 与 RLHF 的区别) 〔出处：aiei ch12 §Training Reasoning Models〕
- PRM 与 ORM — outcome reward 只看最终答案，process reward 给每一步打分；PRM 稠密但标注贵 (需先: RLVR 与 RLHF 的区别) 〔出处：aiei ch12 §Process Reward Models vs. Outcome Reward Models〕
- * GRPO — 同一 prompt 采样一组回答，用组内相对得分当 advantage，不需要 critic (需先: PPO) (需先: RLVR 与 RLHF 的区别) 〔出处：aiei ch12 §Group Relative Policy Optimization (GRPO)〕
- GRPO advantage 与退化 group — advantage 是组内标准化的奖励；全对或全错时 advantage 为零、无梯度 (需先: GRPO) 〔出处：aiei ch12 §Group Relative Policy Optimization (GRPO)〕
- * Inference-time compute scaling — 用更多 thinking tokens、采样或搜索换正确率；按题目难度分配预算最划算 (需先: Reasoning model 与普通 LLM 的区别) 〔出处：aiei ch12 §Inference-Time Compute Scaling〕
- Reasoning distillation — 用大推理模型的 trace 做 SFT 训小模型；小模型上通常比直接 RL 更划算 (需先: Reasoning model 与普通 LLM 的区别) 〔出处：aiei ch12 §Reasoning Distillation〕
- Rejection sampling 与 STaR — 采样后只保留答对的推理链再训练，迭代自我改进 (需先: Reasoning distillation) 〔出处：aiei ch12 §Reasoning Distillation〕
- Reasoning effort 与延迟 — 可调 thinking 预算，质量和延迟成本之间做取舍 (需先: Inference-time compute scaling) 〔出处：aiei ch12 §Inference-Time Compute Scaling〕
- MCTS 在 LLM 推理中的角色 — 树搜索探索推理路径，用价值估计剪枝；成本高 (需先: Inference-time compute scaling) (需先: PRM 与 ORM) 〔出处：aiei ch12 §Inference-Time Compute Scaling〕
- * DeepSeek-R1 多阶段 pipeline — 冷启动 SFT、推理 RL、拒绝采样 SFT、全场景 RL；它证明纯 RL 能涌现推理 (需先: GRPO) (需先: Format rewards) (需先: Rejection sampling 与 STaR) 〔出处：aiei ch12 §Multi-Stage Training Pipeline〕
- Reasoning benchmarks 与主流模型 — AIME、GPQA、SWE-bench 等；哪些已饱和；o1/o3、R1 的差异 (需先: DeepSeek-R1 多阶段 pipeline) 〔出处：aiei ch12 §Evaluation and Benchmarks〕
- 误差累积、unfaithful CoT 与安全 — 链越长错误越累积；写出的推理未必是真实计算过程，监督它有风险 (需先: Reasoning model 与普通 LLM 的区别) 〔出处：aiei ch12 §Challenges and Limitations〕
- 会推理还是模式匹配 Reasoning or pattern matching — 两边的证据与仍未解决的研究问题 (需先: 误差累积、unfaithful CoT 与安全) 〔出处：aiei ch12 §Reasoning or Pattern Matching?〕

## 13. LLM 推理（LLM Inference）
- * Prefill 与 decode — prefill 并行处理整个 prompt 是 compute-bound，decode 逐 token 生成是 memory-bound (需先: Self-attention：Q/K/V 与 scaling) 〔出处：aiei ch13 §Prefill and Decode〕
- * Decoding strategies 与 decode-time 去幻觉 — greedy、beam、sampling（temperature、top-k、top-p、min-p）；DoLa 等对比解码 〔出处：aiei ch13 §Decoding Strategies〕
- * Decode 为何 memory-bound：arithmetic intensity 与 roofline — 每步要读完整权重，算术强度低；减少读取量比加算力更有效 (需先: Prefill 与 decode) 〔出处：aiei ch13 §Prefill and Decode〕
- * Inference metrics 与延迟诊断 TTFT and TPOT — TTFT 看 prefill，TPOT 看 decode，throughput 看批处理；按指标定位瓶颈 (需先: Prefill 与 decode) 〔出处：aiei ch13 §Key Metrics〕
- * KV cache 大小估算 — 每层每 token 存 K 与 V；大小随层数、序列长度、KV 头数线性增长 (需先: Prefill 与 decode) 〔出处：aiei ch13 §Attention and Memory Optimization〕
- * MQA、GQA 与 MLA — 让多个 query 头共享 KV 头，或低秩压缩 KV，成倍缩小 cache (需先: KV cache 大小估算) (需先: Multi-head attention) 〔出处：aiei ch13 §Architecture-Level KV Cache Reduction〕
- KV cache 运行时管理 PagedAttention and prefix caching — 分页分配避免碎片，prefix caching 复用共同前缀，量化与淘汰 (需先: KV cache 大小估算) 〔出处：aiei ch13 §Runtime KV Cache Optimization〕
- * Quantization 基础：PTQ 与 QAT — INT8/INT4 缩小权重加快 decode；PTQ 事后量化简单，QAT 训练中感知量化精度更好 (需先: Decode 为何 memory-bound：arithmetic intensity 与 roofline) 〔出处：aiei ch13 §Quantization〕
- GPTQ、AWQ 与 activation quantization — GPTQ 逐层补偿量化误差，AWQ 保护重要通道；激活有离群值更难量化 (需先: Quantization 基础：PTQ 与 QAT) 〔出处：aiei ch13 §Quantization〕
- Pruning — 非结构化剪枝稀疏度高但难加速，结构化剪枝可直接提速 (需先: Quantization 基础：PTQ 与 QAT) 〔出处：aiei ch13 §Pruning〕
- Continuous batching 与系统层优化 — 按 token 步调度、完成即换入新请求，利用率远高于静态 batch (需先: Prefill 与 decode) 〔出处：aiei ch13 §Continuous Batching〕
- * Speculative decoding — 小模型起草、大模型并行验证；小 batch 受益，大 batch 可能更慢 (需先: Decode 为何 memory-bound：arithmetic intensity 与 roofline) (需先: Decoding strategies 与 decode-time 去幻觉) 〔出处：aiei ch13 §Speculative Decoding〕
- Prefill/decode disaggregation 与 chunked prefill — 分开部署避免长 prefill 卡住 decode，或把 prefill 切块混排 (需先: Continuous batching 与系统层优化) 〔出处：aiei ch13 §Prefill/Decode Disaggregation〕
- Serving frameworks 对比 — vLLM、TensorRT-LLM、SGLang 等在硬件、延迟、功能上的取舍 (需先: Continuous batching 与系统层优化) 〔出处：aiei ch13 §Inference Frameworks〕
- 端侧部署 On-device deployment — 手机和笔记本受内存与功耗限制，需要量化与小模型 (需先: Quantization 基础：PTQ 与 QAT) 〔出处：aiei ch13 §Interview Questions Thread 6〕
- Model routing 与 cascading — 按难度把请求分给小模型或大模型；路由器与升级阈值要用评测调 (需先: Golden test set、CI/CD 与 shadow deployment) 〔出处：aiei ch13 §Model Routing and Cascading〕

## 14. 长上下文（Long Context Modeling）
- * Context length 与长序列为什么难 Long-context challenges — context length 是一次前向能处理的 token 上限；二次 attention 与 KV cache 是瓶颈 (需先: Transformer 相对 RNN/CNN 的优势与二次代价 Transformer advantages) 〔出处：aiei ch14 §Why Long Sequences Are Hard〕
- * Lost in the middle — 长上下文中模型偏重开头结尾；塞更多不等于答得更好 (需先: Context length 与长序列为什么难 Long-context challenges) 〔出处：aiei ch14 §Why Long Sequences Are Hard〕
- * Context extension 方法全景 — 继续预训练、位置插值、位置缩放、外部记忆、检索五类；扩展后检索质量不一定提升 (需先: RoPE) 〔出处：aiei ch14 §Context Extension Techniques〕
- Position Interpolation、NTK-aware 与 YaRN — 把位置压回训练范围；NTK 与 YaRN 按频段缩放保留高频 (需先: Context extension 方法全景) 〔出处：aiei ch14 §Positional interpolation; Positional scaling〕
- Exact 与 approximate attention — exact 保持 softmax attention 结果，approximate 换精度降成本 (需先: Context length 与长序列为什么难 Long-context challenges) 〔出处：aiei ch14 §Efficient Long-Context Transformers〕
- * FlashAttention — 分块在 SRAM 里算 attention 不落地完整分数矩阵，exact 而且省显存带宽 (需先: Exact 与 approximate attention) 〔出处：aiei ch14 §Exact Attention With Efficient Computation〕
- Sparse attention — 滑窗、全局 token、块稀疏限制可见范围；漏掉远程依赖是主要失败点 (需先: Exact 与 approximate attention) 〔出处：aiei ch14 §Approximate Attention〕
- Linearized 与 low-rank attention — 核函数改写或低秩投影让复杂度降到线性，质量有损 (需先: Exact 与 approximate attention) 〔出处：aiei ch14 §Approximate Attention〕
- SSM 与 Mamba — 固定大小状态循环处理序列，线性复杂度；Mamba 让参数随输入选择 (需先: Context length 与长序列为什么难 Long-context challenges) 〔出处：aiei ch14 §State Space Models (SSMs)〕
- Hybrid SSM-attention 架构 Hybrid architectures — 混合 Mamba 与 attention 层兼顾长序列效率与精确召回，如 Jamba (需先: SSM 与 Mamba) 〔出处：aiei ch14 §State Space Models (SSMs)〕
- Ring attention 与 sequence parallelism — 序列切到多卡，KV 块环形传递，超出单卡的长度也能算 (需先: FlashAttention) (需先: 分布式训练策略全景 Parallelism overview) 〔出处：aiei ch14 §Engineering Long Context in Practice〕
- Maximum 与 effective context length — 声称的最大长度不等于可靠使用的长度 (需先: Lost in the middle) 〔出处：aiei ch14 §Inference and Evaluation of Long Context〕
- Long-context evaluation — needle-in-a-haystack 与 RULER 等基准怎么判断是否真支持该长度 (需先: Maximum 与 effective context length) 〔出处：aiei ch14 §Evaluating Long Context Reliability〕
- * RAG vs long context — 按成本、更新频率、精确引用与推理需求选择检索或直接塞进长上下文 (需先: RAG 解决什么问题 Why use RAG) (需先: Lost in the middle) 〔出处：aiei ch14 §Retrieval-based extension〕
- * 长上下文工程实践 Long-context engineering — 分层策略：FlashAttention、KV 优化、检索与摘要，最后才靠更长窗口 (需先: Context extension 方法全景) (需先: FlashAttention) 〔出处：aiei ch14 §Engineering Long Context in Practice〕

## 不收与合并

概念 | 保留在 | 合并自
---|---|---
RoPE | ch7 Rotary Positional Embeddings | ch14 Positional Encodings（14.7）
Positional encoding 为什么需要、绝对与相对 | ch7 Positional Encoding | ch14（14.5、14.6）
ALiBi | ch7 | ch14（14.8）
Context extension（PI、NTK、YaRN、方法全景） | ch14 Context Extension Techniques | ch7（7.16）
MQA / GQA / MLA 与 KV cache 缩小 | ch13 Architecture-Level KV Cache Reduction | ch7（7.28）、ch14（14.16、14.17）
KV cache 大小估算 | ch13 The KV Cache | ch14（14.2）
KV cache 运行时管理 | ch13 Runtime KV Cache Optimization | ch14（14.18）
Prefill 与 decode | ch13 Prefill and Decode | ch14（14.3）
三类架构与 decoder-only 胜出 | ch7 Transformer Architecture Types | ch1（1.7）、ch2（2.3、2.4）
Mixture of Experts 架构与 routing、load balancing | ch9 Mixture of Experts | ch2（2.12–2.14）
Scaling laws（Kaplan、Chinchilla） | ch2 Scaling Laws and Compute | ch9（9.17）；ch7 的架构尺寸（7.24）保留为引用它的独立 leaf
RAG 解决什么问题 | ch4 Retrieval-Augmented Generation | ch3（3.20）；ch3 的 generated knowledge vs RAG（3.21）留在 ch3
RAG vs long context | ch14 Retrieval-based extension | ch4 的 RAG 总览只引用
Hallucination：类型与检测 | ch5 Hallucination Evaluation | ch3（3.19 附带）、ch13（13.21 decode-time 去幻觉归 Decoding strategies）
Benchmark contamination | ch5 Benchmark Contamination | ch8（8.6）
Capability benchmarks 与 leaderboard | ch5 Standard Capability Benchmarks | ch2（2.17）；ch1/ch2 的 leaderboard 盲区只在 ch1 简述
Open-weight 与 closed 模型选型 | ch2 Licensing and Openness | ch1（1.8）、ch2（2.25）
Model routing 与 cascading | ch13 Model Routing and Cascading | ch1（1.9）、ch5（5.19）
LoRA 与 PEFT | ch10 Parameter-Efficient Fine-Tuning | ch13 的多 adapter 部署只在 ch10 讲
QLoRA 与 quantization | ch10 QLoRA（训练）、ch13 Quantization（部署）各一 leaf | 两处侧重不同，不合并
Prompting / RAG / fine-tuning 如何选 | ch10 When to Fine-Tune vs Not | ch3（3.2）、ch4（4.2）
CLM 与 MLM 预训练目标 | ch6 Learning Paradigms | ch2（2.2）
Tokenization、BPE、WordPiece、Unigram、多语言 | ch8 Tokenization | ch2（2.18–2.21）
Synthetic data 与 model collapse | ch8 Synthetic Data Generation | ch2（2.22）
Adam / AdamW、LR schedule、gradient clipping | ch6 Optimization and Training Stability | ch9（9.11–9.13）
LayerNorm / RMSNorm / BatchNorm | ch7 Residual Connection and Layer Normalization | ch6（6.4）
SSM、Mamba 与 hybrid | ch14 State Space Models | ch7（7.25、7.26）
Perplexity 与 cross-entropy | ch6 Loss Functions | ch5 Perplexity 只作为 intrinsic metric 引用
PPO 与 RLHF | ch11 | ch6（6.8）只讲 RL 在 pipeline 中的位置；ch12 GRPO 依赖它们
Knowledge distillation | ch9 Knowledge Distillation | ch12 reasoning distillation 是独立 leaf；ch13 §Knowledge Distillation 无独立题
Prompt injection 与 jailbreak | ch3 Prompt injection（应用层）、ch11 Jailbreak（模型层）各一 leaf | 侧重不同，不合并；ch4 agent security 引用 ch3

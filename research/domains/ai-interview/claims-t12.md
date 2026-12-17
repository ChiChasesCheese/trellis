card id | claim | basis
aiq-reasoning-vs-standard | Claude extended thinking, DeepSeek-V3.1 thinking toggle, GPT-5 reasoning effort = mode inside one model; 8,000 tokens / 50 tok/s = 160 s | product knowledge (2025); python3 arithmetic
aiq-reasoning-routes | CoT: fixed-depth transformer in TC0, poly-length CoT reaches P | Merrill & Sabharwal 2023 (from memory, fairly sure)
aiq-cot-length | s1 budget forcing appends "Wait"; Dr. GRPO removes 1/|o| length bias (long wrong answers) ; wrong answers longer than right ones "observed in several studies" (qualitative) | s1 (Muennighoff 2025), Liu et al. 2025 Understanding R1-Zero-like training
aiq-reasoning-scale | CoT helps only above ~100B (Wei 2022); emergence metric artifact (Schaeffer 2023); R1-Distill-Qwen-7B AIME24 55.5; Qwen3 thinking from 0.6B | papers; R1 report; Qwen3 release
aiq-rlvr-vs-rlhf | Yue et al. 2025: large-k pass@k of base >= RL model (contested); R1-Zero avoids neural RM due to reward hacking | Yue 2025; R1 paper "unsuccessful attempts" section
aiq-format-rewards | R1 added language-consistency reward, slight perf drop | R1 paper
aiq-prm-vs-orm | PRM 78.2% vs ORM 72.4% best-of-N (N up to 1860) on MATH test subset; PRM800K ~800k step labels; Math-Shepherd MC step labels; R1 PRM reasons | Lightman 2023 (LESS SURE on N=1860); Wang 2023; R1 paper
aiq-grpo-how | 7B*16 B = 112 GB; G=64 DeepSeekMath, G=16 R1; KL estimator; R1 supplement: PPO can match GRPO with tuned lambda | python3; papers; Nature SI (summary only, LESS SURE)
aiq-grpo-vs-gae | GAE formula; RLOO leave-one-out baseline | standard
aiq-grpo-variants | DAPO: clip-higher, dynamic sampling, token-level loss, overlong shaping, no KL; Dr. GRPO drops length+std norm; GSPO sequence-level ratio for MoE; 0.01->0.012 at eps 0.2 | DAPO (ByteDance Seed 2025), Dr. GRPO, GSPO (Qwen 2025); arithmetic (GSPO less sure)
aiq-test-time-scaling | Snell 2024: ~14x larger model FLOPs-matched, ~4x less compute than best-of-N; o1 log-linear test-time curve | papers/blog from memory (LESS SURE on 14x/4x)
aiq-compute-optimal | 1-0.7^8 = 94.2% | python3
aiq-reasoning-effort | effort levels, Claude thinking budget | API docs, generic wording
aiq-mcts-llm | R1 reports MCTS unsuccessful (search space, local optima, value model); rStar-Math uses MCTS for data | R1 paper; rStar-Math (LESS SURE on detail)
aiq-reasoning-distillation | 7B AIME24 55.5; Qwen-32B RL ~47 vs distill ~72.6 | R1 paper table (LESS SURE: 47.0 / 72.6 from memory)
aiq-rejection-sampling | 1-0.95^16 = 56% | python3
aiq-star | STaR on GPT-J 6B, arithmetic + CommonsenseQA | Zelikman 2022
aiq-r1-pipeline | ~600k reasoning + ~200k non-reasoning SFT samples; stage 3 SFT from base | R1 paper
aiq-r1-significance | R1-Zero AIME24 15.6 -> 71.0, maj 86.7; R1 MATH-500 97.3, AIME24 79.8; Nature Sept 2025; RL cost ~$294k | R1 paper/Nature (cost: LESS SURE)
aiq-reasoning-benchmarks | o3 AIME24 ~91.6% at release; 1/30 = 3.3 pts; 2026 status qualitative only (searched, no reliable figures) | OpenAI o3 release (fairly sure)
aiq-reasoning-landscape | timeline: o1 2024-09, R1 2025-01, Claude 3.7 2025-02, o3/o4-mini + Qwen3 2025-04, GPT-5 + V3.1 2025-08, V3.2 2025-12 | release notes; V3.2 date from DeepSeek news251201; no 2026 model named (web search results conflicting)
aiq-error-propagation | 0.95^10=0.60, ^20=0.36, 0.9^(1/20)=0.9947, 0.99^50=0.61; Illusion of Thinking dispute | python3; Apple 2025 + rebuttals
aiq-unfaithful-cot | Turpin 2023, Lanham 2023 (bigger = less faithful on some tasks); reasoning-model hint mention qualitative | papers
aiq-reasoning-safety | Baker et al. 2025 obfuscated reward hacking; multi-lab CoT monitorability position paper | OpenAI 2025; July 2025 (LESS SURE on authorship wording)
aiq-logical-inconsistency | albatross / magpie examples | Mitchell 2022 via chapter
aiq-reasoning-or-pattern | Wu 2024 counterfactual; GSM-Symbolic + NoOp; IMO 2025 gold-level reported by two labs | papers; July 2025 announcements
aiq-reasoning-open-questions | design suggestions only | -

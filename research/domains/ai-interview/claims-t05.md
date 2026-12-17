# claims t05 (card id | claim | basis)

aiq-perplexity | probs .5,.25,.125,.5 -> bits 1,2,3,1, mean 1.75, PPL 2^1.75 = 3.36 | python3
aiq-perplexity | PPL not comparable across tokenizers; use bits-per-byte | standard knowledge
aiq-reference-metrics | example BLEU: p1=2/6, p2=1/5, p3=p4=0 -> unsmoothed 0; BP = exp(1-r/c) for c<r | hand count + standard BLEU definition
aiq-reference-metrics | COMET is a learned MT metric trained on human ratings, correlates better than BLEU | Rei et al. 2020; qualitative only
aiq-calibration-ece | ECE example bins -> 0.113 | python3
aiq-calibration-ece | RLHF degrades token-prob calibration; temperature scaling; Brier, AUROC | standard (Kadavath 2022, Guo 2017); no figure
aiq-benchmark-landscape | GPQA non-experts ~34% with web access (random 25%) | GPQA paper (Rein et al. 2024)
aiq-benchmark-landscape | MMLU 57 subjects 4-way; MMLU-Pro 10-way; "about 14k test questions" -> SE ~0.3pt at 90% | MMLU test split 14,042 (from memory, hedged "1万多"); sqrt(.9*.1/14000)=0.0025
aiq-benchmark-reliability | HumanEval 164 problems, p=.8 -> SE 3.1pt, 95% CI +-6.1 | python3
aiq-code-eval-pass-at-k | n=10,c=3: pass@1=.3, pass@5=.9167 | python3
aiq-code-eval-pass-at-k | pass^k = all k succeed, from agent benchmarks (tau-bench) | named generally; no figure
aiq-code-eval-pass-at-k | adding tests (HumanEval+) lowers pass rates | EvalPlus; qualitative, no figure
aiq-swe-bench | FAIL_TO_PASS / PASS_TO_PASS test sets; Verified = 500 human-validated tasks | SWE-bench paper; OpenAI Verified release (500 from memory)
aiq-hallucination-detection | n for 2% +-1% at 95% = 753 | python3
aiq-llm-judge-basics | GPT-4 judge agrees with humans >80% on pairwise, comparable to human-human | Zheng et al. 2023 (MT-Bench/Arena); stated as >80%
aiq-llm-judge-basics | pairwise n(n-1)/2 | arithmetic
aiq-judge-bias | Arena adds style control (length, markdown) | LMSYS Arena 2024; qualitative
aiq-judge-trust | kappa: p_o .8, p_e .5 -> .6 ; skewed 90/10: p_e .82 -> -0.111 | python3
aiq-chatbot-arena | Elo win prob 400 diff -> .909, 100 diff -> .640 | python3
aiq-chatbot-arena | Arena uses Bradley-Terry fit + bootstrap CIs | LMSYS Arena publications; from memory, medium sure
aiq-structured-human-eval | MT-Bench 80 multi-turn questions, 8 categories | MT-Bench paper
aiq-when-human-eval | p=.55,n=400 -> SE .025, CI +-4.9; +-2.5 needs ~1521 | python3
aiq-contamination | GPT-3 paper used 13-gram overlap; BIG-bench canary GUID | Brown et al. 2020; BIG-bench; from memory
aiq-contamination | black-box tests: completion test, ordering test (Oren et al. 2024 exchangeability) | Oren et al. 2024 is the ordering test; book attributes rephrase-variant to Oren, corrected
aiq-dynamic-benchmarks | LiveCodeBench tags problems by release date, filter after cutoff | LiveCodeBench paper
aiq-red-teaming | ASR over 100 tries at 1% = 63.4%; 10 tries = 9.6% | python3
aiq-red-team-program | XSTest tests over-refusal on safe-but-sensitive prompts | Rottger et al. 2023
aiq-regression-gate-stats | SE 1.8pt, +-3.5; discordant 30/15 -> z 2.24, p .025 (exact sign test .036); unpaired SE 2.5; n~784 for 9% discordant, 3pt diff, 80% power | python3
aiq-sampled-judge-budget | n=3818 per group for 2%->3%; 4000x2000 tok = 8M tok/day | python3

## verification (t05 verify pass)
aiq-swe-bench | Verified = 500 tasks; FAIL_TO_PASS / PASS_TO_PASS rule | confirmed (SWE-bench paper; OpenAI Verified release 500 of 1,699 screened)
aiq-swe-bench | Verified saturating at frontier | web 2026: frontier scores ~80%+, OpenAI said it stopped reporting it; no figure on card
aiq-chatbot-arena | Bradley-Terry fit + bootstrap CIs; style control | confirmed: Arena moved from online Elo to BT in Dec 2023, bootstrap CIs, style control added 2024
aiq-benchmark-landscape | MMLU test split 14,042 | confirmed (14,042 test / 1,531 val / 285 dev); SE sqrt(.09/14042)=0.0025
aiq-benchmark-landscape | GPQA non-expert ~34% | confirmed: skilled non-experts with unrestricted web, 30+ min; now stated as design-time calibration
aiq-benchmark-landscape | MATH, GPQA, SWE-bench state | web search 2026: GPQA Diamond and MATH-500 near saturated; wording changed, no figures
aiq-benchmark-landscape | Open LLM Leaderboard | retired March 2025 (HF announcement); card now says so
aiq-llm-judge-basics | GPT-4 vs human >80% | confirmed: ~85% without ties (human-human ~81%); with ties ~66%; card now says "剔除平局时"; removed unverified "几美分 vs 几美元"
aiq-contamination | GPT-3 13-gram; BIG-bench canary GUID | confirmed (Brown 2020 data-contamination analysis; BIG-bench canary string)
aiq-contamination | ordering test | confirmed: Oren et al. (exchangeability / test-set ordering); completion test is a separate prompting method
aiq-calibration-ece | constant-confidence model | card now says ECE=0 only if the constant equals accuracy; else ECE = |acc - c|
aiq-calibration-ece | RLHF miscalibration cause | softened to "common explanation"
all numerics (pass@k, kappa, Elo, CI, n, exact sign test .0357, n=784, 3818, 753, 1521) re-derived with python3: all correct

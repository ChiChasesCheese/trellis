# x-know-3 claims (public cards, general knowledge; leaves X33b, X41a, X40a, X39a, X42a; X33a and X33c need no card)
card id | claim | basis
problems-backend-drills-token-batcher | reserve = prompt + max_new; 60+60=120>100; 40+40=80 | python3 recomputed; scheduler and 7 tests run and pass (scratchpad batcher.py, test_batcher.py, 2026-12-18)
problems-backend-drills-token-batcher | KV cache grows with output length until the request ends; preemption by recompute or swap | existing cards in vault (li-phases-kv-cache-preemption); general vLLM design
problems-backend-drills-token-batcher-tests | ageing rank: age 10 s, wait 35 s = 3 periods, rank 3-3=0 | test_batcher.py run and pass
problems-backend-drills-token-batcher-traps | chunked prefill: step_tokens=8, prompt 20 -> 7+7+6=20 over 3 steps, per-step used [8,8,7,2] | test_chunk.py run and pass
problems-backend-drills-token-batcher-traps | real GPU: per-step time depends on batch size and total context; finished request leaves a hole | agent_questions.md X33 follow-up point 7 (unit file X33b); general continuous-batching knowledge
msd-agents-humantask-overview | 10,000 / 30 = 333 judgments/s; /3 = 111 tasks/s; 333 x 86,400 = 28.8M rows/day x 200 B = 5.8 GB/day | python3 recomputed; ASSUMPTIONS (10,000 workers, 30 s, 3 judgments, 200 B). NOTE: the unit file says about 20 judgments/s; that is wrong (10,000/30 = 333)
msd-agents-humantask-overview | four records, lease 5 min, attempt as fencing token, unique assignment_id | design reasoning; lease and SKIP LOCKED pattern from vault card hi-c-sd-long-running-tasks-y04-db-lease-fencing; X41 page lists records and leases
msd-agents-humantask-schema-independence | taxonomy-change policy (merge maps, split needs redo, per-version aggregate); 100k in-flight, 25,000 x 3 = 75,000 answers, 10% = 7,500, /333 = 22.5 s | design reasoning (unit file open fact 9); python3 recomputed; 10% is an assumption
msd-agents-humantask-schema-independence | independence measures (no visibility, no prefill, random order, no same-team assignment, control-group check) | agent_questions.md X41 follow-up; mechanisms are own reasoning
msd-agents-humantask-routing-backlog | capacity 10,000/30 x 0.5 / 3 = 55.6 tasks/s; arrival 80 -> backlog +24.4/s = 88,000/h; 100,000/(55.6-40) = 6,400 s = 1.8 h; experts 200/120 x 0.5/3 x 3,600 = 1,000 tasks/h | python3 recomputed; all inputs are assumptions
msd-agents-humantask-routing-backlog | three judges at accuracy 0.8: unanimous 0.52 (98.5% right), 2-1 split 0.48 (80% right) | python3 recomputed; assumes independent binary judges
msd-agents-humantask-interview | spoken summary of the three cards above | same bases
msd-agents-fraud-overview | gold task: 20 gold, flag at <=14 correct: honest (0.9) flagged 1.1%, random guesser (0.5) escapes 2.1% | python3 recomputed (binomial)
msd-agents-fraud-overview | gold share 5% of 333/s = 16.7/s | python3 recomputed; assumption
msd-agents-fraud-overview | collusion: 5 options, accuracy 0.8, 200 shared tasks: both wrong 8, same wrong 2 vs copying about 40 | python3 recomputed; own reasoning (binary tasks cannot show it)
msd-agents-fraud-overview | signal table (gold, redundancy, time, text, account links) | agent_questions.md X40 (techinterview.org guide, low confidence; mechanisms standard); payments fraud device-link idea from vault card pay-risk-compliance-fraud-device-ml
msd-agents-fraud-grader-attack | worker = agent, grader = verifier, same loophole as reward hacking; attacks and defences (rotation, hidden checks, injection classifier, human audit) | agent_questions.md X40 point on grader attacks; vault cards ail-models-sft-vs-rl-reward-hacking, aie-judge-biases-exam, aie-injection-defence-layers; design reasoning
msd-agents-fraud-grader-attack | 50/week x 2% = 1 audited; x 20% = 10 | python3 recomputed
msd-agents-fraud-actions | Trust class: 8 to 8 pseudo-counts, 6 wrong -> 0.5; after 60 days at half life 30 d -> 0.70 (b = 3.5, 8/11.5) | scratchpad trust.py run 2026-12-18
msd-agents-fraud-actions | 200 cheaters of 10,000, recall 95%, false flag 1%: flagged 190 + 98 = 288, precision 66% | python3 recomputed; assumptions
msd-agents-fraud-actions | graduated actions, appeal, audit log, hysteresis | agent_questions.md X40 point on graduated actions and appeals; design reasoning
msd-agents-interviewscore-overview | interviewer input 12 x 2,000 + 400 x 66 = 50,400; output 1,200; $0.169; judges 3 x 6,800 = 20,400 in, 1,500 out, $0.084; total $0.253; x 5,000 = $1,265/day | python3 recomputed; ALL inputs assumed incl. price $3 / $15 per M tokens
msd-agents-interviewscore-overview | screen first: 0.012 + 0.3 x 0.253 = 0.088 per applicant | python3 recomputed; assumptions
msd-agents-interviewscore-agent-runtime | temperature 0 still non-deterministic through batch-size-dependent kernels; one public run 80 outputs in 1,000 | vault card li-numerics-nondeterminism-spoken-nondeterminism (not re-checked at source). LEAST SURE
msd-agents-interviewscore-agent-runtime | budgets 12 turns, 20 min, 3x expected cost = about $0.5 | own design choices (0.169 x 3 = 0.507)
msd-agents-interviewscore-calibration-fairness | per-domain gold set, expert-expert agreement as ceiling, within-one agreement; code run | scratchpad calib.py run 2026-12-18; ceiling idea from vault card msd-data-collection-labeling-quality-kappa
msd-agents-interviewscore-calibration-fairness | contract law 91% vs 94%, CUDA 52% vs 88% | invented illustration, labelled as fictional on the card
msd-agents-interviewscore-calibration-fairness | selection bias of outcome feedback | vault card msd-mlops-feedback-retraining-loop-bias; design reasoning
msd-agents-interviewscore-cheating-review | an AI search company's published interview guide: AI overlay tools, off-screen help, substitutes will be caught and can end a candidacy | hm_hr_questions.md line 436 (S15, https://www.perplexity.ai/hub/careers/interview-guide, quoted in the research; not re-fetched)
msd-agents-interviewscore-cheating-review | review load 5,000 x 15% = 750; x 10 min = 125 h = 15.6 person-days | python3 recomputed; assumptions
msd-agents-interviewscore-cheating-review | EU AI Act: recruitment high-risk, obligations from 2027-12-02 (was 2026-08-02) | vault card ail-safety-governance-eu-ai-act (not re-checked at source). LEAST SURE
msd-agents-interviewscore-cheating-review | re-asking a question later as a detector; follow-up depth; process signals | hm_hr_questions.md line 436 (S22 detector: re-asking); the rest own reasoning, marked weak signals
msd-agents-deployscope-discovery | pilot go/no-go: 80/100 acceptable -> Wilson 95% interval 71.1% to 86.7% | python3 recomputed (Wilson)
msd-agents-deployscope-discovery | five discovery question types, failure modes, week-one cut list, regulated-customer handling | agent_questions.md X42 (Aced guides: drive scoping, name failure modes, explicit trade-offs); content is synthesis
msd-agents-deployscope-scenarios | three scenarios (MCP long task, sampling API with batch and regulated customer, semantic search by intent) | agent_questions.md X42 prompts from the Anthropic and OpenAI forward-deployed guides (aced.io); failure modes and week-one plans are synthesis
Not written: X33a point 10 (provider comparison; research says provider internals not researched; weight 1) and X33c (judged not worth carding by the unit file)
DONE 16 cards

# industry part 2 claims (IN14 to IN26)

card id | claim | basis
ind-hd-calibration | min pass rate 2-3% or one success in 64/128 rollouts; mix 0%/5%/30%; ~70% discard; blind solve quote; 0% tasks become learnable | epoch.ai/gradient-updates/state-of-rl-envs (fetched 2026-12-18, section on difficulty calibration)
ind-hd-calibration | 1-(1-p)^G table: 2%: 14.9/72.6/92.5; 3%: 21.6/85.8/98.0; 5%: 33.7/96.2/99.9; 0.97^8=78% | python3 -c
ind-hd-calibration | GRPO advantage = reward minus group mean, zero when all equal | vault card aiq-grpo-how (A_i formula)
ind-hd-calibration | APEX adversarial vs GPT-5, Opus 4.5, Gemini 3 Pro; Verified 196 under 15 min, 45 over an hour | industry.md section 3 row "Task difficulty calibration"
ind-hd-calibration | Mechanize ~$2,400 compute per task | epoch.ai state-of-rl-envs (pricing paragraph)
ind-hd-matching | 2023 AI interviewer 20-min video; 2023-01 manual start | company.md section 2 (Contrary)
ind-hd-matching | help page: ~20 min, role-specific, transcribe+evaluate, only screening method, 3 retakes, LLM not allowed | loop.md 3.5 (talent.docs.mercor.com/how-to/prepare-for-ai-interview, read 2026-12-18)
ind-hd-matching | micro1 Zara (TechCrunch 2025-12-04); Foody same network for labs and enterprises (securities.io 2026-11); Handshake 89% (dealroom 2026-07-24) | industry.md 4.1
ind-hd-matching | validation/false-reject not public; pipeline diagram and "why hard" are reasoning | industry.md 4.1 item 6 (checker)
ind-hd-matching-scale | 30k managed Oct 2025, 5M joined, 100k freelancers 60 Minutes 2026-10-04, payouts 1.5M/2M/5M, Sacra 30k weekly active low | company.md headcount section
ind-hd-matching-scale | 1.5M/30k = $50; 2M/30k = $66.7; 5M/30k = 167x | python3 -c
ind-hd-matching-scale | help page retention/no-sale/no-training lines | loop.md 3.5
ind-hd-matching-scale | two leaked videos of AI-contractor conversations (TechCrunch 2026-03-31); Hausfeld ~3 TB video and ID data (plaintiff claim) | company.md section 2 and 4 item 2
ind-hd-fraud | 100 Facebook groups; Meta removed ~40; WhatsApp/Telegram; shadow proxy; account rent fees; scams; hijack via fake promotion emails; Scale spokesperson quote; countries banned, copy-paste blocking; Kenya decline since late 2024; 490 = 48+70+11+21 | business insider via aol.com/articles/inside-shadow-market-ai-training-115208511.html (fetched and read in full 2026-12-18)
ind-hd-fraud | 48+70+11+21=150, 150/490=30.6%, 340 unexplained | python3 -c; the article lists only the four categories
ind-hd-fraud | CEO "things that happen"; no former-employer documents | company.md section 1 (TechCrunch 2025-10-29)
ind-hd-fraud | Outlier terms delay/withhold payment | industry.md 4.6 (Rest of World via search, medium)
ind-hd-fraud | signal-to-fraud mapping (IP, device, behaviour) and sampling advice are reasoning | none
ind-hd-qc-pipelines | Verified 93/1,699/3 labels/worst kept/0-3/drop 2-3/38.3%/61.1% | industry.md 4.3; claims industry-1 ind-hd-bench-verified (openai.com/index/introducing-swe-bench-verified)
ind-hd-qc-pipelines | GDPval >14 years, 44 occupations, 1,320 tasks, ~5 review rounds, blind pairwise | industry.md 4.3 (OpenAI gdpval, WebFetch in industry-1)
ind-hd-qc-pipelines | APEX 256 experts mean 12.9 y; 96 redone (20% of 480); ~10% minor problems; judge 60 tasks/249 criteria 98.5/1.9/1.3 | industry.md 4.3 (arXiv 2601.14242v3)
ind-hd-qc-pipelines | Pro audit 731, 200 (27.4%), 249 (34.1%), 74% agree, ~30% | industry.md 4.3; python3 -c 200/731, 249/731
ind-hd-qc-pipelines | SE = sqrt(.1*.9/96)=3.06 pts; 95% CI +-6.0 pts; 4%-16% | python3 -c (sample size reading: ~10% of the 96 redone)
ind-hd-qc-bottleneck | Epoch quotes (number-one bottleneck; finding experts not hard; LLM use; revenue limit); 18 interviewees (9 calls + 9 text) | epoch.ai state-of-rl-envs (fetched 2026-12-18)
ind-hd-qc-bottleneck | hidden quizzes, manual review, ML monitoring (Surge); qualification exams (Contrary) | industry.md 4.3 table row "Crowd platforms"
ind-hd-qc-bottleneck | Scale 2025: 12 terminated, $50 to $20/h, ~40 h unpaid | industry.md 4.3 (BI via AOL; not re-read by me, medium)
ind-hd-task-routes | SWE-rebench 21,336; 450k PRs, 30k repos; 4.7% | industry.md 4.4 (SemiAnalysis); arXiv 2505.20411 abstract "over 21,000" (fetched 2026-12-18)
ind-hd-task-routes | SWE-smith 50k, 128 repos, 40.2% Pass@1 | arXiv 2504.21798 abstract (fetched 2026-12-18)
ind-hd-task-routes | SWE-smith 125 images, 295 GB vs 6 TB (SWE-Gym), SWE-bench 2,294 images ~1.2 TB; four bug methods | industry.md 4.4 (SWE-smith paper body per research); 6000/295 = 20.3
ind-hd-task-routes | OpenSWE 45,320 envs, 12.8k repos, 64 nodes, $891K + $576K = $1.47M, ~13,000 trajectories, ~9,000 envs | arXiv 2603.13023 abstract (fetched 2026-12-18)
ind-hd-task-routes | $19.7/env, $163/survivor, 80.1% discarded, 163/200=0.82, 20/200..20/2000 | python3 -c. NOTE: research says "1-2 orders cheaper"; true for per-built-env ($20 vs $200-2000) but per-survivor only 1.2x to 12x; card states both
ind-hd-task-routes | APEX worlds 33, 166 files, 9 apps, 63 tools, 480 tasks (v3) | industry.md 4.4; industry.md 6 conflicts (240/31 older)
ind-hd-task-routes | Terminal-Bench 2.0: 93 contributors, 229 tasks, 89 selected, three reviewers, <65% | industry.md 4.4 (arXiv 2601.11868)
ind-hd-harness | Kimi 10,000+, DeepSeek V3.2 24,667 tasks, harder tasks slower, telemetry fed to training | industry.md 4.5 (SemiAnalysis, medium)
ind-hd-harness | Archipelago: Apache-2.0, created 2026-01-20, MCP gateway, ReAct, 250 steps, 70% summarise keep last 10, K8s/Modal, LiteLLM, Baseten, 5.3M vs 0.67M | industry.md 4.5 (arXiv 2601.14242v3, high); role_team.md S4
ind-hd-harness | 3,840 runs x 5.3M = 20.35B; x 0.67M = 2.57B (480 tasks x 8 runs per model; assumes the token figure is per run) | python3 -c; reading is mine, marked 推算
ind-hd-harness | p90 trajectories waited 82% for a compute container | agent_questions.md mc-sched row (Mercor engineering blog 2026-09-30, read via browser per research)
ind-hd-harness | Vercel/Modal isolation choices | vault card aie-sandbox-iso-compare (per unit file)
ind-hd-payouts | Outlier weekly PayPal/Airtm/ACH (low); delay/suspend terms (Rest of World); "exceedingly rare" (Fast Company); Remotasks left Kenya, Nigeria, Pakistan 2024-03 | industry.md 4.6
ind-hd-payouts | state machine, rails per country, tax forms | reasoning, labelled
ind-hd-security-feature | LiteLLM ~40 minutes, 4 TB claim, Meta paused, OpenAI did not; July 2026 findings | industry.md 4.7; company.md section 4 item 2
ind-hd-security-feature | 40/1440=2.78%; 1-(1-.0278)^100=94.0% | python3 -c
ind-hd-security-feature | uv exclude-newer, pnpm minimumReleaseAge exist | general knowledge of tool settings; not fetched, check before quoting
ind-hd-insourcing | SemiAnalysis in-housing, OpenAI team, Anthropic dozen vendors commoditize, Li (TechCrunch 2025-09), Wu "short", Sacra low; buying behaviour | industry.md 5 item 1 and 2.1
ind-hd-insourcing | 30-40% vendor share; breakeven reasoning | industry.md 1.3; reasoning
ind-hd-synthetic | Safety Report via WEF (search, medium); Snorkel hybrid TechCrunch 2026-09-22; xAI 500 of 1,500 on 2025-09-12 and 10x specialists (BI via TechCrunch 2025-09-13); 500/1500 = 1/3 | industry.md 5 item 2
ind-hd-concentration | H1 2026 $614M, 91% (The Information via aiweekly); 614x0.91=558.7M | company.md revenue table; python3 -c
ind-hd-concentration | Meta 49% Scale 2025-06, $14B vs $14.3B conflict; OpenAI and Google reportedly stopped | industry.md 5 item 3, 6; company.md section 2
ind-hd-concentration | Meta pause April 2026; Google pause Forbes 2026-12-11; Anthropic ~2 weeks before 2026-12-16 (anonymous; Anthropic denies reach); Foody 2026-12-17 small subset | company.md section 4 items 2, 2b, 3
ind-hd-concentration | work reportedly moved to Handshake, Surge, Prolific | industry.md 5 item 3 (one Sacra note, low)
ind-hd-labor-law | McKinney v. Scale $12.5M, final hearing 2026-10-30, unconfirmed; BI California; Surge May 2025; Bloomberg Law 2026-09-29 suits; five CA + one TX (search summary) | industry.md 5 item 4
ind-hd-labor-law | ABC test elements | general legal knowledge (California AB5); not from research files
ind-hd-labor-law | r=10% example: 6-7 added; 30-40 -> 23-34; 6/40=15%, 7/30=23% | python3 -c; r is an illustration, not a figure
ind-hd-misuse | 10-20x RL vs benchmark requests; Verified 93/1,699/3/500; gross 60-70/30-40; 2.5-3.3x; "high reward must mean solved" | industry.md section 3 phrases; claims industry-1 (money, bench-verified)
DONE 15 cards

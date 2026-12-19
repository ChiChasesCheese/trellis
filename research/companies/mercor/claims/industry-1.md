# industry part 1 claims (IN01-IN13; public industries branch human-data)
card id | claim | basis
ind-hd-ladder | eight layers, dates, producers, graders | catalog/raw/industry.md 1.1 table
ind-hd-ladder | Llama 2 comparison cost about $3.5 (floor, other era) | vault card aie-preference-finetuning-rl-fit; unit IN03 coverage
ind-hd-ladder | Slack-class clone about $300k | industry.md 1.3 (Epoch, SemiAnalysis)
ind-hd-ladder-env | InstructGPT order SFT, rankings, RL; 1.3B preferred to 175B GPT-3 | arXiv 2203.02155 abstract via industry.md 1.1
ind-hd-ladder-env | 10-20x RL vs benchmark requests; trailing labs lean on SFT | industry.md 1.1 (Epoch interview-based, medium)
ind-hd-ladder-env | InstructGPT post-training about 2% | vault card aie-pretrain-post-train-pipeline
ind-hd-demand | Foody quote, $200/h, $1.5M/day Oct 2025 | industry.md 1.2 (TechCrunch 2025-10-29)
ind-hd-demand | o1 and Opus 4 named; socks example | industry.md 1.2 (TechCrunch 2025-09-21)
ind-hd-demand | step 5 and Staff bullets are inference, marked | industry.md 1.2 item 4; unit IN02 points 5-6
ind-hd-pricing-models | 60-70% / 30-40% split; per task, per environment, exclusivity 4-5x, Surge, Snorkel; $2,400 compute per task | industry.md 1.3
ind-hd-pricing-bands | bands by vendor with identity (listed/claim/estimate) | industry.md 1.3 row 2; company.md line 21 ($95 vs $85 avg)
ind-hd-pricing-bands | 95/0.65=146.2, 95/0.70=135.7, 95/0.60=158.3, 146-95=51 | python3 -c
ind-hd-pricing-bands | first client $500/week, Mercor kept about 30%; about 35% Feb 2024 secondary | company.md section 1 / unit IN03 point 7
ind-hd-money | gross vs net, 2.0x0.30=0.6, 2.0x0.40=0.8; Snorkel COGS; profit claims | industry.md 0, 1.3; company.md line 40; python3 -c
ind-hd-money | 1/0.4=2.5, 1/0.3=3.3 overstatement factor | python3 -c
ind-hd-money-read | H1 2026 $614M, 91%, up 70% on 2025 -> 361M | industry.md 1.4 row (The Information via aiweekly); python3 -c
ind-hd-money-read | run rate 0.76B end 2025 to 2B June; (0.76+2)/2=1.38 B/yr, 0.69B per half | company.md line 37
ind-hd-money-read | counts table and payouts | company.md line 56
ind-hd-money-read | 20/0.8=25, 20/0.6=33.3, 20/3=6.7; $67 per day mixes dates | industry.md 4.1; python3 -c
ind-hd-numbers-market | micro1, Anthropic >$1B, Wing VC; do-not-quote list | industry.md 1.4, unit IN05 point 4
ind-hd-numbers-vendors | vendor table | industry.md 1.4 and 2 / 6 conflicts
ind-hd-numbers-conflicts | three conflicts; Series C $10B 2025-10-27, Series D $20B 2026-11-10; C about 22x | industry.md 6; company.md lines 47-48, 108
ind-hd-env | environment, task, boring video game, 10-20x, validity quote | industry.md 3 rows
ind-hd-grader | verifier/grader/rubric/oracle; APEX 4.06; RaR +31% HealthBench | industry.md 3; arXiv 2601.14242v3 (WebFetch 2026-12-18)
ind-hd-grader | judge 60 tasks / 249 criteria, 98.5/1.9/1.3; judge inputs | arXiv html v3 WebFetch 2026-12-18
ind-hd-grader | 1.9% x 100,000 = 1,900 is illustrative | python3 -c
ind-hd-rollout | 30,720 = 8x8x480; Pass@1 24.0, Pass@8 36.7, Pass^8 13.4; 36.7/13.4=2.74 | arXiv html v3 WebFetch; python3 -c
ind-hd-hacking | Weng definition, three coding cases, tampering, defences | industry.md 3 row Reward hacking
ind-hd-hacking | hack rate near 0 until step ~65, ~0.9 by step 100, misalignment score <0.1 to ~0.45 | anthropic.com/research/emergent-misalignment-reward-hacking WebFetch 2026-12-18 (chart readings)
ind-hd-hacking | tripwire definition and monitoring-in-training are my reasoning | reasoning
ind-hd-bench-verified | 93 devs, 1,699 samples, 3 labels, 68.3%, 38.3%, 61.1%, 500; 1699x0.317=538.6 | openai.com/index/introducing-swe-bench-verified WebFetch 2026-12-18; python3 -c
ind-hd-bench-verified | 38.3+61.1-68.3=31.1 overlap reading is mine | python3 -c
ind-hd-bench-verified | 60-benchmark saturation study | arXiv 2602.16763 abstract via industry.md 3
ind-hd-bench-trust | Verified audit 2026-02-23 numbers | vault card aie-taskvalid-narrow-wide, aie-bi-verified-retired (claims x-fleet-tasks-2)
ind-hd-bench-trust | Pro audit 2026-07-08; 731+858+276=1865; 200/731, 249/731 | industry.md 3, 4.3; vault card aie-taskvalid-pro-audit; python3 -c
ind-hd-bench-trust | trust conditions are reasoning | industry.md 5 / unit IN12 point 8
ind-hd-agreement | golden two uses; GDPval 220 of 1,320, 44 occupations, 5 per occupation | industry.md 3; openai.com/index/gdpval WebFetch 2026-12-18
ind-hd-agreement | kappa formula | vault card msd-data-collection-labeling-quality-kappa
DONE 17 cards

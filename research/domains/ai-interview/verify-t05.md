# verify t05
card id | problem | fix
aiq-benchmark-landscape | MATH/GPQA/SWE-bench shown as still discriminating (stale by 2026); Open LLM Leaderboard presented as live; GPQA "experts verified" loose | rewritten statuses, retirement noted, design-time 34% framing
aiq-swe-bench | no note on saturation | added
aiq-llm-judge-basics | ">80%" lacked tie caveat; unverified cost figures | added no-tie caveat, removed cost figures
aiq-calibration-ece | constant-confidence claim incomplete; RLHF cause stated as fact | ECE=0 only if constant = accuracy, with counterexample; cause softened; spacing typo
aiq-chatbot-arena | "几十分只差几个百分点" unquantified | added 50 -> 57%, 30 -> 54%
aiq-golden-set-build | 800 题 stated without its condition | added 9% discordant condition

Claims weakened/removed: judge cost "几美分 vs 几美元" removed; RLHF-calibration mechanism softened; GPQA/MATH/SWE-bench "still discriminating" removed.
Confirmed unchanged: all arithmetic; Verified 500; BT/bootstrap/style control; MMLU 14,042; 13-gram; canary; ordering test = Oren et al.

# Second read of t10 cards (41), 2026-11-29

Checked against `getting-hired.md` and `on-the-job.md`. All 41 ids unique and match file names, no `car-rl-` id elsewhere in the vault, every `node:` exists in `skeleton/career.yaml`. 15 cards changed, 26 left as they were. `plain_style.py`, `phone_diagrams.py`, `check_mermaid.py` and `trellis --domain career validate` pass (0 errors).

| card id | defect | fix |
|---|---|---|
| car-rl-ca-noncompete-limits | 边界 reversed the source: it said 「多半无效」 is the commentators' consensus; the file says commentators agree it is uncertain | rewritten: two lower courts' position, commentary says undecided |
| car-rl-amazon-dprk-screening | flowchart implied a fixed order of checks the source does not give | added a line saying the order is illustrative |
| car-rl-dprk-it-workers | CrowdStrike detail described specific evasion techniques (forged report, capture card disguised as camera) | reduced to generic red flags, 「具体手法不展开」 |
| car-rl-equifax-work-number | claimed no report of other big companies doing the same (source never says this); 「别的说法」 for the blog invented; flowchart made a pipeline flag -> manager talk -> firing the source does not state | 「没找到」 wording; blog sentence trimmed; flowchart now signals -> Equifax review -> 25/24 |
| car-rl-forged-offer | 结论 stated 「常见结果是 offer 被撤」 as fact (finding 1 calls it 「最可能」, no case); consequence flowchart unlabelled | 结论 marked 推测; flowchart introduced as inferred chain |
| car-rl-laptop-farm-sentence | 结论 said simply receiving laptops is the felony that drew 102 months; she was convicted of wire-fraud conspiracy, aggravated identity theft, laundering and also forged paychecks | 结论 now states the counts and that the sentence is not for receiving alone |
| car-rl-meta-gag-arbitration | 「拦得住」 without saying her suit challenging the order is pending | added the pending challenge to 结论 |
| car-rl-meta-meal-credits | 结论 「会」 answered 「小事会被开除吗」, widening: the source says repeated misuse, occasional misuse is grey | 结论 limited to repeated misuse |
| car-rl-overemployment-prevalence | 「民调数字大小主要取决于怎么问」 widened a Monster-only explanation to all polls; 「没有大厂公布过」 is not in the source | scoped to Monster, LendingTree includes part-time; 「我没有找到」 |
| car-rl-parekh-moonlighting | flowchart chained loopholes as cause -> effect; the file lists them as parallel gaps | all gaps now point to one node |
| car-rl-proxy-interview-deepfake | boundary invented 「不区分替考与其他欺诈」; Gartner's 6% is exactly impersonation / proxy | boundary corrected |
| car-rl-real-leverage-timeline | 「没有负面案例」 contradicts the anonymoushn counterexample on the same card | now points to that single counterexample (D) |
| car-rl-resume-lie-cases | O'Leary 「怎么暴露：媒体」 not in the file; Weeks v. Coury generalised to 「雇主通常赢」 from one case | 「来源没写」; one case, no generalisation |
| car-rl-roy-lee-cluely | 结论 invented a cause (funded because he sold a tool); Q said he 「通过」 the Amazon interview, the file says he used it in Amazon interviews and the offer outcome conflicts | cause removed; Q reworded |
| car-rl-verbal-offer-inflation | Q described passing a verbal figure off as a written offer (that is the forgery finding, not 灰色 口头夸大); 「筹码作废」 stated as fact; 正路 steps 1-2 not in the file | Q matches the 灰色 finding; consequence marked 推测; 正路 replaced by the file's own 「说真话」 line and a pointer |

Checked and left unchanged (numbers, dates, court outcomes, labels and grades match): ai-cheating-prevalence, ai-lab-poaching-suits, apple-matching-gifts (charged, no judgment, stated), apple-oppo-suit (alleged), background-check-errors, background-check-what-is-verified, ca-moonlighting-law, company-ai-rules, conn-referral-share, ding-google-trade-secrets (convicted Jan; espionage counts vacated Aug; sentence), google-offer-proof, immigration-misrepresentation, in-person-return, levandowski-waymo, meta-leak-firings, mouse-jiggler, nepot-apprentice-suit (alleged, outcome unknown), nepot-relatives-policy, paid-referrals, platform-detection, promotion-inflation, referral-bonus-fraud, resume-hidden-prompts, rto-badge-data, salary-history-ban, salary-history-lie.

Noted, not changed: the t10 leaf `referrals-nepotism` uses steps 1, 2, 10, 11, 12 (order still valid). The RippleHire fraud signals and the 「内推薅羊毛」 finding in `on-the-job.md` are only partly carried (by `paid-referrals` and `referral-bonus-fraud`).

## Wave 2

Second reader of the 36 wave-2 禁区 cards (17 `car-rl-play-*`, 9 `car-rl-mech-*`, 10 extended) against `wave2-playbooks.md`, `wave2-mechanisms.md` and, for first-round facts, `getting-hired.md` / `on-the-job.md`. 17 cards changed, 19 passed unchanged. plain_style, phone_diagrams, check_mermaid ok on the changed cards.

Changed:
- `car-rl-play-decline-salary-history`: removed the CA §1197.5 claim (marked "from the task brief", not in the source); the CA §432.3 voluntary-disclosure point is now attributed to the researcher's memory, with the HR Dive conflict kept.
- `car-rl-play-share-current-pay`: same §1197.5 removal; same attribution fix for the "voluntary and unprompted" reading.
- `car-rl-play-offer-verification`: the confidentiality step asked the recruiter of the company that is checking the offer; the source's own wording says A's recruiter, but the confidentiality bound is the issuing company's. Now the issuing recruiter, with the source's wording and 「推测」 stated. The "keep it confidential" line is now conditional on being true.
- `car-rl-play-extension-request`: the process finishing on [date] must be real (stated in the step); "被拉黑" now tied to its only source (anonymoushn, D) instead of a vague "individuals".
- `car-rl-play-verbal-only`: the boundary claim that verbal numbers may differ from the written offer was not in the source; now marked 推测.
- `car-rl-play-align-timelines`: "start the slowest two first" became the source's "Google/Meta team match first" (the scenario has Amazon, whose slow stage is days).
- `car-rl-play-ai-rules-by-stage`: grade C to B/C (Anthropic page read in full, B).
- `car-rl-mech-ats-fraud-signals`: "none of the three has a public statement" became "not found" (source wording).
- `car-rl-mech-deepfake-verification`: added check date, not-legal-advice, and that Foley was read only as an article.
- `car-rl-mech-latency-gaze`: "thinking aloud works for human and flag" is an inference; marked 推测, no public data.
- `car-rl-mech-overemployment-telemetry`: named Doshi where he first appears.
- `car-rl-mech-fcra-process`: the SC Data Center ruling was read only via SHRM; stated.
- `car-rl-platform-detection`: "platforms cannot see the desktop" was stated as fact although HackerRank has a desktop app mode with 「系统级锁定」; now excepted, and the browser-mode claim marked 推测.
- `car-rl-resume-hidden-prompts`: "常被直接淘汰" now attributed to Built In, no statistics.
- `car-rl-equifax-work-number`: conclusion "查得出来" widened one company's self-audit; now "有些情况下查得出来". Unclear 2025-blog sentence rewritten.
- `car-rl-proxy-interview-deepfake`: removed the Unit 42 aside naming the face source and the hardest build step (more than feasibility needs).
- `car-rl-background-check-what-is-verified`: added check date and not-legal-advice for the FCRA mention.

Checked and left as is (numbers, dates, cases match the source): the other 10 playbook cards, `mech-background-check-timing`, `mech-dprk-device-telemetry`, `mech-fbi-psa-indicators`, `mech-work-number-data`, `roy-lee-cluely`, `ai-cheating-prevalence`, `company-ai-rules`, `dprk-it-workers`, `amazon-dprk-screening`. Open point: `car-rl-mech-deepfake-verification` carries 红线 though the source marks that finding "—" (mechanism); kept because the act it defends against is the red line.

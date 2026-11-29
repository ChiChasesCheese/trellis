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

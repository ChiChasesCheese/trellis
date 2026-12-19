# industry part 4 review (IN40-IN52), verifier

One web search (no report of any pause lifted; consistent with the cards). Claims re-checked against catalog/raw/company.md, industry.md, agent_questions.md, role_team.md. Arithmetic recomputed (4.1/s, 0.132 x 0.315 = 0.042, 614 x 0.91 = 558.7, 20/0.25 = 80, 1,156 x 7.18 = 8,300).

## Coverage
| point | card |
|---|---|
| IN40 1 (+point 4 line) | ind-hd-prime-intellect |
| IN40 2 | ind-hd-mechanize |
| IN40 3 | ind-hd-deeptune |
| IN41 1,2,5,6 | ind-hd-mercor-business |
| IN41 3,4 | ind-hd-mercor-customers |
| IN42 1-5 | ind-hd-mercor-money |
| IN43 1-6 | ind-hd-mercor-funding |
| IN44 1-6 | ind-hd-mercor-history |
| IN45 1-6 | ind-hd-mercor-leaders |
| IN46 1,2,6 | ind-hd-mercor-studio |
| IN46 3,4,5,7 | ind-hd-mercor-apex |
| IN47 1 / 2 / 3 / 4 | ind-hd-mercor-eng-scheduler / -contracts / -sre / -marathon |
| IN48 | ind-hd-mercor-security-2026 |
| IN49 1-8 | ind-hd-mercor-dec-timeline; 9 and unconfirmed claims: ind-hd-mercor-dec-unknown |
| IN50 1-5 | ind-hd-mercor-litigation |
| IN51 1-6 | ind-hd-mercor-workforce |
| IN52 1-5 | ind-hd-compare |

## Findings
ind-hd-prime-intellect | unverified | headline said supply is community-contributed experts-free; "没有人替你保证验证过" asserted a fact about its QC; 60-70% payout stated as a market fact | headline marked as inference from the open stance; QC line now says the practice was not read; 60-70% tied to Mercor
ind-hd-mechanize | unverified | deal closure is inferred from LinkedIn profiles in the research, card omitted it; "absorbed by big client" unmarked | added the LinkedIn basis, marked the exit line 推理
ind-hd-mercor-eng-contracts | unverified | "十几个依赖" not in any source | now "多个下游依赖和供应商调用"
ind-hd-mercor-eng-sre | weak | weekly spend vs monthly alerts labelled differently, then multiplied; an interviewer would catch it | added bullet: 1,156 x 7.18 ~ 8,300 matches, so same unit; quote the two drops separately
ind-hd-mercor-eng-marathon | weak | "难的维度" listed auth 79%, which is not hard | relabelled as per-axis numbers, lower = harder, appendix unchecked
ind-hd-mercor-security-2026 | wrong | "各州的通知信": only one Massachusetts AG copy | fixed
ind-hd-mercor-security-2026 | unverified | Staff bullet claimed the gateway library held all keys for all labs; "决定了诉讼规模" | rewritten as mechanism plus attacker claim; softened
ind-hd-mercor-litigation | weak | Ananthula row "另案，见上一行" (pointer; also it is one of the seven) | row now says one of the seven, consolidated
ind-hd-compare | unverified | Surge/Scale "没有披露口径": research silent, not "not disclosed"; 2.5-3.3x stated generally | "研究里没有查到口径"; ratio tied to 60-70% payout vendors
ind-hd-mercor-business | weak | Futurum line "不可信" stronger than research | "不能当事实...没有验证"
ind-hd-mercor-leaders | weak | Staff bullet unclear | rewritten
Checked, no change: money, funding, history, customers, apex (1-3 point noise is S7, judge <1 point S3: attributed in research), studio, dec-timeline, dec-unknown, workforce, scheduler (all numbers match X5), deeptune.
Note: research says the Contracts post was read via a real browser in one place and from a text mirror in another (verifier note); the card's "转载文本" wording is the safer one and stays.
Gate: plain_style pass, check_mermaid 17/17 render, card_len --over 800 empty, trellis validate industries 0 errors. phone_diagrams and term_order not separately re-run beyond the validate pass.

DONE

# industry part 3 review (IN27-IN39), verifier

No web fetches; every claim re-checked against catalog/raw/industry.md and company.md.

## Coverage
| point | card |
|---|---|
| IN27 1-3 | ind-hd-volatility |
| IN28 1 | ind-hd-bench-trust (existing); 2 | ind-hd-bench-trust Staff bullet (added line present) |
| IN29 1-3 | ind-hd-governance |
| IN30 1-3 | ind-hd-geopolitics (point 2 Surge winding down added by me) |
| IN31 1-5 | ind-hd-direction |
| IN32 1-6 | ind-hd-surge |
| IN33 1-7 | ind-hd-scale |
| IN34 1-4 | ind-hd-turing |
| IN35 1-6 | ind-hd-handshake |
| IN36 1-4 | ind-hd-micro1 |
| IN37 | ind-hd-invisible |
| IN38 1-4 | ind-hd-snorkel |
| IN39 | ind-hd-legacy-small |

## Findings
ind-hd-snorkel | wrong | said Snorkel's published revenue is "after experts are removed" and that the true size is larger than 3.75亿; the research says only "expert pay sits in COGS, not comparable", with no direction; COGS is a cost line, not a revenue deduction; "software gross margin" line had no source | rewrote one-liner, diagram label and Staff bullets: known = Snorkel says not comparable, size of the gap not public; the sell-outcomes vs sell-hours point marked 推理, with the question to ask before comparing
ind-hd-geopolitics | missing | IN30 point 2 "Surge also winding down" (low-medium) absent; Mercor "ending China sales" only as "收缩" | added both, with the source strength
ind-hd-geopolitics | wrong | said the reason the 2% and under-1% figures differ is "not public"; research says different periods or definitions | now says period differs (Q2 vs 2026-12) and definition may differ, still no reconciliation
ind-hd-direction | unverified | "3 到 6 家实验室扩到几千家企业": 3-6 buyers is in research, "几千家" is not | rewrote without the number; added a follow-up on which direction earns first (推理)
ind-hd-scale | weak | diagram edge implied the Meta deal caused a pivot to government | node reworded to "政府和企业业务仍在"; added follow-up on whether Mercor's opening lasts (推理)
ind-hd-surge | unverified | writer flagged $150M as missing from research | found: industry.md section 1 pricing row "Per project fee" (Contrary, medium), so the claim stands; claims log corrected
ind-hd-surge | unverified | "工人按项目从大池子分配，不是逐个撮合" had no source | replaced with what the research says (quality-first, no outside money; assignment details not public)
ind-hd-handshake | unverified | "公司自称" for 15 months from zero | research gives it as a reported phrase (July 2026), not a company statement; reworded
ind-hd-governance | ok | Fortune quote taken from research (TNW RAN, Fortune URL snippet); wording and "three months" match; 2/20 = 10x and 21 months recomputed | kept
ind-hd-scale | ok | 14/0.49 = 28.6, 0.14*1400 = 196, 7.3/29 = 25%, 9/29 = 31%, 15/29 = 52%, labelled estimates; Meta $14B vs $14.3B noted | kept
ind-hd-volatility, ind-hd-direction, ind-hd-micro1, ind-hd-turing, ind-hd-invisible, ind-hd-legacy-small | ok | numbers and labels match research; arithmetic recomputed (16/21, 50 to 20, 46, 7.3x, 14.9x, 5x) | kept
ind-hd-bench-trust | ok | added Staff bullet matches IN28 point 2 | kept

Gate: validate 0 errors (warnings are other nodes, incl. benchmark-credibility by design); plain_style, phone_diagrams, check_mermaid (8/8), card_len --over 800 all pass; term_order has no terms.yaml for industries.

DONE

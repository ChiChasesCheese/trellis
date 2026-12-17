# verify t03 (card id | problem | fix)
aiq-cot | MMLU figures 0.547/0.627/0.692 not confirmable (search could not find them) | removed numbers; qualitative statement only
aiq-least-to-most | worked example garbled (final question ambiguous, 3 not tied to 9) | rewrote example, answer 9, steps shown with arithmetic
aiq-prompt-testing | A/B n ~1,000 per arm; recomputed 903 (pooled-variance 905) | "约 900"; stated 80% -> 85%
aiq-flaky-prompt | 59 runs described as "detecting 5% rate" (wrong framing) | reframed as 95% confidence failure rate < 5%
aiq-self-consistency | majority wording | made explicit "at least 3 of 5"; 0.683 / 0.837 rechecked
aiq-example-selection | unsupported ranking "质量>多样性>相关性"; order swing "near random to very high" | removed ranking; order effect stated as near-SOTA vs random guess (Lu et al. abstract confirmed)
aiq-dspy | redundant MIPROv2 sentence; "几百到几千次" unsupported | merged; "几百次以上"
aiq-injection-architecture | dual-model description loose | clarified privileged model never reads untrusted text; named lethal trifecta
aiq-role-prompting | "接近随机" overstated; emotion replication | softened to "不显著" / "结论不一"
aiq-auto-cot | "含重复步骤" filter not from method | replaced with step-count/length
Weakened/removed claims: MMLU numbers; order-swing figures (chapter's ~50% to >90%); persona effect strength; MIPROv2 call counts.
Checked unchanged: softmax table, 0.95^5, ToT 48 calls, 15x decode, 750 tok, 128K-100K=28K, ideal gas x4.
Unresolved: persona and emotion-prompting claims rest on memory (no search done); structured-output vendor subset remains general.

# claims t03 (card id | claim | basis)
aiq-temperature | softmax at T=0.5/1/2 for logits [2,1,0] = .867/.117/.016, .665/.245/.090, .506/.307/.186 | python3 recomputed
aiq-temperature | T=0 not bit-reproducible (batch-dependent float summation order) | well-known serving behaviour; no number
aiq-self-consistency | N=5 majority, p=0.6 -> 0.683, p=0.7 -> 0.837 (independent, scattered wrong answers) | python3 comb sum
aiq-tree-of-thought | b=3,k=2,d=4 -> 4*(6+6)=48 calls | arithmetic
aiq-prompt-chaining | 0.95^5 = 0.774 | python3
aiq-flaky-prompt | ln0.05/ln0.95 = 58.4 runs for 95% confidence on 5% failure rate | python3 (rule of three style)
aiq-prompt-testing | A/B n per arm ~1,003 for 80% vs 85%, alpha .05 power .8 | n=2p(1-p)(1.96+.84)^2/d^2, python3
aiq-cot | MMLU zero-shot 0.627, zero-shot CoT 0.547, few-shot CoT 0.692 | figures from the chapter source; not re-verified in the paper
aiq-cot | decode time ~15x when 20 -> 300 output tokens | ratio 300/20
aiq-example-selection | order swing near-random to >90% on some tasks (Lu et al. 2021) | chapter source; paper reports near-SOTA vs chance
aiq-zero-vs-few | 5 x 150 tok = 750 tok/request; 1M requests = 750M tokens | arithmetic
aiq-role-prompting | persona effect on accuracy ~random; emotion prompting unstable on strong models | chapter source summary of replications
aiq-injection-architecture | three-capability framing (private data, untrusted content, outbound channel); dual-model pattern | widely published security design pattern; no number
aiq-dspy | MIPROv2 jointly tunes instructions and few-shot examples | DSPy docs, from memory
aiq-structured-output | schema support is a vendor-specific subset | general; no specific vendor limits named

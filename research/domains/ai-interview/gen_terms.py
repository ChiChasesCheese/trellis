"""Draft terms.yaml for ai-interview: each term -> earliest leaf (skeleton order) that defines it in a card
(term followed by （/(/：/:) or whose leaf title names it."""
import re, sys, yaml
from pathlib import Path
from collections import defaultdict
ROOT = Path(__file__).resolve().parents[3]
TERMS = """token tokenizer embedding transformer attention self-attention multi-head attention softmax logits
temperature top-p top-k sampling greedy decoding beam search perplexity cross-entropy loss gradient
gradient descent backpropagation learning rate optimizer Adam AdamW weight decay dropout overfitting
regularization batch size epoch warmup LayerNorm RMSNorm BatchNorm residual connection FFN SwiGLU
positional encoding RoPE ALiBi encoder decoder decoder-only encoder-decoder MLM causal mask
KV cache prefill decode TTFT TPOT throughput latency batching continuous batching PagedAttention
GQA MQA MLA FlashAttention roofline arithmetic intensity HBM SRAM quantization INT8 INT4 FP8 BF16 FP16
GPTQ AWQ speculative decoding draft model MoE expert router load balancing all-reduce all-to-all
tensor parallelism pipeline parallelism data parallelism ZeRO FSDP DDP activation checkpointing
mixed precision MFU scaling law Chinchilla 6ND pretraining fine-tuning SFT instruction tuning
LoRA QLoRA adapter PEFT RLHF reward model Bradley-Terry PPO DPO GRPO KL divergence policy advantage
critic RLAIF Constitutional AI reward hacking chain-of-thought CoT few-shot zero-shot in-context learning
prompt injection jailbreak system prompt structured output constrained decoding JSON mode
RAG retrieval chunking embedding model vector database ANN HNSW BM25 hybrid search reranker
cross-encoder bi-encoder RRF recall precision MRR NDCG agent tool calling function calling ReAct MCP
memory planning hallucination grounding faithfulness LLM-as-a-judge benchmark contamination MMLU
GSM8K HumanEval pass@k SWE-bench Elo calibration ECE A/B test confidence interval
BPE WordPiece Unigram SentencePiece deduplication MinHash LSH data mixture synthetic data distillation
long context context window lost in the middle sliding window attention ring attention YaRN
position interpolation needle in a haystack test-time compute reasoning model PRM ORM MCTS best-of-N
self-consistency verifier RLVR base model instruct model foundation model open-weight""".split("\n")
# multiword: split on double space not available; treat known multiword phrases
raw = " ".join(TERMS)
MULTI = ["multi-head attention","greedy decoding","beam search","learning rate","gradient descent","weight decay",
 "batch size","residual connection","positional encoding","causal mask","KV cache","continuous batching",
 "arithmetic intensity","speculative decoding","draft model","load balancing","tensor parallelism",
 "pipeline parallelism","data parallelism","activation checkpointing","mixed precision","scaling law",
 "instruction tuning","reward model","KL divergence","Constitutional AI","reward hacking","in-context learning",
 "prompt injection","system prompt","structured output","constrained decoding","JSON mode","embedding model",
 "vector database","hybrid search","tool calling","function calling","LLM-as-a-judge","A/B test",
 "confidence interval","synthetic data","long context","context window","lost in the middle",
 "sliding window attention","ring attention","position interpolation","needle in a haystack","test-time compute",
 "reasoning model","self-consistency","base model","instruct model","foundation model","data mixture"]
rest = raw
for m in MULTI: rest = rest.replace(m, " ")
terms = [t for t in MULTI + rest.split() if t and t not in ('precision','retrieval','sampling','recall','latency','throughput','planning','memory')]
sk = yaml.safe_load((ROOT/"skeleton/ai-interview.yaml").read_text())
leaves=[]; titles={}
def walk(ns):
    for n in ns:
        if n.get("children"): walk(n["children"])
        else: leaves.append(n["id"]); titles[n["id"]]=n["title"]
walk(sk["nodes"]); pos={l:i for i,l in enumerate(leaves)}
def pat(t):
    return re.compile(r"(?<![A-Za-z0-9_-])"+re.escape(t)+r"(?![A-Za-z0-9_])", re.I if t.islower() else 0)
cards=[]
for f in (ROOT/"vault/domains/ai-interview/cards").rglob("*.md"):
    tx=f.read_text(); node=re.search(r"^node: (\S+)",tx,re.M)[1]; cards.append((pos.get(node,9999),node,tx.split("\n---\n",1)[-1]))
out=defaultdict(list); missing=[]
for t in terms:
    p=pat(t); best=None
    for l in leaves:
        if p.search(titles[l]): best=pos[l]; break
    for ps,node,body in cards:
        for m in p.finditer(body):
            a=body[m.end():m.end()+4]
            ls=body.rfind("\n",0,m.start())+1
            if re.fullmatch(r"\|[^|\n]*", body[ls:m.start()]) or re.match(r"\**\s*[（(：:]", a) or (body[max(0,m.start()-1):m.start()] in "（(" and m.start()>0 and re.match(r"\s*[，,：:]", a)):
                if best is None or ps<best: best=ps
                break
    if best is None: missing.append(t)
    else: out[leaves[best]].append(t)
print("# term -> leaf that first teaches it (deck order: skeleton order). Drafted by script, then reviewed.")
for l in leaves:
    if out[l]: print(f"{l}: [{', '.join(out[l])}]")
print("# never defined (title or term（…）):", ", ".join(missing), file=sys.stderr)

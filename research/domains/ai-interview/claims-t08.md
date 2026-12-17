# claims t08 (card id | claim | basis)

aiq-token-budget-data-wall | tokens ≈ 20 × params; 15e12/8e9 = 1875; 6ND = 7.2e23 | python3; Chinchilla rule of thumb
aiq-token-budget-data-wall | public human text stock ~300T tokens | Villalobos et al. estimate, memory; stated as estimate (LEAST SURE)
aiq-token-budget-data-wall | repeating up to ~4 epochs ≈ fresh data | Muennighoff et al. 2023 data-constrained scaling, memory
aiq-pretrain-data-sources | LLaMA-1 mix 67/15/4.5/4.5/4.5/2.5/2 | LLaMA-1 paper table, memory
aiq-pretrain-data-sources | FineWeb 15T tokens | FineWeb dataset card, memory
aiq-pretrain-data-sources | Books3 taken down after copyright complaints | memory, stated loosely
aiq-tokenization-three-levels | Transformer-XL WikiText-103 vocab ~267K, adaptive softmax | Transformer-XL paper, memory
aiq-tokenization-three-levels | 5.7/1.3 = 4.4; squared = 19 | python3; assumptions stated on card
aiq-bpe-how-it-works | merges (u,g)20 (u,n)16 (h,ug)15, encode bugs -> b ug s | scratchpad bpe2.py, recomputed
aiq-bpe-how-it-works | GPT-2 vocab 50,257 = 256+50,000+1 | GPT-2 paper
aiq-wordpiece-vs-bpe | score count(ab)/(count(a)count(b)); (g,s)=0.05 vs (u,g)=0.028 | python3 on the toy corpus
aiq-wordpiece-vs-bpe | BERT turns whole word into [UNK] when no segmentation | HF tokenizer course text, memory
aiq-wordpiece-vs-bpe | BERT uncased vocab 30,522 | model config
aiq-unigram-lm | worked segmentation 0.15/0.02/0.003 | python3
aiq-unigram-lm | SentencePiece seed ~1M, shrinking factor 0.75 | SentencePiece defaults, memory
aiq-byte-level-bpe | UTF-8 byte lengths | python3
aiq-byte-level-bpe | LLaMA 1/2 SentencePiece BPE with byte fallback; LLaMA 3 tiktoken-based 128,256 | model reports, memory
aiq-sentencepiece | character_coverage 0.9995 for CJK; nmt_nfkc normalisation | SentencePiece docs, memory
aiq-special-tokens | BERT CLS=101 SEP=102 | BERT vocab
aiq-vocab-size | 128,256x4096=525M; head 1.05 GFLOP ~7% of forward (non-embedding 6.98B) | python3, assumptions on card
aiq-vocab-size | LLaMA 3: 3.17 -> 3.94 chars/token vs LLaMA 2; 100K+28K tokens | LLaMA 3 paper, memory
aiq-vocab-size | Scaling Laws with Vocabulary (larger vocab optimal with compute) | paper, qualitative
aiq-tokenizer-effective-context | KV/token 128 KiB, 128K tokens = 16 GiB; 128000x3.94=504K | python3; LLaMA 3 8B 32 layers 8 KV heads head dim 128
aiq-tokenizer-fertility | 1.3 vs 3.9 tokens/word are assumed numbers, labelled | none, illustrative
aiq-web-cleaning-pipeline | FineWeb re-extracts from WARC with Trafilatura, better than WET | FineWeb report, memory
aiq-heuristic-filters | C4 and Gopher rules | C4 / Gopher papers, memory
aiq-deduplication | WIMBD ~50% duplicates in RedPajama and LAION-2B-en | WIMBD abstract, memory (LEAST SURE)
aiq-deduplication | FineWeb: per-snapshot dedup beat global dedup | FineWeb report, memory (LEAST SURE)
aiq-minhash-lsh-params | band/row table, threshold (1/b)^(1/r), std 0.035 | python3
aiq-quality-filtering | FineWeb-Edu LLM annotation 0-5, keep >=3; DCLM fastText positives; CCNet head/middle/tail | papers/cards, memory (DCLM positive set LEAST SURE)
aiq-pii-removal | StarCoder regex/NER PII redaction; GPT-2 extraction | BigCode, Carlini et al., memory
aiq-toxicity-filtering | Dodge et al.: blocklist removes minority-linked and AAE/Hispanic-aligned text | C4 documentation paper, memory
aiq-toxicity-filtering | toxicity-filtered pretraining hurts toxicity identification | Longpre et al. 2023, memory (LEAST SURE)
aiq-mixture-ratio | GPT-3 table: 410/19/12/55/3 B tokens, weights 60/22/8/8/3, 300B total; shares 82/4/2.4/11/0.6 | python3, GPT-3 paper
aiq-mixture-ratio | LLaMA 3 mix 50/25/17/8 | LLaMA 3 paper, memory
aiq-temperature-sampling | table 1000/100/10B at alpha 1,.5,.3,0; epochs 0.57/2.86/14.3 | python3
aiq-temperature-sampling | XLM-R alpha=0.3 | XLM-R paper, memory
aiq-oversampling-risks | LLaMA-1 epochs Wiki 2.45 books 2.23 CC 1.10; GPT-3 Wiki ~3 (paper says 3.4) | papers, memory/python3
aiq-mixture-search | DoReMi 280M proxy, 8B target, group DRO; RegMix regression of many small runs | papers, memory
aiq-data-annealing | LLaMA 3 last 40M tokens, LR to 0, GSM8K +24.0%, MATH +6.4% for 8B, negligible at 405B | LLaMA 3 paper, memory (LEAST SURE on exact figures)
aiq-multi-phase-training | LLaMA 3 405B 8K then ~800B tokens long-context to 128K | LLaMA 3 paper, memory
aiq-model-collapse-mechanism | E[var MLE]=(n-1)/n var; 0.99^100=0.37 | python3
aiq-synthetic-data | Phi, Cosmopedia, Self-Instruct, Alpaca as examples | named only, no figures

## verify pass
aiq-data-annealing | Llama 3: final 40M tokens at 128K context, LR to 0, Polyak averaging; 8B GSM8K +24.0% / MATH +6.4% with GSM8K/MATH training sets, 405B negligible; data-eval recipe 50%-trained 8B, 40B tokens, 30% new data | checked against paper text (3.1.3, 3.4.3)
aiq-deduplication | WIMBD ~50% exact duplicates; FineWeb global dedup up to 90% removed on oldest snapshots, 2013-48 kept 10% worse | WIMBD abstract; FineWeb report
aiq-token-budget-data-wall | Villalobos ~300T, 90% CI 100T-1000T, window 2026-2032 | Epoch summary
aiq-toxicity-filtering | Longpre: trade-off, 1.5B, Perspective API, inverse filter | NAACL 2024 abstract
aiq-quality-filtering | DCLM OH-2.5 + ELI5 positives, top 10% | DCLM paper
aiq-pretrain-data-sources | Books3 2023 DMCA via Rights Alliance; Nemotron-CC 6.3T incl. 1.9T synthetic (memory) | news reports

# claims t10 (card id | claim | basis)

aiq-ft-memory-budget | 16 B/param full FT (BF16 w+g 4, FP32 master 4, Adam m,v 8); 7B 108 GB, 70B 1,104 GB; LoRA 7B 14.1 GB, 70B 141 GB | python3; Llama-2 7B (6.738B) and 70B (68.98B) configs recomputed from hidden/layers/intermediate; activations excluded
aiq-lora-param-count | 7B r16 all linear 39,976,960 (0.59%); 70B r16 all linear 207,093,760, attn-only 65,536,000 | python3; Llama-2 configs (7B 4096/32/11008 MHA; 70B 8192/80/28672, 8 KV heads x128)
aiq-qlora-memory | 7B 4.50 GB, 70B 39.67 GB (NF4+double quant 4.127 bit, embed+lm_head BF16, adapter 16 B/param) | python3; double quant 0.5 -> 0.127 bit/param from 8/64 + 32/(64*256)
aiq-qlora | QLoRA: NF4, double quantization, paged optimizers; 65B on one 48 GB GPU matching 16-bit FT on tested benchmarks | QLoRA paper (Dettmers et al. 2023), from memory, scope stated
aiq-continual-pretraining | 6ND = 4.2e20 FLOPs, ~940 GPU-h at 40% MFU on A100 (312 TFLOPs BF16); SFT 3e7 tokens = 0.3% | python3
aiq-sft-data-size | LIMA: 1,000 examples, 65B, ~43% equal or preferred vs GPT-4 | LIMA paper (Zhou et al. 2023), from memory; condition stated
aiq-full-vs-peft | LoRA learns less / forgets less on code and math at 7B-13B (Biderman 2024); LoRA matches full FT in small-data SFT with all layers, LR ~10x full (Thinking Machines 2025) | web search confirmed blog findings (secondary summaries, not full text); Biderman from memory
aiq-lora-rank-choice | attention-only LoRA underperforms MLP-covering LoRA even at matched parameters | Thinking Machines LoRA Without Regret, via web search summaries
aiq-rag-over-ft | Gekhman et al. 2024: fine-tuning on unknown facts slowly learned and raises hallucination; reversal curse; RAFT | from memory
aiq-what-sft-changes | URIAL finding that alignment shifts mainly stylistic tokens | from memory (least sure)
aiq-loss-masking | Shi et al. 2024: loss over instructions can help when prompts long, outputs short | from memory
aiq-catastrophic-forgetting | Qi et al. 2023: benign fine-tuning degrades safety | from memory
aiq-neftune | noise alpha/sqrt(L d), alpha in 5/10/15; AlpacaEval 7B Alpaca ~30% -> ~65%; +8-10 pts on other sets | NEFTune paper from memory, figures as the paper reports
aiq-sft-eval-gate | +-5.5 pp CI at n=200,p=0.8; n~6,500 per model for 2 pp, ~1,100 for 5 pp (unpaired, 5% two-sided, 80% power) | python3
aiq-adapter-vs-lora | adapter FLOPs 0.52% of layer, 68 MB (0.5%) extra weights | python3
aiq-serve-100-variants | 1.35 TB vs 21.5 GB; 80 MB adapter, 3.2 ms PCIe at 25 GB/s assumed, 27 ms NVMe at 3 GB/s assumed; vLLM flags --enable-lora --max-loras --max-lora-rank; S-LoRA unified paging; Punica SGMV | python3; framework facts from memory
aiq-lora-variants | DoRA magnitude/direction, LoRA+ different LRs, rsLoRA alpha/sqrt(r), VeRA shared frozen random matrices | from memory

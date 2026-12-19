# Mercor / agent-interview prep — checkpoint

## Scope (Chi, 2026-12-18)

"mercor 尽调生成 hm 轮和 agent 相关题库，然后和 vercel 整合成一个，确保我们搞完这个后 agent 相关面试 HM、HR 轮不用再准备别的，
量可以大一点。" Role: Software Engineer, Applied AI - Systems (SF). Invite details are local (`sources/local/plan/mercor/invite.md`).

## State

1. **Research, verified** (workflow `mercor-due-diligence`): `catalog/raw/{company,role_team,loop,industry,hm_hr_questions,
   agent_questions}.md`, `COMPANY_BRIEF.md`, verify logs in `verify/`; interviewer notes local only.
2. **Mapping, checked** (workflow `mercor-question-map`): ten unit files. Public: `cards/{x-sched,x-fleet-tasks,x-backend,
   x-ops,x-know,industry}.md`. Private: `sources/local/plan/mercor/cards/{hm-open,hm-deep,hm-ai,hr-match}.md`.
3. **Skeleton nodes added** by `tools/add_nodes.py --apply` (idempotent): system-design (3), low-level-design (16),
   ml-system-design (9), ai-eng (4), code-core (1), k8s (1), cdn-content (1), sr-craft (2), industries (branch
   `human-data`, 59), private-job-search (`hm`, `ai`, five `screen.*`, `match.mercor-systems`, `match.vercel-agent`).
4. **Cards** (workflow `agent-interview-cards`, run `wf_dcecbea1-ff5`): 29 unit parts, writer → verifier, three lanes,
   briefs `CARDS_TASK.md` and `CARDS_VERIFY.md`. A part is finished when its claims file ends with `DONE n cards` and its
   review file with `DONE` (`claims/`, `review/`; private ones under `sources/local/plan/mercor/`). Resume the run with
   the same script and args after a usage-limit stop.

## Next (orchestrator)

- Per finished unit: re-derive numbers, read the verifier's still-open list, run the gates, commit the public cards.
- Private fact sources for anything about Chi: `~/Code/JobApply/cv.md` (as submitted) and `article-digest.md`
  (interview-safe wording, outranks the résumé in speech), stories S1–S11.
- system-design cards reach Anki through `sysdesign`: `uv run python research/sysdesign/gen.py`, validate, then
  `scripts/anki_refresh.py --add @<ids> sysdesign`; other domains `anki_refresh.py --add @<ids> <domain>`.
- One deck: extend `tracks/agent-engineer.yaml` (new sections for scheduler / fleet / task building / backend / ops, plus
  the ai-interview agent chapters), write one overlay with HM/HR, Mercor and Vercel sections, rebuild plan.json,
  rename the empty `0 Vercel` shell and deal.

## 2026-12-19: all 29 parts written and verified (run wf_dcecbea1-ff5, 58 agents, 0 errors)

Orchestrator review NOT done yet (session hit the usage limit right after the run): per unit read the verifier's
`still_open` and the writer's `problems_in_existing_cards` in the run's journal.jsonl, re-derive numbers, run the gates,
then Anki import and the one-deck integration (see Next above). Known open item for Chi: the submitted résumé
(`~/Code/JobApply/cv.md`) and `resume.tex` disagree on several numbers, and the digest restricts some résumé lines;
the HM cards use the digest wording.

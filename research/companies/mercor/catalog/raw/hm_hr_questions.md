# HM / HR round questions for agent and applied-AI engineering roles (raw research, section D)

Written 2026-12-18 by agent "hm-hr" for the Mercor due diligence (`research/companies/mercor/RESEARCH_TASK.md`, section D).
This file is the outline of the HM / HR bank. It is raw material: sources first, then one block per question family,
then the HR / startup section, the candidate's questions, a frequency ranking and the gaps.

## 0. Reading rules

- `[S#]` points to the source ledger in section 1. Every source was fetched and read on 2026-12-18 unless the ledger
  says "not read". A search snippet is never used as a source; where only a snippet exists the item is in section 10.
- Prompt text in quotation marks is verbatim from the cited page. A prompt marked **(derived)** is NOT a reported
  question: it is the question that follows from what the asker says it screens for, written by me so the family has a
  usable prompt. Never cite a derived prompt as "reported".
- "Strong answer must contain" is my synthesis from the askers' own stated criteria (cited) plus the failure cases
  candidates reported. It is an inference unless a source line is attached.
- `#refs` counts independent reports or hiring-side statements that name the family, not pages that repeat each other.
  A report that sits behind a paywall (Aced shows 3-4 questions of 7-21) means every count is a floor.
- Confidence per family: high = hiring-side official text or first-hand report; medium = aggregator whose entries are
  first-hand submissions; low = vendor, SEO or AI-written text.
  about interviews.

## 1. Source ledger

Confidence: high = official company text or a first-hand post; medium = aggregator of first-hand submissions or press
quoting the speaker; low = vendor / SEO / AI-written. All read 2026-12-18.

| ID | Source | What it gave | Date of content | Conf. |
|---|---|---|---|---|
| S1 | https://sierra.ai/blog/the-ai-native-interview | Sierra replaced coding/algorithm interviews with a 2-hour AI-native build, system design, and a debugging pilot; criteria stated | published 2026-04-22 | high |
| S2 | https://www.aced.io/guides/sierra-agent-engineer-interview/questions | 10 of 21 reported Sierra agent-engineer questions with answer counts | undated, 2026 | medium |
| S3 | https://www.aced.io/guides/sierra-agent-engineer-interview/experiences | two first-hand Sierra reports (L6 US, SWE UK) | interviews Jun 2026, Oct 2026; submitted Nov 2026 | medium |
| S4 | https://www.aced.io/experiences/sierra-ai-senior-ai-engineer-interview-087f4e | Sierra L5 report, rejected, recruiter-screen question | undated (page: ~7 months before capture; capture date unknown) | medium |
| S5 | https://www.aced.io/experiences/sierra-ai-ai-engineer-interview-a7267d | Sierra AI engineer report: recruiter screen, coding, take-home "build an agent chatbot" | undated (~3 months before capture) | medium |
| S6 | https://www.aced.io/guides/anthropic-software-engineer-interview | Anthropic HM, behavioral, values question lists and stages | no calendar dates, 2026 | medium-low (compiled, provenance of each question not stated) |
| S7 | https://www.aced.io/guides/anthropic-software-engineer-interview/experiences | seven first-hand Anthropic reports, HM / culture / values questions | Sep 2025 to Jan 2026 verified; submitted Apr 2026 | medium |
| S8 | https://www.hellointerview.com/guides/anthropic/senior | Anthropic senior values and behavioral questions, HM-round tips | 2026 | medium |
| S9 | https://www.anthropic.com/candidate-ai-guidance | Anthropic's rules on AI use in applications, take-homes, live interviews | page shows "Last updated" Jul 10 2025 (HTML `<time dateTime="2025-07-10">`; verified 2026-12-18) | high |
| S10 | https://www.educative.io/guide/anthropic-interview-process | Anthropic HM round topics, no verbatim | 2026 | low-medium |
| S11 | https://fortune.com/2026/06/10/architect-behind-claude-code-boris-cherny-reveals-three-things-anthropic-looks-for-good-hire-low-ego-must/ | Boris Cherny: generalists, low ego, empiricists | 2026-06-10 | medium-high (press quoting a speaker) |
| S12 | https://thenextweb.com/news/anthropic-felix-rieseberg-coding-interview-claude and https://the-decoder.com/with-ai-writing-the-code-entrepreneurial-thinking-is-now-what-counts-most-for-newcomers-at-anthropic/ | Anthropic engineering manager dropped coding interviews; looks for prototypes showing "taste, empathy, and principled thinking". Original blog post NOT read | post 2026-10-27, coverage 2026-10-28 | medium |
| S13 | https://openai.com/interview-guide/ | OpenAI stages, what is evaluated, AI policy, "not credential-driven" | undated, current | high |
| S14 | https://www.aced.io/guides/openai-software-engineer-interview/experiences | ten OpenAI reports, "Why OpenAI?" in four | Oct 2026, Apr 2026 and undated | medium |
| S15 | https://interviewresources.perplexity.ai/ and https://www.perplexity.ai/hub/careers/interview-guide | Perplexity loop: HM deep dive, founder/leader final, non-technical round, five traits | current 2026 | high |
| S16 | https://interviewresources.perplexity.ai/spike-round/introduction/ and https://interviewresources.perplexity.ai/agentic-coding/ | Spike round (9 h project, 3 proposals, present) and agentic-coding round; "ineffective AI use ... negative assessment" | current 2026 | high |
| S17 | https://www.aol.com/inside-cursors-hiring-strategy-no-052015324.html (Business Insider, via AOL) | Cursor CEO on YC podcast: no-AI first screen, two-day on-site project, commitment to the problem | 2025-06-12 | medium-high |
| S18 | https://www.teamblind.com/post/exploitative-unpaid-work-trials-in-tech-my-experience-interviewing-at-cursor-2k265lxy | first-hand: Cursor 2-day unpaid work trial, IP clause in the agreement | 2025-09-30 | high (single first-hand post) |
| S19 | https://www.aced.io/questions/5838/why-cursor | "Why do you want to work at Cursor?" asked in 3 interviews; Cursor SWE L3 process (45-min informal chat, repo coding, 8-9 h remote onsite) | ~10-12 months before capture | medium |
| S20 | https://www.appliedintuition.com/engineering-blog/hiring-engineers-age-of-agents | Applied Intuition: 45-min system design, 2-h AI build, demo panel; 7 signals | undated, 2026 | high |
| S21 | https://zapier.com/blog/raising-ai-fluency-bar-in-hiring and https://builtin.com/articles/zapiers-guide-using-ai-during-interview-process | Zapier AI fluency rubric V2, four levels, "slope over snapshot", accountability | V1 May 2025, V2 2026-03-31 | high |
| S22 | https://newsletter.pragmaticengineer.com/p/the-pulse-146 | interviewing.io survey of 63 interviewers; startups drop algorithms and take-homes, add screen-shared AI rounds; Shopify quotes | 2025-09-18 | high |
| S23 | https://stack.convex.dev/should-ai-be-used-in-coding-interviews | Convex: no AI in coding rounds; deep-dive questions asked verbatim in spirit; no scorecards | 2026 | high |
| S24 | https://digitalocean.com/blog/ai-native-engineering-interview | DigitalOcean 3-hour build-deploy-defend on-site and what is evaluated | 2026-06-09 | high |
| S25 | https://eugeneyan.com/writing/how-to-interview/ | hiring-manager writing: HM phone screen, project-depth, evals and behavioral questions verbatim | undated | high (hiring manager's own writing) |
| S26 | https://lawwu.github.io/transcripts/IxXMKT2FDRk.html | Hex head of AI talk (AI Engineer World's Fair 2024): traits, take-home, red flags | 2024-06 | medium-high (third-party transcript) |
| S27 | https://www.tomtunguz.com/the-interview-of-the-future/index.md | VC argues interviews should include realistic AI work samples | 2025-02-23 | medium |
| S28 | https://dealroom.co/news/talk-_90H-Zc5Sy4-decagons-10x-year-how-jesse-zhang-scaled-the-team-without-lowering-the-b/ | Decagon founders interviewed every candidate until ~300 people; inner-circle bar-raisers | 2025-2026 | medium |
| S29 | https://www.kore1.com/ai-agent-engineer-interview-questions/ | seven agent-judgement questions with strong / red-flag answers and a tool-definition exercise | 2026-09-23 | low (staffing vendor) |
| S30 | https://ai.engineer/talks/Zqu0VaJw3vo-hire-ai-engineers-when-everyone-is-cheating | AI Engineer 2025 talk: workplace-simulation interviews, signals | 2025 | medium (vendor pitch) |
| S31 | https://holloway.com/g/equity-compensation/sections/questions-candidates-can-ask | candidate equity and startup-health questions, verbatim | undated | high-medium (publisher's guide) |
| S32 | https://news.ycombinator.com/item?id=49162299 (HN thread on Coinbase's post) | first-hand comment on the Anthropic loop ("only dealt with humans ... nothing was on the topic how do you work with LLMs"); summary of Coinbase AI-fluency loop (original post returned 403) | 2026-08-03 | medium |
| S33 | https://www.techinterview.org/post/3233477136/mercor-interview-guide/?format=md | Mercor loop description, super-day prompts. Page says no named author or sources | updated 2026-08-02 | low |
| S34 | https://www.aced.io/experiences/mercor-software-engineer-interview-d5257b | one Mercor SWE report: "Design an RL environment", DSA dedup, rejected | ~5 months before capture, undated | medium |
| S35 | https://www.f1jobs.io/resources/blog/can-this-startup-sponsor-h1b-checklist | H-1B pre-offer checklist for startups | 2026-05-30 | low-medium (editorial team, not an attorney) |
| S36 | https://www.aced.io/questions/6471/describe-genai-project-experience | "Tell me about a time you worked on a GenAI project" (LangChain FDE, Amazon), 2 interviews | ~7 months before capture | medium |
| S37 | https://github.com/shahshrey/ai-interview-questions | AI-estimated question bank; README states "not real or leaked questions". Used only to show how a loop for an agent-harness team is modelled | 2026-12-16 push | low |

| S38 | https://elicit.com/blog/engineering-interviews-in-the-era-of-agents | Elicit hiring-manager post: how interviews now assess steering agents, what stays AI-free | 2026-03-30 | high |
| S39 | https://www.aced.io/guides/openai-forward-deployed-engineer-interview | OpenAI FDE guide: recruiter, project and behavioral prompts as reported | 2026, undated | medium |
| S40 | https://www.aced.io/guides/cognition-forward-deployed-engineer-interview | Cognition FDE: project, architecture, "explain to someone with no technical background", leadership one-on-ones | 2026, undated | medium |
| S41 | https://www.aced.io/guides/anthropic-forward-deployed-engineer-interview | Anthropic FDE: recruiter screen, hiring manager round prompts, values round | 2026, undated | medium |
| S42 | https://prepfully.com/answers/weaknesses-management-scale-ai | Scale AI Engineering Manager question on weaknesses (page date not shown) | undated | low-medium |
| S43 | https://zeli.app/story/49162299.md (repost of the HN story on Coinbase's post; original coinbase.com post still 403) | confirms the Coinbase quote "the cost of identifying what to build, verifying it's correct, and getting it out safely becomes the limiting factor" and that AI-fluency signals run across the loop | 2026-08-03 | medium |

Reachability (path that failed, so "no data" is not read as "nothing exists"): Glassdoor all TLDs returned 403 to
WebFetch; Coinbase's own post returned 403 to WebFetch and curl (Cloudflare challenge); Towards AI 403; tech-insider 410;
metaintro 429; jointaro 429; 1point3acres interview threads require login; LeetCode Discuss and Medium were not tried
(refuse fetches per repo notes). Reddit was not tried (no API access from this agent).

## 2. What the hiring side says it screens for (primary statements, 2025-2026)

These statements define the "asker's intent" column of every family below.

- **Anthropic** (S9, S11, S12, S6-S8): live interviews are "all you - no AI assistance unless we indicate otherwise"; it
  wants to see "how you think through problems in real time" and "your actual experience". Boris Cherny, 2026-06-10: "we
  like generalists", "Ego just gets in the way of stuff", "we love empiricists ... anchored to reality". An engineering
  manager (Rieseberg, 2026-10-27, via press) looks for small prototypes showing "taste, empathy, and principled
  thinking" and says he has not worked out how to interview people who build well with AI. Candidates report an HM
  screen of 45-60 min on past work, a separate culture round and an experiences-and-goals round (S6, S7, S8).
- **OpenAI** (S13): intro call "with a recruiter or the hiring manager" about "experience, motivations, and goals";
  "not credential-driven"; evaluates "collaboration, effective communication, openness to feedback, and alignment with
  its mission and values"; "Potential": people who "can ramp up quickly in a new domain". AI policy varies by round.
- **Perplexity** (S15, S16): onsite = 4-5 interviews "including a deep dive with a hiring manager"; final interview is
  a founder or leader; five traits (rigorous thinking, managing complexity, principled tradeoffs, "learning with high
  sample efficiency", communicating clearly in words and in code); "Even managers should be able to zoom in and maintain
  context across the stack"; "You don't need experience building AI products, but you should know how to use AI tools
  and keep up with frontier capabilities"; "Avoid buzzwords. Describe your skills precisely."
- **Sierra** (S1): evaluates "agency (whether they pivot when stuck) and judgment (how they scope work within time
  limits)", product sense, "system understanding" and "the path to production" (the page does not contain the phrase "production readiness"; corrected by verifier 2026-12-18), "we're hiring for strengths, not just an
  absence of weakness"; debriefs moved from "should we hire this person?" to "where would this person thrive".
- **Cursor** (S17): first screen without AI beyond autocomplete ("a really great time-boxed test for skill and
  intelligence"); two days on site building a real project with the team, partly to see whether candidates "care about
  the work or are just job-shopping"; would "much rather hire" strong programmers without AI experience "and then teach
  them on the job".
- **Zapier** (S21): AI fluency in four levels (Unacceptable, Capable, Adoptive, Transformative); components mindset,
  strategy, building, accountability ("you can delegate the work, but not the accountability"); V2 (2026-03-31) judges
  the "slope" of a candidate's AI use ("what they tried, abandoned, and refined"), not a snapshot; touchpoints are
  application, screen, observed skills test, executive interview.
- **Applied Intuition** (S20): seven signals (practical skills, tackling unfamiliar challenges, technical
  communication, logical thinking, technical mastery, code elegance, one unnamed); "AI fluency is important, but only
  one aspect of the job".
- **Convex** (S23): "how you respond when your first idea is wrong", "taste", and in the deep dive: who used the system,
  what problem it solved, why the company funded it, what you would remove if you started over, "why you didn't choose
  the obvious alternative, and under what conditions you'd reverse your decision".
- **Hex** (S26): curiosity ("the feature he has never successfully trained"), data intuition, product-mindedness,
  urgency; red flag: a take-home "clearly 15 hours worth of work".
- **DigitalOcean** (S24): evaluated what to scaffold versus write by hand, how candidates prompted, "what they verified
  versus trusted", how they handled AI output that did not work.
- **Decagon** (S28): founders interviewed every candidate until ~300 people, then an inner circle of bar-raisers; 2,000+
  interviews in a year. The founder-interview criteria were not in the page.
- **Pragmatic Engineer / interviewing.io survey** (S22, 63 interviewers, 2025-09-18): startups drop algorithms and
  take-homes, add a screen-shared AI round; Shopify asks candidates to assess AI-generated code; "I want you to use it,
  90-95%" (Farhan Thawar, Shopify).
- **Eugene Yan** (S25), a hiring manager: the HM phone screen advances only candidates the manager is inclined to hire;
  past-project depth probes "rigor, trade-offs, error analysis, and whether the candidate can separate their
  contribution from the team's"; red flags are overstating or understating your role, rambling, a weak first example.

## 3. Mercor and the 20-minute HM call: what the evidence supports

Mercor-specific first-hand evidence is thin (the "loop" agent owns it). What exists: one first-hand report with "Design
an RL environment" and a hash-set dedup problem, rejected, process "confusing" (S34); a vendor-grade guide listing an AI
resume interview, a phone screen, a ~5-hour virtual super day with engineers and a hiring manager, and system-design
prompts "ranking 30,000 contractors against a labeling contract" and "detecting contractors who game AI-graded tasks"
(S33, low confidence, no sources). Neither says what the hiring manager asks. Treat any Mercor-HM content below as
inference from sibling companies.

Correction by verifier (2026-12-18): a Mercor **recruiter-round** report does exist (PracHub, interview May 2026, published
2026-09-19, medium: user-submitted, one aggregator; read through WebFetch). It lists: self-introduction plus a recent project;
"was this decision made by your system or upstream?"; "How do you define 'it worked'?"; "What's the success metric for this
project?"; "What's your understanding of what Mercor does?"; "Why do you want to join?"; "How do you use AI day to day?"
(with on-call automation, code review and design discussions, and which tools); "Do you have any side projects of your own?".
A second PracHub report (interview Nov 2026) names a 15-minute "GTM behavioral conversation" after the technical rounds. URL:
https://prachub.com/interview-experiences/mercor-software-engineer-interview-experience-a-product-focused-recruiter-screen-then-sorting-theory-and-a-concurrency-code-review
and https://prachub.com/interview-experiences/solo-coding-challenge-and-a-separate-code-review-36734 . These are the nearest
thing to an intro-call script; H01, H03, H06, H17, H24 carry the prompts.

Model of a 20-minute intro call with a hiring manager at a Series C-D AI company (inference, built from S13, S15, S6,
S7 entry 6, S4, S5, S2): 
1. 1-3 min: the manager frames the team and the role, or asks "tell me about yourself" (S2: 134 answers on Aced).
2. 5-8 min: one project, two or three follow-ups on your part, the numbers and the decision you would change (S6, S25).
3. 3-5 min: "why this company, why this team, why leaving" (S7 entries 3, 5, 6, 7; S14 four entries; S4; S19).
4. 2-3 min: logistics (location, in person, start date, visa, comp band) or hand-off to the recruiter.
5. last 3-5 min: your questions. A weak or absent question is read as low interest.
What gets a candidate cut at this length (inference from S7 entry 6, "the hiring manager didn't think they fit the
role", S25 red flags, S15 "avoid buzzwords"): vague ownership ("we"), no numbers, no reason for this company beyond
"AI is hot", answers that run long, and not knowing what the team ships.

## 4. Question families (recruiter, HM, founder, values, project, AI-fluency)

Block format: **ID family** | round | prompts | screened for | strong answer must contain | common failures | #refs | last seen
| confidence. Round codes: R = recruiter screen, HM = hiring manager, F = founder / exec, V = values / culture,
P = project deep dive, A = AI-fluency.

### 4.1 Opening and motivation

**H01 Pitch and résumé walk** | R, HM
- "Tell me about yourself." [S2: 134 answers on Aced; S5 Sierra recruiter screen; S7 entry 6 Anthropic HM call]
- "Walk me through your resume, company by company." [S6, Anthropic HM screen]
- "What was distinctive about working at that company?" [S6]
- "Can you walk me through your background and what kind of role placement made sense?" [S14 entry 1, OpenAI recruiter call, verified Oct 2026]
- "Tell me about your past projects." [S2, S5] / "Previous experiences" [S7 entry 7] / "Role overview and discuss experience and past projects" [S14 entry 10]
- "Self-introduction, plus walk through a project you've worked on recently." [Mercor recruiter round, PracHub, May 2026; added by verifier]
- Screens for: role clarity, "resume accuracy under follow-up", "impact over tech stack" [S6]; whether the manager is "inclined to hire" [S25].
- Strong answer must contain (inference): under two minutes; one through-line that ends at this team's work; two or three
  hard facts with numbers (volume, latency, dollars, error rate); what you personally owned; no buzzwords [S15: "Avoid
  buzzwords. Describe your skills precisely."]. Every line must survive a follow-up.
- Fails: chronological recital; "we" without your part; a stack list; no link to the role.
- #refs: 3 companies, 7 reports (Anthropic, Sierra, OpenAI). Last seen: 2026-10 (S14). Conf: medium.

**H02 Why are you leaving** | R, HM
- "Why are you leaving your company" [S3, Sierra SWE UK, interview Oct 2026]
- "Why did you make the move from your previous role to your current one?" [S6]
- "Why do you want to leave your current company?" [S14, OpenAI SWE report; added by verifier] / "What's motivating you to look for a new role right now?" [S6 recruiter screen, read]
- Screens for: pull versus push, stability, whether you speak badly of people.
- Strong (inference): a pull reason tied to the new work (scope, learning, direction of the field) plus one fact the
  current role cannot offer; no blame; consistent with the pitch.
- Fails: money first; "bored"; criticising the employer; reasons that contradict the résumé.
- #refs: 2 (Sierra, Anthropic). Last seen 2026-10. Conf: medium.

**H03 Why this company, why this team** | R, HM, F, V
- "Why do you want to work at Anthropic?" [S7 entries 3, 5, 7] / "Why Anthropic?" [S7 entry 6]
- "Why do you want to work at OpenAI?" [S14 entries 2, 4, 5, 6] / "Why join OpenAI?" [S14 entry 8]
- "Why do you want to work at Sierra?" [S4, recruiter screen]
- "What's your understanding of what Mercor does? Why do you want to join?" [Mercor recruiter round, PracHub, interview May 2026, published 2026-09-19, medium; https://prachub.com/interview-experiences/mercor-software-engineer-interview-experience-a-product-focused-recruiter-screen-then-sorting-theory-and-a-concurrency-code-review; added by verifier]
- "Why do you want to work at Cursor?" [S19: asked in 3 interviews, SWE and PM; the L3 report opens with a 45-minute informal chat on "why they wanted to join"]
- "Which of Anthropic's values matters most to you, and how do you interpret it?" / "Do you have any critiques of Anthropic's values or direction?" [S6]
- Screens for: knowledge of what the company ships, mission alignment (OpenAI, S13), and whether you "care about the work or are just job-shopping" (Cursor CEO, S17).
- Strong (inference + S13/S15 tips): names one product behaviour or release and what it implies technically; has used the
  product (Perplexity tip: "Use Perplexity before interviewing and identify where your work could improve quality");
  links it to a specific piece of your past; for "this team": the team's problem in your words (derived prompt for
  Mercor: "What about building and checking coding tasks for frontier labs, rather than building agents, interests you?").
  One honest reservation shows judgment (S6 advises balanced critique).
- Fails: flattery; "AI is the future"; reciting the About page; reasons that fit any AI company.
- #refs: 4 companies, 13 reports as a floor (Anthropic 4 entries, OpenAI 5 listed entries - verified by the verifier: five entries carry the question, Sierra 1, Cursor 3 interviews; plus Mercor 1 and Anthropic FDE 1, added by verifier). The most reported family. Last seen 2026-10 (S14). Conf: medium-high.

**H04 Why AI, why agents, why now** | HM, F
- Verbatim (added by verifier, S39 = https://www.aced.io/guides/openai-forward-deployed-engineer-interview, read 2026-12-18, OpenAI FDE recruiter screen, medium): "Walk me through your background and why this role fits." "Why forward deployed engineering specifically, and why now?" "Have you used the OpenAI API before, and what did you build with it?" Anthropic FDE recruiter screen (S41): "turn 'why Anthropic' into a conversation about the models you've used and what drew you to the company". Mercor recruiter round (PracHub, interview May 2026, medium): "What's your understanding of what Mercor does? Why do you want to join?" Derived prompts (not reported): "What changed in the last 12 months that made you want to work on this?"
- Hiring-side intent: Perplexity wants "frontier knowledge and excellence in at least one area" and people who "keep up with frontier capabilities" [S15]; Cursor "eagerness to experiment" [S17]; Hex "curiosity" [S26].
- Strong (inference): a mechanism-level answer (coding agents became measurable via verifiable rewards, so tasks and
  environments are now the bottleneck), one dated example of what you tried, and what you read; not hype.
- Fails: "AI will change everything"; no artefact of your own.
- #refs: 3 verbatim (OpenAI FDE, Mercor recruiter round, Anthropic FDE paraphrase) + 3 intent statements. Conf: medium (corrected by verifier: the earlier "no verbatim" was wrong).

**H05 Intensity, in person, pace, "why a startup"** | R, HM, F
- No verbatim question found; the evidence is about what the loops demand: Cursor's two-day on-site project [S17] reported
  by a candidate as an unpaid "work trial" whose agreement had IP-ownership language [S18]; the Cursor L3 candidate had an
  8-9 hour remote onsite [S19]; Perplexity's spike round gives 9 hours [S16]; OpenAI finals are 4-6 hours over 1-2 days [S13].
- Derived prompts: "This role is on site five days a week. What does that mean for you?"; "What does a week that went well look like for you, in hours and output?"; "Why a startup rather than a large company?"
- Screens for (S17): commitment to the problem space, not job-shopping.
- Strong (inference): evidence you already work this way (on-call, RCAs, shipping bursts, a side system with hundreds of PRs) rather than a promise of hours; a concrete fact about location; say what you need (e.g. start date) without bargaining early.
- Fails: performative "I love long hours" with no example; hedging on in-person; asking about work-life balance first.
- #refs: 4 hiring-side or first-hand statements. Mercor's own in-person policy: see `company.md`. Conf: medium for the loop facts, low for the question.

### 4.2 Technical depth through the HM lens

**H06 Project deep dive (architecture, your part, trade-offs, numbers)** | HM, P
- "Tell me about a project you worked on." [S7 entry 2, Anthropic staff infra, interview Sep 2025]
- "Tell me about a technical decision you made and its impact on your project." [S7 entry 3]
- "What was that project about, and what changed because of it?" [S6]
- "What projects did you work on?" [S7 entry 6]; "What is the project you are most proud of?" [S2: 60 answers]
- "Describe the most technically complex project you have worked on and explain why it was complex." [S14 entry 5]
- A hiring manager's four (Eugene Yan, S25): "How did you evaluate and perform error analysis on the model or system?"; "What were some constraints faced, and what hard trade-offs did you have to make?"; "How did you implement safeguards and policies around the model or system?"; "What was the outcome, and looking back, what would you have done differently?"
- Convex's deep dive (S23, paraphrased from the page): who used the system, what problem it solved, why the company funded it, what you would remove if you started over, why you did not choose the obvious alternative and under what conditions you would reverse the decision.
- Mercor recruiter round follow-ups [PracHub, May 2026, medium]: "How do you define 'it worked'?" "What's the success metric for this project?" "was this decision made by your system or upstream?" OpenAI FDE (S39): "What did your evaluation structure look like, and were the results measured or informal?" "How would this system scale if usage grew sharply?" Cognition FDE (S40): "Walk me through the technical architecture of a product you built. Why did you choose this approach or tool? What did this work deliver for the company?" Added by verifier.
- Perplexity: "a deep dive with a hiring manager" on "past work and experience anecdotes"; "Every skill listed on your application may be evaluated" [S15].
- Screens for: rigor, trade-offs, "whether the candidate can separate their contribution from the team's" [S25]; the Anthropic HM round is described as covering "large systems the candidate has designed or maintained, performance work, production incidents" (S10, descriptive, no verbatim).
- Strong answer must contain (inference + S25, S23): one-sentence system purpose and user; scale numbers; your
  decisions named; the alternative rejected and the condition that would flip it; how you measured it and what the error
  analysis showed; one thing that broke in production; what you would change now; safeguards (limits, retries, audit).
- Fails: stack tour; "we"; no numbers; cannot defend a design choice; overstating or understating your role [S25]; a weak first example.
- #refs: 10+ reports (Anthropic 4, OpenAI 3, Sierra 3) plus 3 hiring-side statements (Perplexity, Convex, Eugene Yan). Last seen 2026 (S14 entry 5 undated; S7 entry 2 Sep 2025). Conf: high.

**H07 The decision you would redo; being wrong** | HM, V
- "Which technical decision on that project would you make differently now?" [S6]
- "Tell me about a technical decision you were wrong about." [S6]
- "Describe an approach or process you adopted that turned out to be limiting." [S6]
- "Tell me about a time when you changed your mind about something important" [S8]
- Screens for: self-awareness; "empiricists ... learning from the data ... anchored to reality" (Cherny, S11).
- Strong (inference): the specific decision, the evidence that overturned it, its cost, the rule you use now.
- Fails: a disguised strength; blaming the data or the team.
- #refs: 3 (Anthropic x2 sources, Convex, Eugene Yan). Last seen 2026. Conf: medium.

**H08 Hardest bug, worst incident, difficult problem** | HM, P
- "Tell me about a time when you had to solve a difficult problem." [S14 entry 3]
- (removed by verifier: "Tell me about a time you made a bold and difficult decision" is not on S6 as read 2026-12-18; "bold" appears there only inside a values bullet.)
- Topic list for the Anthropic HM round: "a difficult engineering decision", "a production incident you resolved" [S10, not verbatim questions].
- Derived prompt: "Walk me through the worst incident you owned: detection, mitigation, root cause, what changed afterwards."
- Strong (inference): timeline in minutes; blast radius; how it was detected; mitigation before cause; root-cause chain
  (for this JD, "RCCA"); the systemic fix (alert, guardrail, runbook), not only the patch; your role at 3 a.m.
- Fails: heroics with no prevention; vague "we fixed a bug"; cannot give a number.
- #refs: 3 (low verbatim). Conf: medium-low.

**H09 Ownership, ambiguity, going beyond the job** | HM, V
- "Tell me about a time when you took on a task outside your job description." [S7 entry 1, Anthropic Safeguards, Jan 2026]
- (removed by verifier: "How do you deal with ambiguous situations?" is not on S6; S6 says only that CodeSignal specs may be ambiguous.)
- HM-round themes: "disagreements, ownership, prioritization, mistakes, and work that started without a clear plan" [S8]
- Sierra scores "agency (whether they pivot when stuck)" and "initiative, ownership" [S1]; Perplexity asks for "your personal contributions and evidence of ownership" [S15].
- Strong (inference): you defined the problem, chose what not to do, made reversible decisions fast, and followed the work through production.
- Fails: waited for a spec; "owned" something someone else built; cannot say what you cut.
- #refs: 5 (Anthropic, Sierra, Perplexity, OpenAI, Hello Interview). Conf: medium.

**H10 Speed versus quality; reliability versus velocity** | HM
- No verbatim report read. Derived prompts: "A lab wants a batch of 500 verified tasks by Friday and the checker is flaky. What ships?"; "When do you cut scope and when do you slow down?"
- Hiring-side evidence: Sierra scores "judgment (how they scope work within time limits)" and tells candidates "it's OK to cut your scope as you build" [S1]; Hex treats a 15-hour submission to a 4-hour task as a red flag [S26]; Coinbase's thesis: "the cost of identifying what to build, verifying it's correct, and getting it out safely becomes the limiting factor" (via HN summary [S32]).
- Strong (inference): a rule for which risks are irreversible (data loss, wrong labels shipped to a customer), a fast path for reversible ones, and an example where you chose each.
- Fails: "I never compromise"; "ship and fix later" with no blast-radius reasoning.
- #refs: 0 verbatim, 3 intent. Conf: low.

### 4.3 Behavioral core

**H11 Conflict and disagreement** | HM, V
- "Tell me about a time you disagreed with someone and how you resolved it." [S2: 71 answers]
- "Tell me about a time you had a conflict with someone. How did you resolve it and what did you learn?" [S7 entry 1; S14 entry 5]
- (removed by verifier: "faced a conflict while on a team" is not on S6; the S6 conflict prompt is the next line.)
- "Walk me through a disagreement with another team over priorities and how it resolved." [S6]
- "Tell me about a time when you had a disagreement with your manager." [S14 entry 2, new-grad offer, Apr 2026]
- "Can you share an example where you resolved a significant conflict between different teams or departments" [S8]
- Screens for: collaboration style, "openness to feedback" [S13], low ego [S11].
- Strong (inference): both positions stated fairly; the evidence you used (a benchmark, a log, a prototype); what you conceded; the relationship afterwards; disagree-and-commit.
- Fails: a villain; "I was right"; no resolution.
- #refs: 5 reports, 3 companies. Last seen 2026-04. Conf: medium-high.

**H12 Failure** | HM, V
- "Tell me about a time you failed." [S2: 7 answers]
- Topic: "a project that failed and what you learned from it" [S10]; tip: "If a project missed its goal, explain what happened and what you changed afterward." [S8]
- Strong (inference): a real cost, your share of the blame in a sentence, the changed practice.
- Fails: humble-brag; blaming others.
- #refs: 3. Conf: medium.

**H13 Feedback received and given; working style** | HM, V
- "Tell me about feedback that was difficult to hear, and what you did with it." [S6]
- "Give me an example of a tough or critical piece of feedback you received." [S8]
- "What kind of team environment brings out your best work?" [S6] (screened for "whether you can name your own working-style friction")
- Derived: "Tell me about feedback you gave that was hard to give."
- Strong (inference): specific words you heard, behaviour changed, evidence it changed; for "given": directness with care.
- Fails: a fake weakness; defensiveness.
- #refs: 3. Conf: medium.

**H14 Mentoring and leading without authority; stakeholder alignment** | HM, V
- "Tell me about a time you led a cross-functional team." [S7 entry 2]
- "Describe changing a colleague's opinion from negative to positive" [S8]
- "Tell me about a time when you had to deal with conflicting priorities with your stakeholders and how you secured alignment with them." [S2]
- Staff-level framing reported: interviewers "focused on how they would handle staff-level situations, including breadth, timelines, delegation, status, and delivery" [S3, Sierra L6, Jun 2026]
- Zapier: managers must show "they led their teams' AI adoption, not just that they use AI personally" [S21]
- Strong (inference): influence by written proposal, prototype or data rather than rank; named people helped and how they grew.
- Fails: "I told them"; no mentee outcome.
- #refs: 5. Conf: medium.

**H15 Learning something fast** | HM, V
- No verbatim question; intent: Perplexity "learning with high sample efficiency" [S15]; OpenAI "show they can ramp up quickly in a new domain" [S13]; Zapier "slope over snapshot" [S21]; Vercel posting line "A track record of moving into new technologies, domains, or roles" (in the Vercel bank, V3).
- Derived prompt: "What is the last thing you learned from zero? How long did it take and how did you know you had it?"
- Strong (inference): dated example with an artefact (a built system, a test suite), method (primary sources, small experiments), and a transfer to work.
- Fails: "I read the docs".
- #refs: 0 verbatim, 4 intent. Conf: low.

**H16 Cross-functional work (research, ops, product)** | HM, V
- "Tell me about a time you led a cross-functional team." [S7 entry 2, Anthropic staff infra] (the earlier S6 attribution of "Describe an experience working in a cross-functional team" was not found on S6 and is removed)
- "How would you explain a technical concept to a non-technical person?" [S2]
- OpenAI loop includes a "cross-functional behavioral" round [S14 entry 4]; Perplexity's non-technical round is "with a manager or cross-functional collaborator" [S15].
- Derived for Mercor: "How would you work with a researcher who defines what a good task is and an operations team that supplies experts?"
- Strong (inference): translate a vague quality bar into a testable check; agree acceptance criteria; handle disagreement about definitions.
- Fails: treat other functions as ticket sources.
- #refs: 4. Conf: medium.

### 4.4 AI fluency and agent judgement

**H17 How you use AI tools day to day (Claude Code, Cursor)** | A, HM
- First-hand verbatim HM questions: none found. What is on record is how loops assess it:
  - Sierra's review stage examines "how the candidate used AI" and "technical judgment (data model, abstractions, extensibility)" [S1].
  - DigitalOcean scored "what to scaffold versus write by hand", "how candidates prompted the AI", "what they verified versus trusted", "how they handled AI output that didn't work" [S24].
  - Perplexity: "Ineffective AI use, weak direction, or failing to account for codebase details will result in a negative assessment" [S16].
  - Shopify: candidates "are asked to assess AI-generated code and identify its problems"; "I want you to use it, 90-95%" [S22].
  - Zapier: observed skills tests watch "how they prompt, push back, and iterate" [S21].
  - Applied Intuition: AI is "just the medium" [S20]. Coinbase scores "AI fluency signals" across rounds (via HN summary, original 403) [S32].
  - An AI-estimated bank (low, S37) models: "Tell me about a time an AI coding agent gave you a wrong change that looked right..."
- Verbatim at Mercor (added by verifier; PracHub, recruiter round May 2026, medium): "How do you use AI day to day?" with follow-ups on what it looks like "for on-call automation, for code review, for design discussions, respectively, and which tools you use". This is the only first-hand HM-side AI-use question found; it was in the agent-questions file, not in this one.
  - Elicit's head of government partnerships (hiring-side post, Mar 30 2026, S38 = https://elicit.com/blog/engineering-interviews-in-the-era-of-agents, read in full 2026-12-18, high): "All of our engineers now spend most of their day steering teams of agents"; scored attributes: prioritisation, decision quality, spotting risk, "steering, not just prompting", productive workflow (several agents at once, with a method to track them), code quality ("AI slop" is a red flag); values and culture, product sense, system design stay AI-free.
- Derived prompts: "Walk me through how you used a coding agent on a real task last week: what you gave it, what you refused to give it, how you checked its diff."; "What did the agent get wrong that your tests did not catch?"; "What would you never delegate to an agent?"; "How do you control token cost?"
- Dissent that matters: one Anthropic candidate reports a loop with humans only and "nothing was on the topic how do you work with LLMs" [S32 comment]; Anthropic live interviews allow no AI [S9]; Cursor's first screen and Convex's coding rounds are no-AI [S17, S23]. So the family depends on the round.
- Screens for: judgment over speed; Zapier "Capable" = AI embedded in core work with repeatable systems and measurable impact; "Unacceptable" = light assists in an unchanged workflow [S21]; accountability ("you can delegate the work, but not the accountability").
- Strong answer must contain (inference): a repeatable workflow (spec, plan, agent run, tests and CI gate, read the diff);
  two named failure modes you caught (invented API, a test weakened to pass, scope creep, silently swallowed errors);
  what stays human (security boundaries, migrations, architecture choice, anything you cannot review); how the workflow
  changed over months (the "slope"); cost awareness.
- Fails: "I use it for everything" with no checks; "I do not trust it"; productivity claims without evidence.
- #refs: 7 hiring-side statements (Sierra, DigitalOcean, Perplexity, Shopify/PE survey, Zapier, Applied Intuition, Coinbase), 0 first-hand HM reports. Last seen 2026-06 to 2026-08. Conf: medium.

**H18 Experience shipping LLM or agent features; answering honestly when it is small** | HM, R
- "Tell me about a time you worked on a GenAI project." / "Tell me about a project where you have used GenAI." [S36: LangChain FDE and Amazon, 2 interviews]. The LangChain report: conversation began with "background, customers, and AI projects", then agents, evaluation, observability, customer adoption.
- "Tell me about a task you took away from an agent and gave back to ordinary code." [S29, low]; "What could your last agent write to, and who approved that list?" [S29, low]
- "Agent building exercise from scratch, using existing tools" [S7 entry 7]; Sierra take-home "build an agent chatbot" [S5].
- Hiring side on thin experience: "You don't need experience building AI products" [S15]; Cursor "would much rather hire those people and then teach them on the job" [S17]; a recruiter vendor says a backend engineer with no agent experience is "often yes", "especially for engineers who have built payment or booking systems" [S29, low].
- Strong answer must contain (inference): the scope stated plainly (production versus personal, users, volume); what was built; how you evaluated it (a test set, a rubric, a judge and its limits); one failure and the fix; then a bridge: backend skills that map (idempotency, retries, backpressure, observability) to agent failure modes.
- Fails: inflating a demo into production; no eval story; naming frameworks instead of mechanisms.
- #refs: 5. Conf: medium.

**H19 Opinions and judgment on agents** | HM, F, A
- "Explain how RAG works." [S2]; "Design an AI agent for a streaming service." [S2]
- "What are the ethical risks of deploying agentic AI systems in high-stakes environments?" [S6]
- Evals, from a hiring manager: "How did you collect the initial evaluation data and build the eval harness?"; "How did you measure model performance over time, as it was retrained or updated?"; "When model performance breached predefined thresholds, how did you respond?" [S25]
- Agent reliability, from a staffing vendor (low): "How does your agent know it is finished?"; "The server restarts at step fourteen of twenty. What happens to the task?"; "Which MCP servers would you refuse to install, and why?"; "Your agent reads customer email. Walk me through how a stranger's email could get it to send our data somewhere." [S29]
- Derived (the bank's required sub-families, no verbatim report): when not to use an agent; what makes agents unreliable; how to evaluate one; build versus buy; which model and why; where the field is in 12 months; what you read. For "what you read": OpenAI tells candidates to read "the OpenAI Charter, research publications, and blog posts that interest you" [S13].
- Screens for: judgment about failure, not vocabulary: Sierra "system understanding" and the "path to production" [S1]; Perplexity "managing complexity", "principled tradeoffs" [S15].
- Strong answer must contain (inference + S25, S29): a failure taxonomy (wrong tool choice, bad arguments, loops, context loss, prompt injection, partial side effects); deterministic code where the step is deterministic; idempotent tools and a durable run state; stop conditions (step, time, cost, no-progress); evals before scale with a golden set and a judge you have checked against humans; a position on build versus buy with a cost.
- Fails: framework names; "just use a bigger model"; no number; no failure example.
- #refs: 3 non-vendor (Sierra, Anthropic, Eugene Yan) + 1 vendor. Conf: medium-low for prompts, medium for criteria.

**H20 Product and customer sense** | HM, F
- "Would you ship a feature that costs customers more but increases company revenue? How would you decide?" [S6]
- Sierra's onsite begins with the candidate leading "a working session to define a product in their own domain" [S1]; Hex runs "a product design interview" [S26]; the LangChain FDE report opens on "customers" [S36].
- Derived for Mercor: "Who is the customer of a coding-task pipeline and how would you know its output is good?"
- Screens for: product sense [S1], "product-mindedness" [S26].
- Strong (inference): user, problem, metric, trade-off, then the cheapest test; for Mercor, name the customer (a lab team), its acceptance signal and the cost of a bad batch.
- Fails: feature lists; no metric.
- #refs: 4. Conf: medium-low.

**H21 Ethics and safety of the company's product** | V, F
- "What are the ethical risks of deploying agentic AI systems in high-stakes environments?"; "How do you keep users' data safe and private when building AI systems?" [S6]
- Culture round reported as unusually probing: interviewers "warned that some questions might be uncomfortable" [S7 entry 4]; the values round was run "by nontechnical interviewers who probed how the candidate felt" [S7 entry 1]; paraphrased: whether you would accept the company's stock falling to zero for its mission, and moral dilemmas from your own work [S8].
- Derived for Mercor (no report): "Mercor pays experts per task; what would you want to know about how contractors are classified and paid?" (contractor classification suits are in `company.md`).
- Strong (inference): a mechanism (least privilege, data minimisation, human approval for irreversible actions, audit logs), a view and a counter-view; balanced critique, because "uncritical enthusiasm and blanket criticism both read poorly" [S6].
- Fails: slogans; either pure praise or pure criticism.
- #refs: 1 company (Anthropic) with 3 sources. Extending it to Mercor is inference. Conf: medium for Anthropic, low elsewhere.

**H22 Values and culture fit** | V
- "Which of Anthropic's values matters most to you, and how do you interpret it?" [S6]
- "What kind of team environment brings out your best work?" [S6]
- Hiring-side traits: low ego, generalist, empiricist [S11]; "Review the mission and values before applying" [S15]; "explain why you want the role, including unsettled questions" [S8].
- Strong (inference): a value, a story where you acted on it at cost, and a point where you push back.
- Fails: reciting the values page.
- #refs: 3. Conf: medium.

**H23 Career goals, level and team fit** | HM, R
- "Experiences and goals interview (run by a manager or above)" [S6]; a later "experiences/goals round" [S7 entry 4]
- "Can you walk me through your background and what kind of role placement made sense?" [S14 entry 1]
- Team matching: "The hiring manager describes potential teams and tries to find the right fit" [S15].
- Derived: "What scope do you want in two years: deeper technical ownership or leading people? What level are you targeting?"
- Strong (inference): senior-IC evidence (systems owned, incidents led, others mentored) matched to the posted title; a direction that fits the team; no title bargaining before you know the scope.
- Fails: "whatever the company needs"; mismatch with the posting.
- #refs: 4. Conf: medium.

**H24 Side projects and prototypes ("what have you built")** | HM, V
- No verbatim question. Hiring-side evidence: an Anthropic engineering manager now scans résumés and portfolios for "small prototypes ... that show taste, empathy, and principled thinking" [S12]; Cherny likes generalists [S11]; Hex praised a candidate's blog post on AI design patterns [S26]; Cursor wants "eagerness to experiment" [S17]; Perplexity's spike round asks for three of your own project proposals [S16].
- Verbatim (added by verifier): "Do you have any side projects of your own?" [Mercor recruiter round, PracHub, May 2026, medium]; Anthropic FDE prep advice: "Build a deployment artifact: Ship a production-style Claude workflow using MCP tooling, sub-agents, or agent skills" [S41].
- Derived: "What have you built on your own time and what did it teach you about agents?"
- Strong (inference): a working artefact, a link, the failure log, what you changed after real use.
- Fails: a tutorial clone; no users.
- #refs: 0 verbatim, 5 intent. Conf: low-medium.

### 4.5 The round formats around the questions

**H25 Founder or executive conversation** | F
- Perplexity: "Final interview: A founder or leader" [S15]; Decagon's founders interviewed every candidate until about 300 people [S28]; Zapier's touchpoint list ends with "an executive interview" [S21]; Cursor's on-site is with the team over two days [S17].
- No verbatim founder questions found. Derived: "What do you think we are getting wrong?"; "What would you do in the first 90 days?"
- Strong (inference): a view on the company's strategy and risks (for Mercor: lab customer concentration, labs in-sourcing, synthetic data replacing humans, contractor law), concise, with one sharp question back.
- Fails: reciting the website; asking only about perks.
- #refs: 4 statements, 0 verbatim. Conf: low-medium.

**H26 Present and defend your work (project presentation, build, demo)** | P, A
- Anthropic onsite lists "a technical project presentation" [S6]; "one-person technical presentation" [S7 entry 3]; Perplexity spike round ends with "You present your work" [S16].
- After a build, the panel asks (S20) "the decisions they made, and what they'd do differently"; (S24) "design choices, trade-offs, and what they would change with more time", then scale, business-constraint and traffic-spike hypotheticals; (S1) product flows, the "path to production" and how AI was used.
- Strong (inference): a cut-scope list stated up front; the data model; error and empty states; tests; clear labelling of what AI wrote and what you checked.
- Fails (S16, S26): a 15-hour submission to a 4-hour brief; ineffective AI direction; cannot explain the code.
- #refs: 6 (Anthropic, Perplexity, Applied Intuition, DigitalOcean, Sierra, Hex). Conf: high for format, medium for questions.

**H27 Interview integrity and AI use in the loop** | R
- Anthropic (page last updated 2025-07-10, verified): "No AI assistance unless we indicate otherwise" in live interviews; take-homes without Claude "unless we indicate otherwise"; "Be transparent about your AI use" [S9]. Perplexity: "cheating (including AI overlay tools, off-screen help, or substitutes) will be caught and can end a candidacy or employment" [S15]. OpenAI: policy "vary by interview"; "ask your recruiter if you're unsure" [S13]. 81% of surveyed Big Tech interviewers suspected AI cheating; re-asking a question later is one detector [S22].
- Prompt to ask the recruiter (derived): "Which rounds allow AI tools and which do not?"
- Strong: ask early, follow the rule exactly, disclose AI use when allowed.
- #refs: 4 official policies. Conf: high.

### 4.6 Families added by verifier (2026-12-18)

Added after a completeness pass from the side of a hiring manager, a recruiter, a founder and an agent-team engineer. Same
block format as above. Each has at least one read source; "derived" prompts are marked.

**H28 Difficult stakeholder, difficult conversation, pushing back** | HM, V, F (added by verifier)
- "Tell me about a time when you handled a difficult stakeholder." [S2, Aced Sierra Agent Engineer list: the first, "Hot" question, 107 answers; the most-answered behavioral question on that page]
- "Expect follow-ups on exactly how you handled difficult conversations with senior stakeholders, such as pushing back on an unrealistic timeline." [S39, OpenAI FDE behavioral round, Aced]
- "Tell me about a time when you had to deal with conflicting priorities with your stakeholders and how you secured alignment with them." [S2] (also in H14)
- Screens for: composure with senior or customer people, whether you push back with data and an alternative rather than refuse or give in; for Mercor, the stakeholders are lab researchers, operations and product (posting: "Drive XFN alignment").
- Strong answer must contain (inference): who the stakeholder was and what they wanted, what was unrealistic and the number that showed it, the alternative scope or date you offered, what they decided, the relationship afterwards.
- Fails: the stakeholder as a villain; silent compliance; no alternative offered.
- #refs: 2 (Sierra list by answer count, OpenAI FDE). Last seen 2026. Conf: medium.

**H29 Recruiter motivation screen: what are you looking for, why now, where are you based** | R (added by verifier)
- "What type of roles are you looking for?" "What's motivating you to look for a new role right now?" "What companies have you worked for previously?" "What are your compensation expectations, and where are you based?" [S6, recruiter-screen list, read]
- "Walk me through your background and why this role fits." [S39, OpenAI FDE recruiter screen]
- Screens for: fit between your stated direction and this role, urgency and competing processes, logistics (S6: "Your location, relocation flexibility, and compensation expectations").
- Strong answer must contain (inference): one sentence on the kind of work you want (systems that build and verify agent work, backend depth), one reason that is pull not push, location and relocation stated as facts, compensation by asking the band first (R1), visa status stated plainly (R8).
- Fails: "open to anything"; contradicting the posting; money before the work.
- #refs: 2 (Anthropic, OpenAI FDE). Conf: medium.

**H30 Explaining technical work to a customer or non-technical person** | HM, R, V (added by verifier)
- "Explain this project to someone with no technical background." [S40, Cognition FDE]
- "How would you explain a technical concept to a non-technical person?" [S2, Sierra]
- OpenAI FDE interviewers "judge whether your answers sound friendly, patient, and action-oriented when you explain technical work to a customer" [S39]; Cognition's leadership one-on-ones "simulate the range of customers you'd meet, from a deeply engaged executive to one who's barely involved" [S40].
- Screens for: translation without loss, tone, adjusting to the listener. For Mercor: explaining a failed batch or a flaky verifier to a lab researcher or an operations lead.
- Strong answer must contain (inference): one concrete analogy that is accurate, what the listener must decide, the risk in plain words, a number; then the technical version on request.
- Fails: jargon; condescension; no decision for the listener.
- #refs: 3. Conf: medium.

**H31 Does AI fit this problem at all? Justifying an LLM, and the adoption story** | HM, A (added by verifier)
- "Why did you use machine learning or an LLM for this problem, and how did you know it fit?" "How did adoption go, and how long did it take to reach a production-ready solution?" "Walk me through your most significant project, and why you made the key technical decisions." [S41, Anthropic FDE hiring-manager round; the page says this round "tests judgment about when AI fits a problem at all"]
- "Tell me about a task you took away from an agent and gave back to ordinary code." [S29, low]
- Screens for: judgment, not enthusiasm; the baseline you beat; cost and failure handling.
- Strong answer must contain (inference): the non-AI baseline and its measured limit, the metric the LLM or agent had to beat, the eval that showed it, the cost and latency, the fallback when the model is wrong, how users or teammates adopted it and how long.
- Fails: "LLMs are better at everything"; no baseline; no adoption evidence.
- #refs: 1 reported (aggregator) + 1 vendor. Conf: medium-low.

**H32 Strengths, weaknesses, how others describe you, working-style friction** | R, HM (added by verifier)
- "What personal weaknesses have caused you problems in your career and what have you done to overcome them?" [S42, Scale AI Engineering Manager, Prepfully, date not shown; low-medium]
- "They'll also ask you to describe your own working style, including the parts of it that create friction." [S6, experiences-and-goals round]; "What kind of team environment brings out your best work?" [S6]
- "If I spoke with your manager what would he/she tell me about you" appears in a Blind post that appeared only in search results (**not read**, unverified).
- Screens for: self-awareness (S6: "Whether you can name what you need from a team and where you create friction").
- Strong answer must contain (inference): a real weakness that is not central to the job, evidence it is managed (a habit, a tool), and a sentence your manager would agree with.
- Fails: a disguised strength; "perfectionist"; a weakness that disqualifies (debugging, review).
- #refs: 2 reported + 1 unread. Conf: low-medium.

**H33 Leading others' AI adoption; steering several agents at once** | HM (senior) (added by verifier)
- Zapier asks managers to show "they led their teams' AI adoption, not just that they use AI personally" [S21]; Elicit scores "productive workflow: ... multiple agents running concurrently ... a method to keep track of everything" [S38].
- Derived prompts (no report): "How would you get a skeptical teammate to trust agent-written pull requests?"; "How do you review a 3,000-line agent diff?"; "What guardrails did you put around agents for a team?"
- Strong answer must contain (inference): a policy others could follow (tests and CI gates as the contract, small diffs, who reviews, what is banned), one adoption story with before and after numbers, how you handled the skeptic.
- Fails: personal productivity claims only; "everyone should use it".
- #refs: 2 hiring-side statements, 0 reported prompts. Conf: low-medium.

**H34 Handling confidential customer data and benchmark secrecy** | V, HM (added by verifier, derived)
- Reported neighbours: "How do you keep users' data safe and private when building AI systems?" [S6, Anthropic values round]; Anthropic FDE solution design includes "security and compliance for a regulated customer like a government contractor" [S41].
- Derived for Mercor (no report): "A lab's unreleased benchmark tasks must stay secret from other labs and from contractors. What would you build and what would you refuse to do?"
- Strong answer must contain (inference): per-customer isolation (data, keys, queues), least privilege for experts, audit logs, no cross-customer reuse, what to do on a suspected leak.
- Fails: "we trust our people"; no mechanism.
- #refs: 2 neighbours, 0 reported for Mercor. Conf: low.

**H35 Interviewing and hiring others; raising the bar** | HM, F (added by verifier, derived)
- Evidence is on the hiring side only: Eugene Yan on what a manager screens for [S25]; Decagon founders interviewed every candidate and later used "inner circle" bar-raisers [S28]. No reported candidate question found.
- Derived: "What do you look for when you interview an engineer?"; "How would you assess whether someone can build agent systems?"
- Strong answer must contain (inference): signals you test (reasoning about failure, evidence of ownership), an exercise you would use, how you calibrate across interviewers.
- Fails: trivia lists; only algorithm questions.
- #refs: 0 reported. Conf: low. Only likely at senior level (posting: 3-7+ years, "set the technical direction").

**Added to existing families (verifier):** H18 gets one derived prompt for an honest gap: "You have not trained models; why are you credible next to research partners on RL and evaluation data?" (answer: you own the verification and pipeline side; learn the vocabulary, see the agent-questions bank X27.) H16 gets the OpenAI FDE point that behavioral rounds weigh "conflict, ownership, and cross-functional work" [S39].

## 5. HR and recruiter screens at startups: equity, runway, in-person, trials, references, visa

What a recruiter at an AI startup does in the first call is documented mainly by OpenAI (S13: intro call with "a recruiter
or the hiring manager" about "experience, motivations, and goals"; references may be requested after the final interviews;
decision within a week) and by candidate reports (S6: 15-30 minute recruiter call "plus 1-2 follow-ups on compensation and
onsite prep"). The sub-families below are what the recruiter asks you and what you must ask them.

**R1 Compensation expectations** (recruiter asks)
- Verbatim (added by verifier, S6 = Aced Anthropic guide, recruiter-screen list, read 2026-12-18): "What are your compensation expectations, and where are you based?" The same list: "What type of roles are you looking for?" "What companies have you worked for previously?" S6 also says the recruiter checks "Your location, relocation flexibility, and compensation expectations". The Levels.fyi, interviewing.io, Exec.com and Wellfound negotiation pages were seen only as search results and are **not read**; do not cite them.
- Inference: expect "What are your compensation expectations?" in the first call. A defensible answer is to ask for the
  band for the level first, state a total-compensation range only after, and say that base, equity and refresh
  structure matter. A candidate should know the band from the posting (the Mercor posting gives ranges; see `official_jd.md`).
- Conf: medium for the question (one read list), low for the advice (inference).

**R2 Equity and startup-health questions** (you ask; the recruiter may refer you to the founder)
Verbatim from Holloway's candidate guide [S31], useful because it states what each answer reveals:
- "What percentage of the company do the shares represent?" and "What set of shares was used to compute that percentage? Is it outstanding shares or fully diluted?"
- "What convertible securities are outstanding (convertible notes, SAFEs, or warrants)," and "how much dilution can I expect from their conversion?"
- "What did the last round value the company at?"; "What is the most recent 409A valuation? When was it done, and will it be done again soon?"
- "What exit valuation will need to be achieved before common stock has positive value"; "What is the aggregate liquidation preference on top of the preferred stock?"
- "Do you allow early exercise of my options?"; "Am I required to exercise my options within 90 days after I leave or am terminated?"; "Does the company extend the exercise window of the options of employees that depart?"
- "Are all employees on the same vesting schedule?"; "Is there any acceleration of my vesting if the company is acquired?"; "Do you have a policy regarding follow-on stock grants?"; "Does the company have any repurchase right to vested shares?"
- Business health: "How much money has the company raised (including in how many rounds, and when)?"; "Will the company likely raise more capital soon?"; "How long will the company's current funding last?"; "What is the hiring plan?"; "What is the revenue now, if any? What are the revenue goals/projections?"
- Mercor-specific (inference): the posting says "profitable", "$750 million Series D at a $20 billion valuation"; do not ask these as
  accusations. Ask which round the equity is priced against, whether employee tender offers have happened, and what
  the exercise window is. Facts on rounds and tenders belong to `company.md`; verify there.
- Fact limit: S31 is a publisher's guide, not a legal source. Whether a recruiter can answer (many cannot; some answers sit with the founder or counsel) varies.

**R3 Runway, profitability, customer concentration**
- Holloway: "How long will the company's current funding last?" [S31]. For a company that says it is profitable: ask whether profit is on a cash basis, what share of revenue the top customers are, and how long contracts run (inference; Mercor customer concentration is a `company.md` item).
- Conf: medium for the question list, low for any Mercor-specific answer.

**R4 In-person policy and relocation** 
- Evidence on how loops treat location: OpenAI finals "virtual by default, or you can interview onsite in San Francisco" [S13]; Cursor's on-site is two days with the team [S17]. Mercor's posting is on site five days in San Francisco (`official_jd.md`).
- Ask: stated policy and exceptions; whether relocation support exists and in what form; whether a start date after relocation is acceptable; whether the five days include events and on-call.
- Conf: medium for loop facts, nothing read on relocation packages.

**R5 Work trials, paid projects, contract-to-hire**
- Cursor candidate (Blind, 2025-09-30): a "2-day unpaid 'work trial'", with agreement language on ownership of IP produced during the trial, and a cited California DLSE manual rule that unpaid trial time is allowed only if "there is no productivity derived from the work performed" (the poster is not a lawyer) [S18]. Cursor's L3 report: an "8 to 9 hour remote onsite" building a feature in part of a codebase [S19]. Linear pays candidates to work on a real project for several days [S22]. Perplexity reimburses "up to $750 in technical costs" for its 9-hour spike [S16].
- Ask the recruiter: is any trial paid; who owns the output; is there an NDA or IP assignment before the trial; is the role W-2 full time from day one (Mercor's marketplace business runs on contractors; do not assume).
- Conf: high for the reported facts (S16, S18), medium for the pattern.

**R6 References and background checks**
- OpenAI: "Recruiters may ask for references" after the final interviews [S13]. F1Jobs lists as a red flag "reluctance to provide an offer letter before you resign" [S35].
- Anthropic (S6, read, medium): "Anthropic treats references as a real part of the evaluation and may request them early, sometimes before your technical rounds", including "a former manager and a close coworker". Added by verifier: references can come before the offer and before the technical rounds, so tell your current manager situation early.
- Search results on timing (before or after the offer, formal versus back-channel references, "some candidates may ask that you don't get in touch with their current supervisor") came from Gem, Fonzi and Indeed pages that were **not read**; treat as unverified.
- Practical (inference): have two to three references who saw your recent work; tell the recruiter early if the current manager must not be contacted; ask whether the background check is a third-party vendor and what it covers.
- Conf: low.

**R7 Non-competes, IP assignment, moonlighting** 
- Statute text read by the verifier 2026-12-18 (https://california.public.law/codes/ca_bus_and_prof_code_section_16600 and https://california.public.law/codes/ca_lab_section_2870, a mirror of the code, medium-high): Business and Professions Code 16600, "every contract by which anyone is restrained from engaging in a lawful profession, trade, or business of any kind is to that extent void", read broadly to void employment non-competes. Labor Code 2870: an agreement to assign inventions does not apply to one developed "entirely on his or her own time without using the employer's equipment, supplies, facilities, or trade secret information", except inventions that relate to the employer's business or its actual or anticipated research and development, or that result from work for the employer. Practical consequence (inference, not legal advice): Chi's two side systems are probably outside the carve-out only if they do not relate to Mercor's business (a system that builds and checks agent tasks may be close to it), so list them as prior inventions in the agreement and ask counsel. Which law governs depends on the contract and where Chi works; California law is only the default assumption for a San Francisco role.
- Conf: medium for the two statutes, low for how they apply to Chi.

**R8 Visa and sponsorship**
- Reported advice [S35, F1Jobs editorial, 2026-05-30; low-medium]: check the employer's DOL LCA history for prior filings, titles and wage levels; the USCIS Employer Data Hub approval rate; legal entity in good standing; ask "Who is the immigration law firm you work with for H-1B petitions?"; "Has your immigration attorney reviewed your financials to confirm you meet the ability-to-pay requirements for H-1B?"; "When would you file my H-1B petition, and would it be via the April lottery or as a cap-exempt petition?"; "Does the company have a policy on sponsoring PERM/green card applications for employees?" Red flags: "pressure to sign before visa details are discussed", vague answers about counsel, demands that the candidate pay petition costs.
- For a candidate already on H-1B the right version is a transfer: state status first, then ask whether the company has filed transfers and how fast it can file (search-result guidance, not read). Whether Mercor has LCA filings is a `company.md` item (H-1B LCA data sites).
- Conf: low-medium.

**R9 Other processes and timeline**
- Reported (S7, Anthropic report, read): the recruiter "fast-tracked me because I already had other offers and got me through the rest of the loop in about a week", so naming real competing processes can speed a loop (inference: only if true and specific). Reported: OpenAI decision "within one week of the final interviews" [S13]; Perplexity decision "usually within a week of the onsite" [S15]. Recruiters ask what else you are interviewing for; the honest answer is names and stages without leverage games (inference).
- Conf: medium.

## 6. The candidate's questions

Asking is itself scored (Eugene Yan's "empathy that's only performed" red flag [S25] and the Perplexity expectation of
"hard skills and soft skills" [S15] imply it; the rest is inference). Reasoning attached to each question is mine unless
cited.

To the **recruiter** (process, comp, logistics):
1. "What is the loop from here, who are the interviewers, and which rounds allow AI tools?" (S9, S13, S15 say policies vary by round.)
2. "What level is this role scoped at, and what is the band for it?"
3. "Is the role W-2 full time from day one? Is there any trial period or paid trial?" (S18)
4. "What is the in-person policy and what support exists for relocation?"
5. "Has the company filed H-1B transfers, and who is the immigration counsel?" (S35)
6. "What is the equity structure: type, vesting and cliff, exercise window, acceleration, tender history?" (S31)
7. "When will you decide, and what do you need from me?" (S13: one week is the benchmark)

To the **hiring manager** (team, work, evaluation):
1. "What does this team own end to end, and what does it depend on?" (derived)
2. "What would a strong first 30, 60 and 90 days look like?" (derived)
3. "How do you decide something is good enough to ship to a customer?" (maps to H10)
4. "What was the last production incident, and what changed after it?" (maps to H08; the posting names on-call and RCCA)
5. "How do you measure that the system's output is good: what is the eval and who owns it?" (mirrors S25's evals questions)
6. "How do engineers here use coding agents, and how is the result reviewed?" (maps to H17; Coinbase and Shopify name this as the limiting factor, S22, S32)
7. "What are the on-call load and the paging rate now?"
8. "What kind of engineer struggled here and why?" (derived)
9. "What is the hardest unsolved problem on the team?"
10. "How are research, operations and engineering decisions split, and who has the last word?" (maps to H16)

To a **founder or executive** (strategy, survival, risk):
1. "Where does the company make money: which customers are what share of revenue, and how long are the contracts?" (R3)
2. "What is the plan if frontier labs in-source this kind of data or generate it synthetically?" (Mercor-specific, derived; see `industry.md`)
3. "What would make you wrong about this strategy in twelve months?"
4. "How do you see contractor classification and pay evolving as the expert network grows?" (derived; see `company.md`)
5. "What is the default-alive position: do you reach profit without another raise?" (PostHog's founder-side "default alive" theme is listed on its page but the question list itself was in a video not read, S-not-read)
6. "Why do the best people leave, and why do they stay?"

Evidence limit: no first-hand list of "questions candidates asked that impressed" was found; PostHog's article gives topics only (product-market fit, survival, proactive problem-solving, engineering's role, culture red flags, founder motivation) and its list is in a video that was not read.

## 7. Frequency-ranked families

Ranking = number of independent reports and hiring-side statements, then recency, then how confidently the question
exists as asked. Counts are floors (paywalls hide questions). "V" = verbatim reports, "I" = intent statements only.

| Rank | Family | V | I | Companies | Last seen | Notes |
|---|---|---|---|---|---|---|
| 1 | H03 Why this company / team | 13 | 3 | Anthropic, OpenAI, Sierra, Cursor | 2026-10 | asked in recruiter, HM and values rounds |
| 2 | H06 Project deep dive | 10+ | 4 | Anthropic, OpenAI, Sierra, Perplexity, Convex, Eugene Yan | 2026 | the HM round at Anthropic and Perplexity |
| 3 | H01 Pitch and résumé walk | 7 | 1 | Anthropic, Sierra, OpenAI | 2026-10 | |
| 4 | H11 Conflict / disagreement | 7 | 1 | Anthropic, OpenAI, Sierra | 2026-04 | |
| 5 | H17 AI tools day to day (AI-fluency) | 0 | 7 | Sierra, Perplexity, Zapier, DigitalOcean, Applied Intuition, Coinbase, Shopify | 2026-08 | the fastest-growing family; round-dependent |
| 6 | H13 Feedback | 5 | 1 | Anthropic | 2026 | |
| 7 | H09 Ownership / ambiguity / beyond the job | 2 | 3 | Anthropic, Sierra, Perplexity | 2026-01 | |
| 8 | H14 Leading without authority / stakeholders | 3 | 2 | Anthropic, Sierra, OpenAI | 2026-06 | |
| 9 | H07 Decision you would redo | 4 | 2 | Anthropic, Convex, Eugene Yan | 2026 | |
| 10 | H12 Failure | 1 | 2 | Sierra, Anthropic | 2026 | |
| 11 | H16 Cross-functional | 2 | 2 | Anthropic, OpenAI, Sierra, Perplexity | 2026 | |
| 12 | H02 Why leaving | 2 | 0 | Sierra, Anthropic | 2026-10 | |
| 13 | H18 LLM / agent shipping experience | 4 | 3 | LangChain, Anthropic, Sierra | 2026 | answering honestly |
| 14 | H19 Opinions / judgment on agents | 7 (+4 vendor) | 3 | Sierra, Anthropic, Eugene Yan (+vendor) | 2026 | many technical questions overlap with section E |
| 15 | H23 Career goals / level | 1 | 3 | Anthropic, OpenAI, Perplexity | 2026 | |
| 16 | H08 Hardest bug / incident | 2 | 2 | OpenAI, Anthropic | 2026 | names are rare in reports, central in this JD |
| 17 | H26 Present and defend | 0 | 6 | Anthropic, Perplexity, DigitalOcean, Applied Intuition, Sierra | 2026-06 | |
| 18 | H21 Ethics / safety of product | 3 | 2 | Anthropic only | 2026 | |
| 19 | H20 Product / customer sense | 1 | 4 | Anthropic, Sierra, Hex, LangChain | 2026 | |
| 20 | H22 Values / culture | 2 | 3 | Anthropic, Perplexity, Cherny | 2026-06 | |
| 21 | H05 Intensity / in-person / startup | 0 | 4 | Cursor, Perplexity, OpenAI | 2025-09 | |
| 22 | H25 Founder / exec | 0 | 4 | Perplexity, Decagon, Zapier, Cursor | 2026 | |
| 23 | H24 Side projects / prototypes | 0 | 5 | Anthropic, Hex, Cursor, Perplexity | 2026-10 | |
| 24 | H27 AI use inside the loop | 0 | 4 | Anthropic, Perplexity, OpenAI | 2026 | policy, not a question |
| 25 | H10 Speed vs quality | 0 | 3 | Sierra, Hex, Coinbase | 2026 | |
| 26 | H15 Learning fast | 0 | 4 | Perplexity, OpenAI, Zapier | 2026 | |
| 27 | H04 Why AI / why agents now | 3 | 3 | OpenAI FDE, Mercor, Anthropic FDE, Perplexity, Cursor, Hex | 2026 | corrected by verifier: verbatim prompts exist (S39, Mercor recruiter round) |
| 28 | H28 Difficult stakeholder | 2 | 0 | Sierra (107 answers, the top question on its list), OpenAI FDE | 2026 | added by verifier; by answer count it would rank about 3rd |
| 29 | H29 Recruiter motivation screen | 2 | 0 | Anthropic, OpenAI FDE | 2026 | added by verifier |
| 30 | H30 Explaining to customers | 3 | 0 | Cognition, OpenAI FDE, Sierra | 2026 | added by verifier |
| 31 | H31 Does AI fit; adoption story | 1 | 1 | Anthropic FDE, KORE1 | 2026 | added by verifier |
| 32 | H32 Strengths / weaknesses | 2 | 1 unread | Scale AI EM, Anthropic | 2026 | added by verifier; low |
| 33 | H33 Leading AI adoption | 0 | 2 | Zapier, Elicit | 2026 | added by verifier; derived prompts |
| 34 | H34 Confidential data | 0 | 2 | Anthropic | 2026 | added by verifier; derived |
| 35 | H35 Interviewing others | 0 | 0 | none | | added by verifier; derived; senior only |

Top ~6 families (H03, H06, H01, H11, H17, H13) cover most reported verbatim items; with the verifier's additions H28 (difficult stakeholder, 107 Aced answers at Sierra) belongs in that top group, and Mercor's own recruiter round (section 3 correction) asked H01, H03, H06, H17 and H24 prompts. Derived from my own counts; recount
if more reports are added.

Prep order suggested by the above for a 20-minute HM call (inference): H01 + H03 (the call's first ten minutes), H06
(one rehearsed project with numbers), H17/H18 (your AI-tool workflow and honest scope), H05/H24 (intensity, side
systems), then the candidate's questions.

## 8. What is in the Vercel bank and what this file adds

The Vercel bank (`research/companies/vercel/catalog/CATALOG.md`) holds one HM-side family, V3 ("Values, project deep dive,
hiring-manager and executive chats"; 3 refs, medium on existence, low on content). This file adds: H01-H05 (opening and
motivation, with 13 reported "why us" prompts), H07-H16 (the behavioral core with verbatim Anthropic, OpenAI and
Sierra prompts), H17-H19 and H24 (AI fluency, honesty about thin LLM experience, agent judgement, side projects),
H20-H22 (product, ethics, values), H25-H27 (founder, defend-your-work, AI-use policy), R1-R9 (HR) and section 6 (what to
ask). Overlap with V3: H06 and H25.

## 9. The target posting's own lines as HM-call prompts

The posting (`official_jd.md`, "Software Engineer, Applied AI - Systems", published 2026-11-09, $220K-$500K plus equity,
on site, 3-7+ years) writes the stories it wants in the About-the-Role text. Each is an H06 / H08 story to prepare
(inference: the hiring manager wrote this text, so these are the likeliest probes):

| Posting line | Family | Story to have ready |
|---|---|---|
| "handled the schema migration that couldn't take downtime" | H06, H08 | expand-migrate-contract, backfill, dual writes, rollback |
| "found the query that fell over at 10x traffic" | H08 | plan, index, the number before and after |
| "designed the retry logic that made a flaky dependency invisible to users" | H06, H19 | idempotency keys, backoff, budgets |
| "build a system that recover when things break" | H08 | failure recovery in a pipeline, replay |
| "a track record of owning architecture across multiple teams and of decisions that aged well" | H06, H07, H14 | one decision, two years later, still right, and one that was not |
| "take a problem that's roughly scoped, ambiguous, make the design calls ... the scoping is part of the job" | H09, H10 | a problem that arrived undefined and what you chose not to build |
| "Participate in on-call ... debug production incidents, and write up what you learn in RCCA" | H08 | one RCA with a systemic fix |
| "Drive XFN alignment ... product, operations, and research partners" | H14, H16 | a disagreement about definitions of "good" settled with data |
| "set latency, error, cost budgets you actually hold to"; "Agent token and cost attribution" | H06, H19 | a budget you held and the metric |
| "the bleeding edge and open ended Agentic systems" | H17, H18, H19 | your honest agent and AI-tool experience (H18) |
| "We work in person five days a week" | H05 | evidence, not a promise |
| "take ownership, exercise sound judgment, and hold themselves to an exceptionally high standard" | H09, H22 | one story where you held a standard at a cost |

## 10. Gaps and what could not be reached

Verifier note (2026-12-18): the sampling of prompts against their pages is logged in `research/companies/mercor/verify/question-banks.md`. Five prompts attributed to S6 or S2 were not on those pages and were removed. Still unread: Glassdoor, Blind (except via search results), Reddit, the Coinbase original post (403; the quote was confirmed through a repost), Levels.fyi and other compensation pages, any Mercor hiring-manager report.

- **No first-hand HM transcript at an agent company.** Everything reported is a question string, mostly from Aced
  (user-submitted) entries with 3-4 questions visible per report and the rest paywalled. No hiring manager's own account of a
  specific HM call (what they asked, what they scored) was found except Eugene Yan (ML hiring), Convex, Hex, Perplexity and
  Sierra's descriptions of their loops.
- **Glassdoor** (Anthropic, Mercor, Sierra, Decagon, Perplexity, Scale, Cursor): 403 on every fetch. Search snippets suggested
  Anthropic HM-call content about "how to balance product velocity, reliability, and safety in an AI system" and
  production-incident follow-ups, and Perplexity HM calls that were "a quick call just asking why you wanted to work at
  Perplexity + for the role". These are **unread** and not used as evidence.
- **Coinbase's own post** (the best hiring-side AI-fluency description found): 403 behind a challenge; only an HN summary was read.
- **Anthropic HM-round first-hand text**: S7 gives six or seven sets of 3-4 visible questions; S6 is a compiled list whose per-question provenance is not stated.
- **Reddit, Blind (beyond one post), 1point3acres, LeetCode Discuss, Medium**: not read (login walls, refusals or not attempted).
  Chinese-language agent-interview reports (the Vercel bank's N-series) were not re-searched here.
- **Mercor**: no first-hand report of an HM intro call; one recruiter-round report exists (see section 3 correction). S33 is low-confidence, S34 is one report.
- **Cognition, Harvey, Glean, Replit, Decagon engineering, Notion, Ramp, Scale, Surge**: no first-hand HM-round content read.
  Ramp and Decagon pages were search results only; Cognition's loop (techinterview.org) was a search result only.
- **Compensation and reference-check advice** (Levels.fyi, Exec.com, Gem, Fonzi, Indeed, Carta, Wellfound): search results only; not read.
- **YC and Boris Cherny's "candidates upload Claude Code transcripts" experiment**: appeared in a third-party note
  (traces.com) as a search result; not read, unconfirmed.
- **Rieseberg's original blog post** ("Hunger beats tenure", 2026-10-27): not read; TNW and The Decoder were read.
- **"Why agents / why AI now" and "speed versus quality"**: no verbatim reports; the prompts are derived and marked.
- **Non-compete and IP-assignment practice at these companies**: no source; background only.
- **Budget**: about 34 of the 60 web searches used, about 45 page fetches; 26 searches left unused because the remaining gaps are behind logins (Glassdoor, 1point3acres, Reddit), not behind more queries.

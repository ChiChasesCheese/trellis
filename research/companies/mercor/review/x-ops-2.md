# x-ops part 2 review (leaves X25a, X25b, X26a, X26b, X26c, X22c, X22a, X22b, X22d)

On disk: 15 reported cards found, no unreported card newer than the unit file in these nodes. Writer made no in-place edits to existing cards (confirmed: none of the reported ids pre-existed).

## Coverage

| leaf point | card id |
|---|---|
| X25a 6 (launch failures: image, user, ownership, read-only root, capability, mount, launch check) | bagu-k8s-pod-5-launch-failures |
| X25a 4 link | src-case-4-missing-base-record, src-case-2-flag-population |
| X25b 1 (quota) | src-case-1-shared-storage-full |
| X25b 2 population | src-case-2-flag-population |
| X25b 3, 4, 5 | src-case-3-accepted-never-started, src-case-4-missing-base-record, src-case-5-false-outage |
| X26a 2, 8 | aie-same-model-agent-comparison |
| X26b 1, 2, 5, 6, 7 | aie-freeze-world-incident-eval |
| X26b 10 (six-step pipeline) | NOT TAUGHT: source returns 403 and the research never lists the steps; see still open |
| X26c 1, 2 | aie-grader-made-of-checks |
| X22c 1-7, 10 | delivery-vpc-drawn-once, delivery-vpc-who-may-talk |
| X22a 1, 2, 3, 9 | delivery-terraform-state-lock |
| X22a 4, 5 | delivery-terraform-split-states |
| X22a 6, 8, 10 | delivery-terraform-plan-in-pr |
| X22b 1, 2, 3 | k8s-large-cluster-limits-exam |
| X22d | none needed (all taught) |

## Findings

bagu-k8s-pod-5-launch-failures | wrong | Table row said exit code 126 or 127 plus `exec format error` for any "start command" failure, and the example (no `bash` in image, entrypoint script) claimed exit 127. A runtime that cannot exec the entrypoint reports `Reason: StartError` with the message in `Message`; 126/127 come from a shell running inside the container; `exec format error` is a log line, not an exit code | Rewrote the row (126 not executable, 127 not found, StartError for runtime exec failure, architecture mismatch shown by `exec format error`); replaced the example by a shell line `sh -c "check.sh && app"` whose script calls a missing `curl` (127, no app log)
bagu-k8s-pod-5-launch-failures | style | The old example read like one specific company incident | Replaced by the generic example above
delivery-terraform-state-lock | weak | No answer to the obvious follow-up "what if state is lost or corrupted" | Added one Staff bullet: versioning on the state store, roll back to the previous version
src-case-1..5 | unverified | Causes come from one-line summaries only; checked against the research line for X25: card claims stay within those summaries (400+ runs under own limit; enrollment hold accepted but not started; flag for whole org vs custom images; missing base record page refused; shared storage about an hour). No severities or durations are on the cards | kept; arithmetic 400 / 20 x 10 = 200 min rechecked
aie-same-model-agent-comparison | unverified | 0.79 vs 0.55, "mostly skills and integrations", five incidents one attempt, the quote "a direction, not a final measurement": all match the research row for the SRE post (verifier of the research re-read the post for other numbers; this row's numbers are in the same file). The research says one agent lacked an integration (PostHog); the card correctly names no side | kept; 1/32 = 0.03125, 6/32 = 0.1875, means 3.9/5 = 0.78 and 2.5/5 = 0.50 recomputed
aie-freeze-world-incident-eval | ok | Points 1, 2, 3, 5, 6, 7 match the research list; table of cut points is the writer's reasoning and says so only by being plausible, no claim of source | kept
aie-grader-made-of-checks | ok | (1+0+1)/3 = 0.667, /4 = 0.5, (1+0+1+1)/4 = 0.75 recomputed; example checks marked as examples | kept
delivery-vpc-who-may-talk | unverified | Stateless ACL, non-transitive peering, non-overlapping CIDR, gateway endpoint only for S3 and DynamoDB, interface endpoint = private IP in the subnet: all standard AWS behaviour I know to be correct | kept
delivery-vpc-drawn-once | ok | Public subnet = route to internet gateway, NAT gateway in a public subnet, one NAT per AZ | kept
delivery-terraform-split-states / plan-in-pr | unverified | Layout, saved-plan apply, lock file, prevent_destroy, `-lock-timeout` are standard Terraform practice; 3 x 3 = 9, 3 + 3 + 3 x 2 = 12 recomputed | kept
k8s-large-cluster-limits-exam | ok | 50,000/300,000 = 17%, 50,000/110 = 455, 5,000 x 110 = 550,000, 150,000/5,000 = 30, 50,000/300 = 167 recomputed; 5 minute pod lifetime marked as an example | kept

## Interview follow-ups (weight 4 leaves X22c, X22a, X20-like)

X22c: why a NAT per AZ, how to cut NAT cost (endpoints), how to debug "cannot connect", transitive peering: all on the two cards. X22a: lost state added; force-unlock, secrets, drift, replacement review are on the cards.

## Gate

validate 0 errors in bagu, sr-craft, ai-eng, cdn-content, k8s (warnings are pre-existing, none name these cards); plain_style ok; phone_diagrams ok on 5 folders; check_mermaid 20/20; card_len --over 800 prints nothing; term_order 0 for sr-craft, ai-eng, k8s.

## Still open

X26b point 10 (the six steps from an incident to an eval task): the Mercor post returns HTTP 403 and the research gives only the phrase "six steps"; no card written, none invented. Note: the mirror fetch I tried was refused by the sandbox, so it stays open.

DONE

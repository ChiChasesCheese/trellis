# x-ops part 2 claims (card id | claim | basis)

bagu-k8s-pod-5-launch-failures | security context fields runAsUser, fsGroup (volume owned by group), readOnlyRootFilesystem, capabilities | kubernetes.io security-context task page, fetched 2026-12-18
bagu-k8s-pod-5-launch-failures | runAsNonRoot gives CreateContainerConfigError "container has runAsNonRoot and image will run as root"; ErrImagePull -> ImagePullBackOff; FailedMount; exit codes 126/127; fsGroupChangePolicy OnRootMismatch | general Kubernetes behaviour, NOT on the fetched page excerpt; least sure
src-case-1..5 | the five incident classes and their prevention | unit file x-ops.md X25b (one-line summaries from agent_questions.md X25); mercor.com post returned HTTP 403 (curl and WebFetch), severities and durations NOT read; cards carry none; 400 / 20 x 10 = 200 min is a constructed example
aie-same-model-agent-comparison | 0.79 vs 0.55 same model, gap mostly from skills and integrations, five incidents one attempt each, "a direction, not a final measurement" | agent_questions.md X26 row (mc-sre); primary not re-read (403); which agent lacked which integration NOT stated
aie-same-model-agent-comparison | sign test 1/32 = 0.031; 4-1 gives 6/32 = 0.19; example scores means 0.78 and 0.50 | python3 -c; scores constructed
aie-freeze-world-incident-eval | freeze at responder's last action; include unqueried evidence; no access to key, grader, live systems; zero if outputs missing or numbers not in evidence; production prompt and exact schemas | agent_questions.md X26 row (mc-sre); primary 403
aie-freeze-world-incident-eval | table contrasting alert-time vs last-action cut | own reasoning, unit file "known problems"
aie-grader-made-of-checks | score = average of graded checks, non-applicable left out; three outputs (decision, board observations, briefing) | agent_questions.md X26 row (mc-sre); file names and check lists NOT read, example checks are constructed
aie-grader-made-of-checks | (1+0+1)/3 = 0.67; /4 = 0.50; (1+0+1+1)/4 = 0.75 | python3 -c
delivery-vpc-drawn-once | public subnet = route to internet gateway; NAT gateway in public subnet; connections initiated from inside only; peering/transit gateway/VPN | docs.aws.amazon.com VPC user guide "How VPC works" and NAT gateway page, fetched 2026-12-18
delivery-vpc-drawn-once | one NAT gateway per AZ for cross-AZ cost and failure | NAT pricing page (same-AZ advice), fetched
delivery-vpc-who-may-talk | security groups stateful, network ACL stateless with ordered allow/deny | SG page confirms stateful; ACL stateless/ordered from general AWS knowledge, ACL page not fetched; least sure
delivery-vpc-who-may-talk | peering non-transitive and no overlapping CIDR | general AWS knowledge; peering page fetched did not state it; least sure
delivery-vpc-who-may-talk | gateway endpoint for S3 and DynamoDB, interface endpoint = private IP | general AWS knowledge, endpoint page not fetched; NAT billed per hour and per GB: NAT pricing page fetched
delivery-vpc-who-may-talk | flow logs outside traffic path, no latency impact; Reachability Analyzer | flow logs page fetched (first); Reachability Analyzer from general knowledge
delivery-terraform-state-lock | state bindings, refresh, one-to-one, remote, no VCS, secrets exposure | developer.hashicorp.com/terraform/language/state, fetched 2026-12-18
delivery-terraform-state-lock | force-unlock needs LOCK_ID, removes lock only; -lock-timeout | force-unlock page fetched; -lock-timeout is general knowledge (not on pages fetched)
delivery-terraform-split-states | layout 3 envs x 3 layers = 9; 3+3+3x2 = 12 states | python3 arithmetic; layout is general practice, not on a Terraform page
delivery-terraform-plan-in-pr | plan on PR, apply from CI, lock file, prevent_destroy, drift plan | general practice, not on a fetched page
k8s-large-cluster-limits-exam | 110 pods/node, 5,000 nodes, 150,000 pods, 300,000 containers; v1.38; separate etcd for events; quota; batch node adds; add-on limits; system PriorityClass | kubernetes.io cluster-large page, fetched 2026-12-18 (last 1,453 chars unread)
k8s-large-cluster-limits-exam | 50,000/300,000 = 17%; 50,000/110 = 455; 5,000x110 = 550,000; 150,000/5,000 = 30; 50,000/300 = 167 pods/s (constructed 5 min lifetime) | python3
bagu-k8s-pod-5-launch-failures | (review edit) exit 126 not executable, 127 not found from a shell; StartError for runtime exec failure | general Kubernetes/runc behaviour
DONE 15 cards

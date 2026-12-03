# Milestone backlog

**Current milestone: M5 quality and pilot verification.** First-goal onboarding opens after sign-in and saves the learner’s profile and first goal together. Learners can add goals, edit their details and manually change their status. Learners can log, edit and delete activities under a selected goal and revisit them in date order (F04). Learners can also save a resource, assign it to goals, and reuse it in multiple activities (F05). The guided reflection questionnaire (F06) adds editable answers and private history. Goal-linked completed outputs (F07) support optional activity links and self-rated confidence. The dashboard counts recorded outputs. The weekly dashboard (F08) summarizes the learner’s local week and current next action. Saved weekly reviews (F09) capture the figures shown at first save, the learner’s own reflections and a next action. F09 is deployed. The [pilot readiness record](pilot-readiness.md) tracks the twelve PRD §19 criteria and the remaining M1 and M2 checks. M2 still needs timed usability checks. Resolve PD-03 before implementing removal of goals with history. Hosted password recovery and session expiry/refresh checks are still pending for M1.

| Milestone | Work to track in GitHub | Ready to close when |
|---|---|---|
| M0 · Build preparation · complete | Record the target learner, assumptions and first SQL journey. | The [M0 decision](../product/discovery.md) maps F01–F09 to observable outcomes and records approval to build. |
| M1 · Foundation | Set up the application, environments, migrations, authentication and responsive navigation. | A returning learner can recover access to their own profile. Two test accounts demonstrate isolation. |
| M2 · Learning workflow | Finish onboarding with a first goal. Add goals, resources, activities and filtered history. | A learner can log a session with only required fields and find it under the correct goal. |
| M3 · Reflection and evidence | Add the questionnaire, deterministic branches, editable history and goal-linked outputs. | The learner can revisit their own words and distinguish a completed exercise from a saved tutorial. |
| M4 · Dashboard and review | Implement weekly totals, the timeline, historical reviews and the next action. | Screen totals reconcile to the reference records, and a saved review can be reopened. |
| M5 · Quality and pilot | Verify the full journey, accessibility, isolation, recovery and pilot readiness. | The twelve criteria in PRD §19 have recorded results and the owner makes a pilot decision. |
| M6 · Post-pilot | Use the pilot readout to prioritize F10–F12. | Each selected feature meets its acceptance checks. F13 requires a separate post-validation decision. |

For each issue, include the milestone, PRD feature or section, one observable outcome and how to verify it. In the pull request, link the issue and record which checks actually ran. Update the relevant document in the same change when behavior or scope changes. At milestone close, record completed work, remaining gaps and the owner's next decision.

[PRD](../product/PRD.md) · [Acceptance checks](acceptance.md) · [Open product decisions](../product/decisions.md)

## Proposed post-audit sequence — preserve M0–M6 identifiers

Phase 0 is a documentation-only PR, not a completed software milestone. M5 remains current until its twelve criteria and additional release gates have actual evidence and owner sign-off. The earlier M6 row remains the historical post-pilot bucket; use the following evidence-gated subphases rather than renumbering it.

| Order | Work | Exit gate |
|---|---|---|
| A0 | Review alignment, PRD, pilot, privacy and AGENTS.md | Owner approves or revises; no code/deploy |
| M5.1 | Review outstanding audit files and security dependencies; isolated hosted signup/recovery/expiry, two-account isolation, backup restore, manual SQL journey, mobile timing | Record candidate, results, blockers; no unresolved critical issues |
| M5.2 | Operational F12, retention and incident readiness; approve privacy route and rights tests | Verified export and deletion with synthetic data; approved invite decision |
| M5.3 | 15–20 discovery interviews and Experiment A (5–8 adults, 14 days) | De-identified readout and continue/revise/reconsider |
| M6.1 | Fix confirmed integrity/friction issues; F10 only if evidence supports rule design | Regression checks, scoped owner-approved change |
| M6.2 | Conditional Experiment B (manual 7+21 days, ₹149 offers) | Prespecified gates, actual costs and workload, safety approval |
| M6.3 | Conditional F11 automation, billing/entitlements, F12 self-service and supported insights | Approved economics, tested migrations and release gates; no automatic scope expansion |
| Later | F13 optional AI, brand rename, new domains | Separate documented owner approval and evidence |

No dates or completion claims for proposed work. Track P0 blockers separately from P1 correctness and P2 scaling; source references and audit limits in [alignment](../founder/alignment.md). Do not mark a gate passed from a simulated result.

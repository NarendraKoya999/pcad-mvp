# First pilot release

**Status.** Planning only. Record the candidate commit, deployment, migration version, reviewer and decision here when M5 reaches release review.

1. On a clean preview environment, apply the migrations, run the milestone checks and complete the SQL journey in PRD §8. Record failures against the candidate commit.
2. Review the privacy notice and the working pilot route for export and deletion with the person who will operate it. Record the agreed route, response target and retention terms under PD-01.
3. Reconcile the M5 results with all twelve items in PRD §19. The product owner records whether to invite the first cohort or hold the release, with the reason and remaining work.

If a release exposes private records, pause invitations and restrict the affected access path. If a migration or release changes recorded data unexpectedly, pause affected writes and preserve the deployment and migration identifiers. Rehearse recovery using synthetic records in an isolated environment. Verify record ownership, counts and the SQL journey there before resuming access. A return to an earlier application version requires a compatible database schema.

[Acceptance checks](../delivery/acceptance.md) · [Privacy decision](../product/decisions.md) · [Pilot plan](../product/pilot.md)

## Proposed additional release gates (Phase 0; not passed)

This document is a runbook proposal, not authorization to invite, charge or deploy. Before any external invitations: confirm isolated staging and candidate SHA; run relevant tests and record actual results; verify hosted registration/recovery/expiry/refresh, two-account isolation for reads/writes/links, manual SQL journey, mobile timing, backup restore on disposable synthetic data. Fix critical security/privacy issues. Verify privacy notice, a real operator and private request channel, identity verification, export completeness and account erasure across related data; document retention, backup expiry, exceptions, access controls and actual response targets. If manual rights fulfillment is not workable, advance relevant F12 implementation. Do not promise unsupported retention or deadlines. Establish adult-only pilot and minimization; prohibit public GitHub participant data and external LLM processing. Maintain incident contact and response plan; qualified review must confirm applicable Indian privacy, cybersecurity, tax and consumer requirements (including phased DPDP obligations, applicable CERT-In reporting/log retention and e-commerce rules). Do not assume local tests or vendor region prove legal compliance. [Privacy SOP draft](privacy-sop.md).

Before paid Experiment B: owner approval of A readout, legal/business/payment readiness, complete price, access duration and refund terms, working payment/reconciliation and support route, refund reserve, reviewed tasks/rubric and prespecified gates. No fake testimonials, countdowns or guaranteed skill/job/habit outcomes. Keep research payments separate from sponsorship. Stop collections if verification fails; pause processing/invites if serious privacy incident; preserve necessary evidence securely and follow applicable reporting obligations. For any live release, owner approves candidate, CI, data/migration compatibility, rollback plan and remaining budget. No Phase 0 deployment, migration or production writes.

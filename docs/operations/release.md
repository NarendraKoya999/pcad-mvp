# First pilot release

**Status.** Planning only. Record the candidate commit, deployment, migration version, reviewer and decision here when M5 reaches release review.

1. On a clean preview environment, apply the migrations, run the milestone checks and complete the SQL journey in PRD §8. Record failures against the candidate commit.
2. Review the privacy notice and the working pilot route for export and deletion with the person who will operate it. Record the agreed route, response target and retention terms under PD-01.
3. Reconcile the M5 results with all twelve items in PRD §19. The product owner records whether to invite the first cohort or hold the release, with the reason and remaining work.

If a release exposes private records, pause invitations and restrict the affected access path. If a migration or release changes recorded data unexpectedly, pause affected writes and preserve the deployment and migration identifiers. Rehearse recovery using synthetic records in an isolated environment. Verify record ownership, counts and the SQL journey there before resuming access. A return to an earlier application version requires a compatible database schema.

[Acceptance checks](../delivery/acceptance.md) · [Privacy decision](../product/decisions.md) · [Pilot plan](../product/pilot.md)

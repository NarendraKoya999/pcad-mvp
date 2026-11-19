# ADR 0002 · Preserve the summary seen during a weekly review

**Status:** Proposed. Product decision PD-06 is open.

**Context.** A learner writes “I practiced once this week,” then later records a second, backdated practice session. The dashboard should account for the correction. The PRD asks for historical reviews and leaves the historical count behavior open.

**Proposal.** At first review submission, store the displayed counts, duration coverage, local date range, timezone, metric-definition version and capture time with the answers. Label that summary with its capture date. Recompute the live dashboard from source records.

**Alternatives and consequences.** Recomputing every review is simpler and keeps all displayed numbers current, but can make an older reflection confusing. Keeping a numeric snapshot costs little space and preserves context. Support must explain why a live week and a saved review can differ. Account deletion must cover these snapshots.

**Verification.** Record one practice session, save the review, then add another session in that week. Under this proposal the dashboard shows two and the saved review shows one with its capture date. Reopen the decision if learners expect edits to restate prior reviews. [Product decisions](../../product/decisions.md)

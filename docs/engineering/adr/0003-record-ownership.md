# ADR 0003 · Enforce ownership across relationships

**Status:** Proposed implementation. Private user-specific access is required by F01 and F12.

**Context.** Every activity has an owner and a goal. Checking the owner of the activity alone leaves a question about the owner of its goal. The same issue exists for resources, reflections, evidence and check-ins.

**Proposal.** Verify identity in each server operation, derive owner IDs from that identity, restrict individual rows with RLS and enforce ownership on linked records with composite foreign keys. For evidence linked to an activity, also require the same goal. Keep ordinary reads and writes on the user-scoped database client.

**Alternatives and consequences.** Application-only checks are easier to express but every write path would have to reproduce the relationship check correctly. Database constraints require additional unique keys and care when clearing optional links. They also protect valid data during import, retry and future feature work.

**Verification.** Seed two synthetic accounts. Check permitted same-owner associations and verify denial of cross-owner associations and unauthorized changes using ordinary user access. Remove a linked resource and verify that the owner and activity survive. [Acceptance tests](../../delivery/acceptance.md)

# Personal Career Activity Dashboard

PCAD helps a self-directed learner answer a practical question at the end of the week: “What did I try, what did I produce, and what will I do next?” The first pilot follows a learner working toward a SQL portfolio project. A saved tutorial, a recorded learning session and a completed query exercise each count as a different kind of record.

**Project stage:** F01–F09 are implemented; deployment and local checks are reported in the [M5 readiness record](docs/delivery/pilot-readiness.md). External invitations are pending. This branch proposes validation-first alignment, not a new release. PCAD remains the application name; Nivoloom is a provisional parent-brand concept, not cleared or registered.

| When you need to… | Open |
| Understand the proposed founder strategy and its limits | [Founder blueprint](docs/founder/business-plan.md) |
| Distinguish evidence from assumptions and historical plans | [Evidence register](docs/founder/evidence-register.md) |
| Review the phased alignment and acceptance gates | [Alignment decisions](docs/founder/alignment.md) |
|---|---|
| Run the app and verify the account flow | [Account setup](docs/engineering/account-setup.md) |
| Understand the user, scope and F01–F13 | [Product requirements](docs/product/PRD.md) |
| Review the M0 decision and the first end-to-end scenario | [M0 build brief](docs/product/discovery.md) |
| Resolve a product decision that changes the experience | [Product decisions](docs/product/decisions.md) |
| Review module boundaries, ownership, database design and milestones | [Technical plan](docs/engineering/technical-plan.md) |
| Understand a consequential architecture choice | [Architecture decisions](docs/engineering/adr/README.md) |
| Pick the next work item and follow it to an acceptance check | [Milestone backlog](docs/delivery/backlog.md) |
| Verify a release candidate against user journeys | [Acceptance tests](docs/delivery/acceptance.md) |
| Decide whether to release, recover or pause invitations | [Release and operations](docs/operations/release.md) |
| Run the pilot and decide whether to continue | [Pilot measurement plan](docs/product/pilot.md) |

Use the PRD’s feature IDs in issues and pull requests. When a discovery finding changes a user promise, record the evidence and revise the PRD. When an implementation choice carries a lasting trade-off, record an ADR. At milestone close, link the evidence, describe remaining gaps and record the owner’s next decision.

## Proposed direction — owner review required

Retain the existing Next.js/Supabase/Vercel application and SQL journey. Finish M5 security, hosted and privacy checks before inviting 5–8 adult learners for a free 14-day usability pilot. Only after reviewing that evidence, consider a separate 20-offer ₹149 one-time Learning Reset test and a 20-person learning cohort (7-day baseline + 21-day programme). Do not assume demand from simulations or automate unvalidated interventions. See [pilot plan](docs/product/pilot.md), [release gates](docs/operations/release.md) and [AGENTS.md](AGENTS.md). No new functionality or deployment is authorized by this documentation.

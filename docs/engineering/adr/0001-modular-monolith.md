# ADR 0001 · Deliver the pilot as a modular monolith

**Status:** Architecture direction specified by PRD v1.0 §§1 and 10. Implementation pending.

**Context.** The first pilot spans one learner’s goals, resources, activities, reflections, evidence and weekly review. The same owner and period definitions apply across the journey.

**Decision.** Use one Next.js application and one PostgreSQL data model per environment. Keep module-specific validation, writes and queries together. Share verified identity and reporting-period definitions. Supabase Auth owns credentials. Vercel serves the application.

**Alternatives and consequences.** A separate API or independently deployed services would add deployment coordination before independent scaling or additional clients are needed. One application makes it easier to submit a review and update the current next action together. A change to one module still requires deploying the application, and module boundaries require discipline.

**Verification and revisit.** In M4, reconcile dashboard and review counts against the same fixture. Revisit the deployment boundary if a measured scaling problem or a second client calls for independent release cycles. [Technical plan](../technical-plan.md)

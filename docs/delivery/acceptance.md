# Milestone acceptance checks

All checks below are planned. Record the commit, environment, expected and observed result, and any defect when a check runs. Use synthetic learner accounts for test evidence.

| Milestone | Procedure | Expected evidence |
|---|---|---|
| M0 | Walk through the SQL learning journey on paper with target learners. Ask how they handled a similar week and summarize observations under each hypothesis. | The discovery record covers evidence for and against the hypotheses, unresolved questions and the owner's decision. |
| M1 · F01 | Register accounts A and B, exercise verification and password recovery, sign out and revisit a protected page. Confirm each profile is accessible only to its owner. | Successful recovery and return to the correct profile. Private data stays inaccessible after sign-out and across accounts. |
| M2 · F02–F05 | Time first-goal onboarding and a basic log. Save an untimed activity without a URL, link a reusable resource, then remove the resource. Filter by goal. | Onboarding takes about two minutes, basic logging about 30–60 seconds. The activity survives resource removal under the right goal. |
| M3 · F06–F07 | Choose “Too many resource choices” and “No practical activity,” then change the blocker and reopen the reflection. Add one linked output and one standalone output. | Applicable follow-ups appear and edits persist. Both outputs belong to the selected goal. |
| M4 · F08–F09 | In one local week, log a 30-minute tutorial and an untimed practice session, one reflection and two outputs. Save a weekly review and open it from history. Repeat with an empty week. | Two sessions, 30 recorded minutes, one known duration, one practice session, one reflection and two outputs. The review retains the learner's next action. The empty week identifies missing records. |
| M5 · Pilot readiness | Repeat the SQL journey on mobile and desktop. Use a keyboard, retry a failed save, and check data isolation for each record type. Review all twelve items in PRD §19. | Each item has a result linked to the candidate commit. Critical functional and authorization checks pass. |
| M6 · F10–F12 | For selected features, exercise triggering counts just below and at each rule threshold, a 21-day experiment with missed check-ins, and export and confirmed deletion of a synthetic account. | Prompts explain their counts, missed entries remain unknown, the export reconciles to owned records and deletion matches the approved policy. |

The [technical plan](../engineering/technical-plan.md) adds edge cases and measurement definitions. Record a product owner's decision before testing a behavior that depends on an [open proposal](../product/decisions.md).

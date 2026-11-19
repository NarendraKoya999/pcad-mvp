# Product decisions

The product owner records the choice, date and evidence here. Update the PRD when a choice changes a requirement. The following questions remain open.

**PD-08 · Decided 19 November 2026.** Build the first usable P0 MVP before interviews. The owner will revisit external validation after the core journey works. The [M0 decision](discovery.md) records the assumptions and scope.

## Open decisions

| ID / needed by | Question | Proposed default | What would change |
|---|---|---|---|
| PD-01 / before inviting participants | How will a pilot user obtain or delete their data? | Publish a verified request route with a named operator, response target and retention policy until self-service ships. | If nobody can operate it, advance F12 before invitations. |
| PD-02 / M2 | Can a resource belong to a goal before the learner uses it? | Allow direct assignment and include resources used in that goal’s sessions in the goal filter. | Determines associations, empty states and filtering tests. |
| PD-03 / M2 | What happens to a goal or activity with history when removed? | Archive a populated goal. Deleting an activity removes its reflection after confirmation and detaches independently recorded evidence. | Defines destructive-action copy and relationship rules. |
| PD-04 / M3 | What completes a reflection? | One editable submission per activity, Q1–Q4 required to submit, Q5 and follow-ups optional. | Determines metric denominators and form validation. |
| PD-05 / M4 | Which activities count as practice or consumption? | Practicing/building are practice. Watching/reading/listening/researching are consumption. Show revising/other separately. | Changes dashboard and future insight counts. |
| PD-06 / M4 | What should an old weekly review show after a correction? | Keep the counts seen at review time. Use the configured local timezone and a Monday week start. | Influences [ADR 0002](../engineering/adr/0002-weekly-review-history.md) and boundary tests. |
| PD-07 / M4 | Which next action appears on the dashboard? | One current user-written action. A historical review retains the action chosen that week. | Defines how review edits update the dashboard. |

[Technical plan and further field-level assumptions](../engineering/technical-plan.md)

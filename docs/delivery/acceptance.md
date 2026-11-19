# Milestone acceptance checks

The M0 documentation check is complete. M1 has a database-level result below. End-to-end application checks are pending. Record the commit, environment, expected and observed result, and any defect when a check runs. Use synthetic learner accounts for test evidence.

| Milestone | Procedure | Expected evidence |
|---|---|---|
| M0 | Trace the SQL scenario in the [build brief](../product/discovery.md) to the P0 feature list and §19. | Complete. All nine P0 features are represented. The owner approved building before interviews. |
| M1 · F01 | Register accounts A and B, exercise verification and password recovery, sign out and revisit a protected page. Confirm each profile is accessible only to its owner. | Successful recovery and return to the correct profile. Private data stays inaccessible after sign-out and across accounts. |
| M2 · F02–F05 | Time first-goal onboarding and a basic log. Save an untimed activity without a URL, link a reusable resource, then remove the resource. Filter by goal. | Onboarding takes about two minutes, basic logging about 30–60 seconds. The activity survives resource removal under the right goal. |
| M3 · F06–F07 | Choose “Too many resource choices” and “No practical activity,” then change the blocker and reopen the reflection. Add one linked output and one standalone output. | Applicable follow-ups appear and edits persist. Both outputs belong to the selected goal. |
| M4 · F08–F09 | In one local week, log a 30-minute tutorial and an untimed practice session, one reflection and two outputs. Save a weekly review and open it from history. Repeat with an empty week. | Two sessions, 30 recorded minutes, one known duration, one practice session, one reflection and two outputs. The review retains the learner's next action. The empty week identifies missing records. |
| M5 · Pilot readiness | Repeat the SQL journey on mobile and desktop. Use a keyboard, retry a failed save, and check data isolation for each record type. Review all twelve items in PRD §19. | Each item has a result linked to the candidate commit. Critical functional and authorization checks pass. |
| M6 · F10–F12 | For selected features, exercise triggering counts just below and at each rule threshold, a 21-day experiment with missed check-ins, and export and confirmed deletion of a synthetic account. | Prompts explain their counts, missed entries remain unknown, the export reconciles to owned records and deletion matches the approved policy. |

The [technical plan](../engineering/technical-plan.md) adds edge cases and measurement definitions. Record a product owner's decision before testing a behavior that depends on an [open proposal](../product/decisions.md).

## M1 profile storage

The [migration](../../supabase/migrations/20261119000100_create_profiles.sql) creates one profile per Supabase Auth identity. The learner supplies a display name during onboarding and can edit their name and timezone. Creating profiles at onboarding allows signup to finish even when a display name has yet to be entered. The server obtains the current profile through the authenticated session.

On 19 November 2026 the migration and [ownership check](../../supabase/tests/profile_ownership.sql) passed in PGlite 0.5.17 using synthetic Auth identities, Supabase-style roles and a stand-in for the session identity function. The check exercises own-profile creation and editing, cross-account reads and edits, ownership spoofing, invalid timezone rejection, signed-out reads and cleanup when an identity is deleted. Supabase Auth, email delivery and the browser session flow still require integration tests.

To repeat against a fresh disposable Supabase database, run from the repository root using its administrator connection. The first command installs the schema. The second command rolls back its synthetic records.

```sh
psql "$PCAD_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction -f supabase/migrations/20261119000100_create_profiles.sql
psql "$PCAD_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/profile_ownership.sql
```

Both commands should exit successfully. For the M1 application check, sign in as each learner through the normal Supabase Auth flow and repeat the ownership checks using the issued sessions. Record that result separately.

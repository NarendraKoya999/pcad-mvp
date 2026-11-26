# Milestone acceptance checks

The M0 documentation check is complete. M1 has local database and end-to-end results below. Hosted verification is pending. Record the commit, environment, expected and observed result, and any defect when a check runs. Use synthetic learner accounts for test evidence.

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

On 19 November 2026 the migration and [ownership check](../../supabase/tests/profile_ownership.sql) passed in PGlite 0.5.17 using synthetic Auth identities, Supabase-style roles and a stand-in for the session identity function. The check exercises own-profile creation and editing, cross-account reads and edits, ownership spoofing, invalid timezone rejection, signed-out reads and cleanup when an identity is deleted. The subsequent local account integration checks are recorded below.

To repeat against a fresh disposable Supabase database, run from the repository root using its administrator connection. The first command installs the schema. The second command rolls back its synthetic records.

```sh
psql "$PCAD_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction -f supabase/migrations/20261119000100_create_profiles.sql
psql "$PCAD_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/profile_ownership.sql
```

Both commands should exit successfully. For the M1 application check, sign in as each learner through the normal Supabase Auth flow and repeat the ownership checks using the issued sessions. Record that result separately.


## M1 account flow · 19 November 2026

A production Next.js build and TypeScript check passed. Local integration used Supabase Auth 2.198.0, PostgreSQL 18.7, PostgREST 16.6 and a Mailpit inbox. The profile migration and its transactional SQL ownership check passed on that database.

| Scenario exercised | Observed result |
|---|---|
| Signed-out learner opens the profile directly | The app redirects to sign-in. |
| Two synthetic learners register from separate Chromium contexts | Both receive confirmation mail and can verify a code. The forms and profile fit the tested desktop and 390-pixel mobile viewports. |
| Create, edit and reopen a profile | The saved name persists. A second learner using their own issued token receives zero rows when reading or updating the first learner’s profile. |
| Sign out, revisit the protected page and sign back in | The signed-out request redirects. Signing back in restores the learner’s profile. |
| Recover a password through the local inbox | An incorrect code displays a retry message. A valid code changes the password. The old password and a reused recovery code fail. The new password succeeds. |

The account journey also passed via server-rendered HTML form submissions. Hosted email delivery, expiry and refresh under the staging project's session settings, and Vercel deployment remain pending. [Setup and repeatable test instructions](../engineering/account-setup.md)

## M2 · First-goal onboarding (F02 and the creation part of F03)

Apply `supabase/migrations/20261123000100_first_goal.sql` after the profile migration and before deploying this application version. Existing learners keep their profile and start onboarding at their next sign-in. The first form defaults the start date to today in the selected timezone. The target date is optional.

1. On a disposable Supabase stack, run both migrations and then `psql "$PCAD_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/first_goal.sql`. The transaction checks profile and goal creation, repeat submissions, validation rollback, account isolation and anonymous access.
2. Follow the [account setup](../engineering/account-setup.md) to typecheck, build, run the local production server and execute `npm run test:account`. Both learners should see their own dashboard after verification. Saving without a target date, refreshing and signing back in should show the saved goal and target outcome.
3. With a learner who already has a profile, confirm the form shows their saved name and timezone. Set a target date before the start date, correct it and save. Open the profile to confirm the name and timezone. Reopen the dashboard in a second tab and check that the same first goal appears.
4. For the timed usability check, ask a first-time learner to create a goal without coaching. The PRD target is approximately two minutes. Record the observed time during pilot testing.

## M2 · Manage learning goals (F03)

Apply `supabase/migrations/20261124000100_manage_goals.sql` after the first-goal migration and before this app release. It preserves existing goal IDs and adds owner-only updates, duplicate-create protection and a last-updated check for edits.

- In a disposable Supabase database with the migrations applied, run `psql "$PCAD_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/manage_goals.sql`. It should complete and roll back all test records.
- Sign in with an existing first goal, open **Add a goal** and save with the optional fields empty. Both goals should appear. Reopen the second goal, add a description and target date, then refresh to verify persistence. A target date before the start date should block saving.
- Pause a goal, mark it completed with **Confirm completion**, archive it, and return it to active. The dashboard should show each saved status. The goal and its ID persist through each transition.
- Open the same goal in two tabs. Save changes in one, then submit the older form. The older tab should offer **Reload latest version** and the first save should persist. With a second learner, verify that the first learner’s goal and edit page are inaccessible.
- Run the existing local account browser regression using the [account setup guide](../engineering/account-setup.md). Test at mobile width and navigate using a keyboard.

## M2 goal activity logging (F04)

On a disposable migrated database, run `supabase/tests/goal_activities.sql`. Run
`npm run test:account` with the [local account test setup](../engineering/account-setup.md).

1. Open **Activity history** on one of two goals. Log a reading session using a title, type and date. The empty duration and notes stay empty. Open the other goal and verify its history is separate.
2. Log a newer practice session. Check that it appears first after reloading and that the dashboard labels both sessions by type and the proposed PD-05 category. Revising and Other retain their own labels.
3. Edit the duration and notes. Open two copies of the form, save one, and confirm that an older edit or deletion prompts you to reopen history.
4. Expand **Delete activity**. Confirm deletion and verify the other entry remains. As a different learner, verify that the first learner’s history and entries are inaccessible.
5. Time a basic entry with a learner during the pilot. The PRD target is 30–60 seconds. Resource selection follows in F05.

## M2 saved resources (F05)

Run all database migrations on a disposable stack, then execute `supabase/tests/learning_resources.sql`.
Use `npm run test:account` with the [local account test setup](../engineering/account-setup.md) for the browser flow.

1. Open Saved resources on the dashboard. Save a book with only its title and type. The activity history should be unchanged.
2. Assign the book to one goal and log two activities with that book under a second goal. Filter by each goal and by source type. The book should appear once under either goal and disappear for a different type.
3. Change the book’s title, notes or assignments. An older edit should prompt you to reopen the latest version. A second account cannot access the book or attach it to an activity.
4. Confirm removal of the book. Both activities should remain, with their resource selection cleared. Existing activities without a resource must still open and save.

## M3 guided reflections (F06)

Apply the migrations to a disposable Supabase project and run `supabase/tests/activity_reflections.sql`.
Run `npm run test:account` using the [local account test setup](../engineering/account-setup.md).

1. Open a logged activity from its goal history and choose **Reflect**. Save answers to the first four questions. The improvement and follow-ups can be left blank.
2. Choose “Too many resource choices” and “No practical activity”. Answer both follow-ups, save, then reopen from **My reflections**. Both answers should persist.
3. Change the difficulty to “Unclear next step”. Its follow-up should replace the resource question, while the independent practice follow-up retains its answer. Save and switch back. The removed branch should be blank.
4. Try an outdated edit in another tab. The learner should be able to reopen the saved version without overwriting it. A second account must have no access to the reflection or its activity link.
5. Confirm deletion of a disposable activity after reading the reflection warning. Its reflection should disappear from history while other reflections remain.

## M3 practice evidence (F07)

On a disposable migrated Supabase stack, run `supabase/tests/practice_evidence.sql`.
Run `npm run test:account` with the [local account test setup](../engineering/account-setup.md).

1. Open a goal’s **Completed outputs**. Record a completed exercise with its type, title, description and date. Leave the activity, link and confidence blank.
2. Add a second output linked to an activity in that goal. Provide a web link and a self-rated confidence from 1 (low) to 5 (high). Check that the dashboard total increases by two. Saving a resource or editing a reflection should leave the total unchanged.
3. Edit an output and confirm its date, link and confidence after reload. A stale edit or deletion must prompt the learner to reopen the latest version.
4. Delete the linked activity after reading the warning. The output must retain its goal and completion details. Confirm deletion of one output and verify the dashboard total decreases by one.
5. Use two learners and two goals to verify privacy and rejection of mismatched activity links. A goal’s list contains only its own outputs.

## M4 weekly learning dashboard (F08)

Apply all migrations to a disposable Supabase stack. Run `supabase/tests/weekly_dashboard.sql`
and then `npm run test:account` using the [local account setup](../engineering/account-setup.md).

1. In the same Monday–Sunday week log a 30-minute watching session and an untimed practice session, submit one reflection, and record two completed outputs. Expect 2 sessions, 30 recorded minutes across 1 of 2 sessions, 1 practice session, 2 outputs and 1 reflection. Save a resource and verify these values stay the same.
2. Filter by goal. Compare the weekly totals, all eight activity type counts, and the five most recent activities with that goal’s records. The timeline can include older weeks. The all-time output count covers every goal.
3. Verify Sunday and the following Monday fall into separate weeks. With only untimed sessions, the dashboard should say “No duration recorded.” With zero sessions it should explain how to log one.
4. Save, reopen, edit and clear a next action. In two tabs confirm that an older submission cannot overwrite a newer one. A second learner sees only their own totals and plan.
5. At mobile and desktop widths check the chart, its exact count table, active goal outcomes and links to recent reflections.

## M4 saved weekly reviews (F09)

Apply the migrations in order on a disposable Supabase stack. Run `supabase/tests/weekly_reviews.sql` and `npm run test:account` with the local account setup above.

1. Open **Weekly reviews** from the dashboard. Choose a date and confirm the review covers Monday through Sunday across all goals. A week with no sessions still accepts a manual review. All five reflection prompts are optional. A next action is required.
2. Log one practice session, save a review, then add a second session dated in the same week. Verify the dashboard now counts both sessions and the saved review still shows one with its original capture date and timezone.
3. Reopen the review from history. Edit the written answers and verify the figures stay the same. In two tabs, confirm an older edit cannot overwrite a newer save. A second learner should have a separate history.
4. Change the week's activities after opening an unsaved review. Saving should prompt you to refresh the figures while retaining your draft. Try a future week and verify it cannot be saved.
5. For the current week, opt in to copying the next action to the dashboard. Confirm the action appears there. Saving without that choice or editing an older review preserves the dashboard plan. A concurrent plan change must prevent a partial save.

# M5 pilot readiness

Candidate [259d9ba](https://github.com/NarendraKoya999/pcad-mvp/commit/259d9ba84be8ffa08668da2b62bc29d20f4fcfce) includes the nine P0 features through saved weekly reviews. On 26 November 2026, Supabase reported that the production review table has row-level security, all three owner policies, restricted save access and protected summary figures. Vercel reported a successful production deployment. In a signed-out browser, the dashboard, profile, new goal, resources, reflections, review history and current review all redirected to sign-in.

## Candidate checks against PRD §19

The local run used Chromium, the production Next.js build, an embedded PostgreSQL database and a test adapter for the Supabase HTTP interfaces. The database fixtures exercised the migrations with synthetic users and roles. Earlier results from a real local Supabase stack are recorded in the [M1 account checks](acceptance.md#m1-account-flow--19-november-2026).

| # | Criterion | Result and outstanding evidence |
|---|---|---|
| 1 | Register and sign in | Sign-in, sign-out and return passed locally. Hosted confirmation, password recovery and session refresh/expiry still need a staging inbox and account. |
| 2 | Manage a learning goal | Passed locally for creation, editing, pause, completion, archive and restoration. |
| 3 | Save learning resources | Passed locally for creation, linking a resource to activities, filtering and removing the resource while preserving activities. |
| 4 | Log activities | Passed locally for creation, optional fields, chronological history, editing and confirmed removal. |
| 5 | Complete a human-first reflection | Passed locally for branching prompts, editing, reopening and retaining the learner’s own words. |
| 6 | Record practice evidence | Passed locally for standalone and linked outputs, optional fields and retention after activity removal. |
| 7 | Read accurate dashboard figures | Passed the SQL reference fixture and browser checks for counts, duration coverage, goal filtering and current next action. |
| 8 | Complete a weekly review | Passed locally for creating and editing, updating a draft after totals changed, and reopening a review after backdating a second practice session. |
| 9 | Isolate learner records | All nine SQL test files passed locally, including ownership checks. The seven hosted signed-out route checks passed. Repeat the signed-in two-account check on staging. |
| 10 | Use core workflows on mobile and desktop | Local browser runs exercised the workflow at mobile width and dashboard and reviews at desktop width. The acceptance workflow runs the full account journey at each width. First-time learner timing and typical mobile-network performance still need observation. |
| 11 | Pass critical functional and security tests | TypeScript, production build, database fixtures and local browser regressions passed. Remaining release checks include hosted recovery, session behavior and a restore rehearsal on a disposable database. |
| 12 | Manually test one complete learning journey | Open. Walk through the SQL example from signup to sign-out in staging, record what the tester observed, and reopen the saved review after signing back in. |

## Additional local observations

- On a 390-pixel Chromium viewport, a dashboard with one goal showed its weekly summary in a median 1.14 seconds across five cold-cache navigations (range 0.56–1.31 seconds). The local production build used a simulated 150 ms round trip, 1.6 Mbps download and fourfold CPU slowdown. Measure a representative history on a hosted mobile connection before evaluating the PRD’s three-second target.
- A disposable database backup restored into a fresh embedded PostgreSQL instance. The owner could reopen all seven seeded learning records, including linked evidence, reflection and weekly review. The saved and live practice counts both returned one. The second account saw zero records. A hosted staging backup/restore exercise is still due.
- At mobile width, Tab moved from the next-action field to its dashboard checkbox, Space selected it, and Enter on the save button submitted the review. The next action then appeared on the dashboard.

## Repeat the checks

The **Pilot acceptance** workflow runs the production build, starts a fresh local Supabase stack, applies all migrations, runs each SQL fixture and exercises two learners using Chromium and Mailpit. The runner uses its own disposable keys and inbox. The *learning-journey* job reports its result on the pull request. For a local repeat, use the [account setup](../engineering/account-setup.md), then run `PCAD_TEST_VIEWPORT=desktop npm run test:account` and `PCAD_TEST_VIEWPORT=mobile npm run test:account`.

## Pilot decision

Pilot invitations are pending. The next hands-on check needs an isolated hosted app connected to staging Supabase and a tester-controlled email inbox. Record signup and delivery, recovery, session expiry and refresh, a complete manual journey and the mobile timings against this candidate. Complete the [privacy and recovery checks](../operations/release.md) and record the owner’s decision before inviting learners.

## Phase 0 proposed alignment (3 December 2026)

The candidate evidence above is historical and unchanged. The read-only audit observed main at `1b3491a1ba21c58d5bd1e5bc49daefa8852fc3dc`; it did not rerun tests or inspect hosted settings. M5 remains open. The proposed [release gates](../operations/release.md) add verified privacy operations and owner approval before external invitations, not a pass result. First A is 5–8 adult learners for 14 days; conditional B is a separate paid and learning experiment. See [pilot plan](../product/pilot.md).

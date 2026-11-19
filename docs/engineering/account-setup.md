# Run the account flow

Use Node.js 22.12 or later. The local Supabase CLI stack requires Docker. Start from the repository root.

1. Run `npm ci` and `supabase start`. The CLI applies the profile migration and loads the two PCAD email templates from [the local configuration](../../supabase/config.toml).
2. Copy [.env.example](../../.env.example) to `.env.local`. Set `SUPABASE_URL` to the local API URL and `SUPABASE_PUBLISHABLE_KEY` to the **publishable** key (or legacy **anon** key) printed by `supabase status`. Both variables are read on the server.
3. Run `npm run dev`. Open [the local app](http://localhost:3000), choose **Create an account**, and submit an email and password. Open the local Mailpit inbox listed by the CLI to get the confirmation code.
4. Verify the code, enter a display name, check the detected timezone, and save. Sign out and sign back in to check that the profile persists.
5. Use **Forgot password?** to request a recovery code. Enter the code and a new password, then sign in again.

## Email and session design

The signup and recovery emails link to a fixed PCAD page and include a single-use code. Opening the email link displays a form. Submitting the form exchanges the code with Supabase. This supports opening email on a different device and keeps the code out of the URL. Verification signs the learner in. Recovery uses a separate, in-memory session and returns the learner to sign-in after updating their password.

Server Actions validate input with Zod. Profile reads and writes verify the user's identity with Supabase Auth. The database derives the profile ID and enforces ownership. Server-only session cookies are HttpOnly, use SameSite=Lax, and use Secure in production. The profile proxy refreshes session cookies before rendering and marks private responses as non-cacheable.

## Verify a change

- Run `npm run typecheck` and `npm run build`.
- With the local Supabase stack running, start the production build with `npm start`. In a second terminal run `npx playwright install chromium`, then `npm run test:account`. The [browser regression](../../tests/account-flow.mjs) runs against the production server and uses synthetic accounts in the local inbox.
- The test defaults to the app on port 3000 and Mailpit on port 54324. Set `PCAD_TEST_SITE` or `PCAD_TEST_INBOX` for different loopback ports. The Supabase URL and key come from `.env.local`. Optionally point `PCAD_CHROMIUM` at an installed Chromium executable.
- Follow the [acceptance checks](../delivery/acceptance.md) to repeat the SQL ownership tests and record hosted results.

## Hosted staging

Use a separate Supabase staging project. Apply [the profile migration](../../supabase/migrations/20261119000100_create_profiles.sql), enable email/password signup and email confirmation, set the password minimum to eight characters to match the app, and configure the staging Site URL. Set the app’s two environment variables to the staging project’s URL and publishable key.

Install the [confirmation](../../supabase/templates/confirmation.html) and [recovery](../../supabase/templates/recovery.html) templates in Supabase Auth, configure outbound email for the intended staging recipients, and retain rate limits on signup, verification and recovery. Use an HTTPS app origin. Repeat the flow with two staging accounts before recording a hosted pass. Full onboarding with a first learning goal belongs to M2.

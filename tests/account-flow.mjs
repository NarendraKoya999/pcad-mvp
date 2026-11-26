import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import test from "node:test";
import { checkWeeklyReviews } from "./weekly-review-flow.mjs";
import { checkWeeklyDashboard } from "./weekly-dashboard-flow.mjs";
import { checkOutputs } from "./output-flow.mjs";
import { checkReflections } from "./reflection-flow.mjs";
import { checkResources } from "./resource-flow.mjs";
import { checkActivities } from "./activity-flow.mjs";
import { chromium } from "playwright";

const site = process.env.PCAD_TEST_SITE || "http://localhost:3000";
const inbox = process.env.PCAD_TEST_INBOX || "http://127.0.0.1:54324";
const api = process.env.SUPABASE_URL || "http://127.0.0.1:54321";
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
const password = () => randomBytes(16).toString("hex") + "Aa1!";

function checkLocalSetup() {
  for (const address of [site, inbox, api]) {
    assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(new URL(address).hostname),
      "Run this test against a disposable local stack.");
  }
  assert.ok(key, "Set SUPABASE_PUBLISHABLE_KEY to the local publishable or anon key.");
}

async function readCode(email, route) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const result = await fetch(inbox + "/api/v1/messages");
    assert.ok(result.ok, "Mailpit inbox must be available.");
    const { messages } = await result.json();
    for (const message of messages.filter(item => item.To.some(to => to.Address === email))) {
      const detail = await fetch(inbox + "/api/v1/message/" + message.ID);
      const { HTML } = await detail.json();
      if (HTML.includes(route)) {
        const code = HTML.match(/<strong>(\d{6,10})<\/strong>/)?.[1];
        assert.ok(code, "PCAD email template must include the verification code.");
        return code;
      }
    }
    await wait(250);
  }
  throw new Error("Expected PCAD email did not arrive in the local inbox.");
}

async function login(page, email, secret) {
  await page.goto(site + "/sign-in");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(secret);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function registerProfile(page, email, secret, displayName) {
  await page.goto(site + "/register");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(secret);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByRole("link", { name: "Enter verification code" }).click();
  await page.getByRole("heading", { name: "Verify your email." }).waitFor();
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Verification code", { exact: true }).fill(await readCode(email, "/verify"));
  await page.getByRole("button", { name: "Verify email" }).click();
  await page.waitForURL("**/dashboard");
  await page.getByLabel("Display name").fill(displayName);
  await page.getByLabel("Learning goal", { exact: true }).fill("Learn SQL");
  await page.getByLabel("Skill", { exact: true }).fill("SQL");
  await page.getByLabel("What do you want to be able to do?").fill("Join two tables");
  await page.getByRole("button", { name: "Save first goal" }).click();
  await page.getByRole("heading", { name: "Learn SQL" }).waitFor();
  await page.reload();
  await page.getByText("Join two tables", { exact: true }).waitFor();
  await page.getByRole("link", { name: "Your profile" }).click();
  await page.getByLabel("Display name").fill(displayName);
  await page.getByRole("button", { name: "Save profile" }).click();
  await page.getByText("Profile saved.", { exact: true }).waitFor();
  await page.reload();
  assert.equal(await page.getByLabel("Display name").inputValue(), displayName);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

async function getTestSession(email, secret) {
  const response = await fetch(api + "/auth/v1/token?grant_type=password", {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: secret }),
  });
  assert.equal(response.status, 200);
  return response.json();
}

test("two learners register, access their own profiles and recover an account", { timeout: 300000 }, async t => {
  checkLocalSetup();
  const browser = await chromium.launch({ executablePath: process.env.PCAD_CHROMIUM || undefined });
  t.after(() => browser.close());
  const desktop = await browser.newContext();
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const viewport = process.env.PCAD_TEST_VIEWPORT ?? "desktop";
  assert.ok(["mobile", "desktop"].includes(viewport), "Choose desktop or mobile.");
  const first = await (viewport === "mobile" ? mobile : desktop).newPage();
  const second = await (viewport === "mobile" ? desktop : mobile).newPage();
  const id = randomUUID();
  const emailA = "pcad-a-" + id + "@example.net";
  const emailB = "pcad-b-" + id + "@example.net";
  const secretA = password();
  const secretB = password();

  await first.goto(site + "/profile");
  await first.waitForURL("**/sign-in");
  await registerProfile(first, emailA, secretA, "Learner A");
  await registerProfile(second, emailB, secretB, "Learner B");
  await first.getByLabel("Display name").fill("Updated name");
  await first.getByRole("button", { name: "Save profile" }).click();
  await first.getByText("Profile saved.", { exact: true }).waitFor();

  await first.getByRole("link", { name: "Learning dashboard" }).click();
  await first.getByRole("link", { name: "Add a goal" }).click();
  await first.getByLabel("Learning goal", { exact: true }).fill("Build a report");
  await first.getByLabel("Skill", { exact: true }).fill("SQL");
  await first.getByLabel("What do you want to be able to do?").fill("Publish a report");
  await first.getByRole("button", { name: "Create goal" }).click();
  await first.getByRole("link", { name: "Edit Build a report" }).click();
  await first.getByLabel("Status", { exact: true }).selectOption("completed");
  const editURL = first.url();
  await first.getByRole("button", { name: "Confirm completion" }).click();
  await first.getByText("SQL · completed", { exact: true }).waitFor();
  await second.goto(editURL);
  assert.equal(await second.getByLabel("Status", { exact: true }).count(), 0);
  await second.goto(site + "/dashboard");
  await second.getByRole("heading", { name: "Learn SQL" }).waitFor();
  assert.equal(await second.getByRole("heading", { name: "Build a report" }).count(), 0);

  await checkActivities(first, "Build a report");
  await checkResources(first, "Learn SQL", "Build a report");
  await checkReflections(first, "Build a report", "Read chapter one");
  await checkOutputs(first, "Build a report", "Read chapter one");
  await checkWeeklyDashboard(first);
  await checkWeeklyReviews(first);
  const owner = await getTestSession(emailA, secretA);
  const other = await getTestSession(emailB, secretB);
  for (const method of ["GET", "PATCH"]) {
    const response = await fetch(api + "/rest/v1/profiles?id=eq." + owner.user.id, {
      method,
      headers: { apikey: key, authorization: "Bearer " + other.access_token,
        "Content-Type": "application/json", Prefer: "return=representation" },
      body: method === "PATCH" ? JSON.stringify({ display_name: "Unauthorized change" }) : undefined,
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), []);
  }
  await first.getByRole("button", { name: "Sign out" }).click();
  await first.waitForURL("**/sign-in");
  for (const route of ["/profile", "/dashboard", "/goals/new", "/resources", "/reflections", "/reviews", "/reviews/current"]) {
    await first.goto(site + route);
    await first.waitForURL("**/sign-in");
    await first.getByRole("button", { name: "Sign in" }).waitFor();
  }
  await login(first, emailA, secretA);
  await first.waitForURL("**/dashboard");
  await first.getByRole("heading", { name: "Learn SQL" }).waitFor();
  await first.getByRole("link", { name: "Your profile" }).click();
  assert.equal(await first.getByLabel("Display name").inputValue(), "Updated name");

  await first.getByRole("button", { name: "Sign out" }).click();
  await first.waitForURL("**/sign-in");
  await first.getByRole("link", { name: "Forgot password?" }).click();
  await first.getByRole("heading", { name: "Forgot your password?" }).waitFor();
  await first.getByLabel("Email address").fill(emailA);
  const requestCode = first.getByRole("button", { name: "Send recovery code" });
  const enterCode = first.getByRole("link", { name: "Enter recovery code" });
  const alert = first.getByRole("main").getByRole("alert").filter({ hasText: /\S/ });
  await requestCode.click();
  await enterCode.or(alert).first().waitFor();
  if (await alert.filter({ hasText: "Too many attempts" }).isVisible()) {
    t.diagnostic("Recovery request encountered the email cooldown. Retrying once after one minute.");
    await wait(61000);
    await first.getByLabel("Email address").fill(emailA);
    await requestCode.click();
    await enterCode.or(alert.filter({ hasNotText: "Too many attempts" })).first().waitFor();
  }
  assert.ok(await enterCode.isVisible(), "Recovery form: " + (await alert.allTextContents()).join(" "));
  await enterCode.click();
  await first.getByRole("heading", { name: "Reset your password." }).waitFor();
  const code = await readCode(emailA, "/reset-password");
  const newPassword = password();
  await first.getByLabel("Email address").fill(emailA);
  const codeField = first.getByLabel("Recovery code", { exact: true });
  await codeField.fill(code === "000000" ? "111111" : "000000");
  await first.getByLabel("New password").fill(newPassword);
  await first.getByRole("button", { name: "Save new password" }).click();
  await first.getByRole("alert").filter({ hasText: "invalid or expired" }).waitFor();
  await codeField.fill(code);
  await first.getByRole("button", { name: "Save new password" }).click();
  await first.waitForURL("**/sign-in?reset=done");
  await login(first, emailA, secretA);
  await first.getByRole("alert").filter({ hasText: "Check your email address and password" }).waitFor();
  await login(first, emailA, newPassword);
  await first.waitForURL("**/dashboard");
  await first.getByRole("heading", { name: "Learn SQL" }).waitFor();
  await first.getByRole("link", { name: "Your profile" }).click();

  await first.goto(site + "/reset-password");
  await first.getByLabel("Email address").fill(emailA);
  await codeField.fill(code);
  await first.getByLabel("New password").fill(password());
  await first.getByRole("button", { name: "Save new password" }).click();
  await first.getByRole("alert").filter({ hasText: "invalid or expired" }).waitFor();
});

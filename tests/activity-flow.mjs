import assert from "node:assert/strict";

// Begin and end on the dashboard of a disposable test account.
export async function checkActivities(page, goalTitle) {
  await page.getByRole("link", { name: "Activity history for " + goalTitle, exact: true }).click();
  await page.getByText("Log your first activity for this goal to start its history.").waitFor();
  for (const [title, type, date] of [
    ["Read about joins", "Reading", "2026-01-10"],
    ["Practice a join", "Practicing", "2026-01-12"],
  ]) {
    await page.getByRole("link", { name: "Log an activity" }).click();
    await page.getByLabel("Activity title").fill(title);
    await page.getByLabel("Activity type").selectOption(type);
    await page.getByLabel("Activity date").fill(date);
    await page.getByRole("button", { name: "Save activity" }).click();
    await page.getByRole("heading", { name: title }).waitFor();
  }
  assert.deepEqual(await page.locator("article h2").allTextContents(), ["Practice a join", "Read about joins"]);
  await page.getByRole("link", { name: "Learning dashboard" }).click();
  const recent = page.getByRole("heading", { name: "Recent activities" }).locator("..");
  await recent.getByText("2026-01-12 · Practicing · Practice").waitFor();
  await recent.getByText("2026-01-10 · Reading · Consumption").waitFor();
  await recent.getByRole("link", { name: "Practice a join" }).click();
  await page.getByRole("heading", { name: "Edit activity" }).waitFor();
  const stale = await page.context().newPage();
  await stale.goto(page.url());
  await stale.getByLabel("Activity title").waitFor();
  await page.getByLabel("Minutes (optional)").fill("25");
  await page.getByLabel("Notes (optional)").fill("Matched two tables.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("heading", { name: "Activity history" }).waitFor();
  await page.locator("article").getByText("Matched two tables.").waitFor();
  await stale.getByLabel("Notes (optional)").fill("Outdated edit");
  await stale.getByRole("button", { name: "Save changes" }).click();
  await stale.getByRole("alert").filter({ hasText: "This activity changed or was removed." }).waitFor();
  await stale.close();
  await page.reload();
  await page.getByText("2026-01-12 · 25 min").waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole("link", { name: "Edit Practice a join" }).click();
  await page.getByText("Delete activity", { exact: true }).click();
  await page.getByRole("checkbox", { name: "Permanently delete this activity" }).check();
  await page.getByRole("button", { name: "Confirm deletion" }).click();
  await page.getByRole("heading", { name: "Read about joins" }).waitFor();
  assert.equal(await page.getByRole("heading", { name: "Practice a join" }).count(), 0);
  await page.getByRole("link", { name: "Learning dashboard" }).click();
}

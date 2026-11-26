import assert from "node:assert/strict";

export async function checkWeeklyDashboard(page) {
  const goalTitle = "Weekly dashboard check";
  await page.getByRole("link", { name: "Add a goal" }).click();
  await page.getByLabel("Learning goal", { exact: true }).fill(goalTitle);
  await page.getByLabel("Skill", { exact: true }).fill("SQL");
  await page.getByLabel("What do you want to be able to do?").fill("Write a group query");
  await page.getByRole("button", { name: "Create goal" }).click();
  await page.getByRole("link", { name: "Activity history for " + goalTitle }).click();
  await page.getByRole("link", { name: "Log an activity" }).click();
  await page.getByLabel("Activity title").fill("Build a grouped report");
  await page.getByLabel("Activity type").selectOption("Building");
  await page.getByLabel("Minutes (optional)").fill("17");
  await page.getByRole("button", { name: "Save activity" }).click();
  await page.getByRole("link", { name: "Learning dashboard" }).click();
  await page.getByLabel("Goal for summary and timeline").selectOption({ label: goalTitle });
  await page.getByRole("button", { name: "Apply goal filter" }).click();
  await page.getByText("17 min recorded across 1 of 1 session.").waitFor();
  const summary = page.getByRole("region", { name: "This week" });
  assert.equal(await summary.getByText("Practice sessions", { exact: true }).locator("..").locator("dd").innerText(), "1");
  await summary.locator(".recharts-bar-rectangle").first().waitFor({ state: "attached" });
  await page.getByText("View session counts", { exact: true }).click();
  assert.equal(await summary.getByRole("row", { name: "Building 1" }).count(), 1);
  assert.equal(await summary.locator("tbody tr").count(), 8);
  const timeline = page.getByRole("heading", { name: "Recent activities" }).locator("..");
  assert.equal(await timeline.getByRole("listitem").count(), 1);
  await timeline.getByText(goalTitle, { exact: true }).waitFor();
  const plan = page.getByLabel("My next learning action");
  const save = page.getByRole("button", { name: "Save next action" });
  const stale = await page.context().newPage();
  await stale.goto(page.url());
  await stale.getByLabel("My next learning action").waitFor();
  await plan.fill("Try a second query.");
  await save.click();
  await page.getByText("Next action saved.").waitFor();
  await stale.getByLabel("My next learning action").fill("Earlier draft.");
  await stale.getByRole("button", { name: "Save next action" }).click();
  await stale.getByRole("alert").filter({ hasText: "Your plan or profile changed" }).waitFor();
  await stale.close();
  await plan.fill("Try a third query.");
  await Promise.all([
    page.waitForResponse(r => r.request().method() === "POST" && new URL(r.url()).pathname === "/dashboard"),
    save.click(),
  ]);
  await page.reload();
  assert.equal(await plan.inputValue(), "Try a third query.");
  await plan.fill("");
  await save.click();
  await page.getByText("Next action cleared.").waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

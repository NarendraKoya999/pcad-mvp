import assert from "node:assert/strict";

export async function checkWeeklyReviews(page) {
  await page.getByRole("link", { name: "Weekly reviews", exact: true }).click();
  await page.getByLabel("Choose a date in another week").fill("2020-02-05");
  await page.getByRole("button", { name: "Open week" }).click();
  await page.getByText("No sessions logged. You can still write a review from memory.").waitFor();
  const next = page.getByLabel("What is one specific action I will try next week?");
  await next.fill("Write a query from memory");
  await page.getByLabel("What did I learn this week?").fill("Joins connect tables.");
  const activities = await page.context().newPage();
  await activities.goto(new URL("/dashboard", page.url()).href);
  await activities.getByRole("link", { name: "Activity history for Weekly dashboard check" }).click();
  async function logPractice(title) {
    await activities.getByRole("link", { name: "Log an activity" }).click();
    await activities.getByLabel("Activity title").fill(title);
    await activities.getByLabel("Activity type").selectOption("Practicing");
    await activities.getByLabel("Activity date").fill("2020-02-05");
    await activities.getByRole("button", { name: "Save activity" }).click();
    await activities.getByRole("heading", { name: title }).waitFor();
  }
  await logPractice("First historical practice");
  await page.getByRole("button", { name: "Save weekly review" }).click();
  await page.getByRole("alert").filter({ hasText: "Your weekly totals or timezone changed" }).waitFor();
  await page.getByRole("button", { name: "Refresh weekly figures" }).click();
  const practices = page.getByText("Practice sessions", { exact: true }).locator("..").locator("dd");
  await practices.filter({ hasText: /^1$/ }).waitFor();
  assert.equal(await next.inputValue(), "Write a query from memory");
  await page.getByRole("button", { name: "Save weekly review" }).click();
  await page.getByRole("heading", { name: "Saved weekly review" }).waitFor();
  await logPractice("Second historical practice");
  await activities.close();
  await page.getByRole("link", { name: "Weekly reviews", exact: true }).click();
  await page.getByRole("link", { name: "Week of 2020-02-03" }).click();
  await page.getByText("Joins connect tables.").waitFor();
  assert.equal(await practices.innerText(), "1");
  await page.getByRole("link", { name: "Edit review" }).click();
  await next.fill("Try an outer join");
  await page.getByRole("button", { name: "Save weekly review" }).click();
  await page.getByText("Try an outer join", { exact: true }).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole("link", { name: "Weekly reviews", exact: true }).click();
  await page.getByRole("link", { name: "Open this week’s review" }).click();
  await next.fill("Compare two query plans");
  await next.press("Tab");
  const copy = page.getByRole("checkbox", { name: "Also use this action as my current dashboard plan" });
  assert.ok(await copy.evaluate(el => el === document.activeElement));
  await page.keyboard.press("Space");
  assert.ok(await copy.isChecked());
  await page.keyboard.press("Tab");
  assert.ok(await page.getByRole("button", { name: "Save weekly review" }).evaluate(el => el === document.activeElement));
  await page.keyboard.press("Enter");
  await page.getByRole("heading", { name: "Saved weekly review" }).waitFor();
  await page.getByRole("link", { name: "Weekly reviews", exact: true }).click();
  await page.getByRole("link", { name: "Learning dashboard" }).click();
  assert.equal(await page.getByLabel("My next learning action").inputValue(), "Compare two query plans");
}

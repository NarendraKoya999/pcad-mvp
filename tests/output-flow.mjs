import assert from "node:assert/strict";

// Starts after the activity and reflection journeys on a disposable account.
export async function checkOutputs(page, goalTitle, activityTitle) {
  const outputs = page.getByRole("link", { name: "Completed outputs for " + goalTitle, exact: true });
  const dashboard = page.getByRole("link", { name: "Learning dashboard" });
  const total = n => page.getByText("Completed outputs across all goals · " + n, { exact: true });
  await total(0).waitFor();
  await outputs.click();
  for (const [title, linked] of [["Standalone exercise", false], ["Worked example", true]]) {
    await page.getByRole("link", { name: "Record an output" }).click();
    await page.getByLabel("Output title").fill(title);
    await page.getByLabel("Output type").selectOption("Coding exercise");
    await page.getByLabel("What did you complete?").fill("Ran a query and checked the matching rows.");
    await page.getByLabel("Completion date").fill("2026-01-15");
    if (linked) {
      const picker = page.getByLabel("Related activity (optional)");
      const value = await picker.getByRole("option", { name: activityTitle + " ·", exact: false }).getAttribute("value");
      await picker.selectOption(value);
      await page.getByLabel("Self-rated confidence (optional)").selectOption("4");
      await page.getByLabel("Link to your work (optional)").fill("https://example.org/query");
    }
    await page.getByRole("button", { name: "Save output" }).click();
    await page.getByRole("heading", { name: title }).waitFor();
  }
  await page.getByText("Self-rated confidence · 4 of 5").waitFor();
  assert.equal(await page.getByRole("link", { name: "View work" }).getAttribute("href"), "https://example.org/query");
  await page.getByRole("link", { name: "Edit Worked example" }).click();
  await page.getByRole("heading", { name: "Edit output" }).waitFor();
  const stale = await page.context().newPage();
  await stale.goto(page.url());
  await stale.getByLabel("Output title").waitFor();
  await page.getByLabel("Output title").fill("Checked example");
  await page.getByRole("button", { name: "Save output" }).click();
  await page.getByRole("heading", { name: "Checked example" }).waitFor();
  await stale.getByLabel("Output title").fill("Outdated title");
  await stale.getByRole("button", { name: "Save output" }).click();
  await stale.getByRole("alert").filter({ hasText: "This output changed or was removed." }).waitFor();
  await stale.close();
  await dashboard.click();
  await total(2).waitFor();
  await page.getByRole("link", { name: "Activity history for " + goalTitle, exact: true }).click();
  await page.getByRole("link", { name: "Edit " + activityTitle, exact: true }).click();
  await page.getByText("Delete activity", { exact: true }).click();
  await page.getByText(/Completed outputs stay with their goal/).waitFor();
  await page.getByRole("checkbox", { name: "Permanently delete this activity" }).check();
  await page.getByRole("button", { name: "Confirm deletion" }).click();
  await page.getByRole("heading", { name: "Activity history" }).waitFor();
  await dashboard.click();
  await total(2).waitFor();
  await outputs.click();
  await page.getByRole("heading", { name: "Checked example" }).waitFor();
  assert.equal(await page.getByRole("link", { name: activityTitle, exact: true }).count(), 0);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole("link", { name: "Edit Checked example" }).click();
  assert.equal(await page.getByLabel("Related activity (optional)").inputValue(), "");
  await page.getByText("Delete output", { exact: true }).click();
  await page.getByRole("checkbox", { name: "Permanently delete this output" }).check();
  await page.getByRole("button", { name: "Confirm deletion" }).click();
  await page.getByRole("heading", { name: "Standalone exercise" }).waitFor();
  await dashboard.click();
  await total(1).waitFor();
}

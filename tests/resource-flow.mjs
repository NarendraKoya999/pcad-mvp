import assert from "node:assert/strict";

// Start and finish on the dashboard of a disposable learner with two goals.
export async function checkResources(page, directGoal, activityGoal) {
  await page.getByRole("link", { name: "Saved resources" }).click();
  await page.getByRole("link", { name: "Add a resource" }).click();
  await page.getByLabel("Resource title").fill("SQL handbook");
  await page.getByLabel("Source type").selectOption("Book");
  await page.getByRole("checkbox", { name: directGoal, exact: true }).check();
  await page.getByRole("button", { name: "Save resource" }).click();
  await page.getByRole("heading", { name: "SQL handbook" }).waitFor();

  await page.getByRole("link", { name: "Learning dashboard" }).click();
  await page.getByRole("link", { name: "Activity history for " + activityGoal, exact: true }).click();
  for (const title of ["Read chapter one", "Practice chapter two"]) {
    await page.getByRole("link", { name: "Log an activity" }).click();
    await page.getByLabel("Activity title").fill(title);
    await page.getByLabel("Activity type").selectOption(title.startsWith("Read") ? "Reading" : "Practicing");
    await page.getByLabel("Saved resource (optional)").selectOption({ label: "SQL handbook" });
    await page.getByRole("button", { name: "Save activity" }).click();
    await page.getByRole("heading", { name: title }).waitFor();
  }
  await page.getByRole("link", { name: "Learning dashboard" }).click();
  await page.getByRole("link", { name: "Saved resources" }).click();
  for (const goal of [directGoal, activityGoal]) {
    await page.getByLabel("Goal", { exact: true }).selectOption({ label: goal });
    await page.getByLabel("Source type").selectOption("Book");
    await page.getByRole("button", { name: "Apply filters" }).click();
    await page.getByRole("heading", { name: "SQL handbook" }).waitFor();
    assert.equal(await page.locator("article").count(), 1);
  }
  await page.getByLabel("Source type").selectOption("Blog");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await page.getByText("No resources match these filters.").waitFor();
  await page.getByRole("link", { name: "Clear filters" }).click();
  await page.getByRole("link", { name: "Edit SQL handbook" }).click();
  await page.getByLabel("Resource title").fill("SQL reference");
  await page.getByLabel("Web address (optional)").fill("https://example.org/sql");
  await page.getByRole("button", { name: "Save resource" }).click();
  await page.getByRole("heading", { name: "SQL reference" }).waitFor();
  assert.equal(await page.getByRole("link", { name: "Open source" }).getAttribute("href"), "https://example.org/sql");
  await page.getByRole("link", { name: "Edit SQL reference" }).click();
  await page.getByText("Remove resource", { exact: true }).click();
  await page.getByRole("checkbox", { name: "Remove this saved resource" }).check();
  await page.getByRole("button", { name: "Confirm removal" }).click();
  await page.getByText("Save your first book, tutorial or other learning source.").waitFor();
  await page.getByRole("link", { name: "Learning dashboard" }).click();
  await page.getByRole("link", { name: "Activity history for " + activityGoal, exact: true }).click();
  await page.getByRole("heading", { name: "Practice chapter two" }).waitFor();
  await page.getByRole("heading", { name: "Read chapter one" }).waitFor();
  assert.equal(await page.getByRole("link", { name: "View saved resource" }).count(), 0);
  await page.getByRole("link", { name: "Learning dashboard" }).click();
}

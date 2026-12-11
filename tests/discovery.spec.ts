import { expect, test } from "@playwright/test";

test("home and navigation render with a loaded cover image", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Research worth building on." })).toBeVisible();
  await expect(page.locator(".hero-visual img")).toHaveJSProperty("complete", true);
  expect(await page.locator(".hero-visual img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "About" }).click();
  await expect(page.getByRole("heading", { name: "Submission guidelines" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("mobile navigation and research form fit a 390 px viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Repository" }).click();
  await expect(page.getByRole("heading", { name: "Research Repository" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Apply filters" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("unavailable record returns a friendly response", async ({ page }) => {
  const response = await page.goto("/research/not-a-record");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page unavailable" })).toBeVisible();
});

test("topic example fills the form and leaves the method note visible", async ({ page }) => {
  await page.goto("/explorer");
  await page.getByRole("button", { name: "Campus drainage and stormwater on university grounds" }).click();
  await expect(page.getByRole("textbox", { name: "Your proposed thesis idea" })).toHaveValue("Campus drainage and stormwater on university grounds");
  await expect(page.getByText("Scores estimate wording", { exact: false })).toBeVisible();
});

test("public catalog fetch failures have a usable fallback", async ({ page }) => {
  test.skip(process.env.TEST_DATABASE_UNAVAILABLE !== "1", "Requires an endpoint without the schema");
  await page.goto("/research");
  await expect(page.getByRole("heading", { name: "Research records could not be loaded" })).toBeVisible();
  await page.goto("/explorer");
  await page.getByRole("button", { name: "Campus drainage and stormwater on university grounds" }).click();
  await page.getByRole("button", { name: "Find related research" }).click();
  await expect(page.getByRole("heading", { name: "Topic search unavailable" })).toBeVisible();
});

test.describe("seeded database", () => {
  test.skip(process.env.TEST_DATABASE_READY !== "1", "Requires the setup and seed SQL");

  test("shows real statistics, seed labels, pagination and record detail", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Repository statistics" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Featured research" })).toBeVisible();
    await expect(page.getByText("Demonstration record", { exact: true }).first()).toBeVisible();
    await page.goto("/research");
    await expect(page.locator(".repository-results article")).toHaveCount(9);
    await page.getByRole("link", { name: "Next", exact: true }).click();
    await expect(page.getByText(/Page 2 of/)).toBeVisible();
    await page.locator(".repository-results article h3 a").first().click();
    await expect(page.getByRole("heading", { name: "Abstract", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Record information" })).toBeVisible();
    await expect(page.getByText("Demonstration record", { exact: true }).first()).toBeVisible();
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: "Copy citation" }).click();
    await expect(page.getByRole("button", { name: "Citation copied" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("demonstration record");
  });

  test("filters seeded records by full-text query, academic category, department, and year", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("searchbox", { name: "Search research" }).fill("stormwater runoff");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.getByRole("heading", { name: /Results for.*stormwater runoff/ })).toBeVisible();
    await expect(page.locator(".repository-results article").first()).toBeVisible();

    await page.getByLabel("Search terms").fill("");
    await page.getByLabel("Department").selectOption({ label: "Civil Engineering" });
    await page.getByRole("button", { name: "Apply filters" }).click();
    await expect(page.locator(".repository-results article").first()).toBeVisible();
    for (const item of await page.locator(".repository-results article .card-meta").all()) {
      await expect(item).toContainText("Civil Engineering");
    }

    await page.getByLabel("Department").selectOption("");
    await page.getByLabel("Research domain").selectOption({ label: "Human-Computer Interaction" });
    await page.getByRole("button", { name: "Apply filters" }).click();
    await expect(page.locator(".repository-results article").first()).toBeVisible();
    for (const item of await page.locator(".repository-results article .card-domain").all()) {
      await expect(item).toHaveText("Human-Computer Interaction");
    }

    await page.getByLabel("Research domain").selectOption("");
    await page.getByLabel("Publication year").selectOption("2024");
    await page.getByRole("button", { name: "Apply filters" }).click();
    await expect(page.locator(".repository-results article").first()).toBeVisible();
    for (const item of await page.locator(".repository-results article .card-year").all()) {
      await expect(item).toHaveText("2024");
    }
  });

  test("Topic Explorer returns scored records and reports an unrelated topic", async ({ page }) => {
    await page.goto("/explorer");
    await page.getByRole("button", { name: "Campus drainage and stormwater on university grounds" }).click();
    await page.getByRole("button", { name: "Find related research" }).click();
    await expect(page.getByRole("heading", { name: "Related research" })).toBeVisible();
    await expect(page.getByRole("meter", { name: "Text similarity score" }).first()).toBeVisible();
    await expect(page.locator(".match-card a").first()).toHaveAttribute("href", /\/research\/[a-f0-9-]{36}/);

    await page.getByRole("textbox", { name: "Your proposed thesis idea" }).fill("zyzzyva qxz brrtf vvvzz prz");
    await page.getByRole("button", { name: "Find related research" }).click();
    await expect(page.getByRole("heading", { name: "No close matches found" })).toBeVisible();
  });
});

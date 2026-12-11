import { expect, test } from "@playwright/test";

test("home opens in the repository and navigation reaches project information", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Research Repository" })).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Search research" })).toBeVisible();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "About the archive" }).click();
  await expect(page.getByRole("heading", { name: "Submission guidelines" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("mobile navigation and research form fit a 390 px viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const repository = page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Repository" });
  await expect(repository).toBeFocused();
  await repository.press("Escape");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
  await page.getByRole("button", { name: "Open menu" }).click();
  await repository.click();
  await expect(page.getByRole("heading", { name: "Research Repository" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Apply filters" })).not.toBeVisible();
  await page.getByRole("button", { name: "Filters", exact: true }).click();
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
  await page.goto("/research?q=transport&year=2024");
  await expect(page.getByRole("heading", { name: "Research records could not be loaded" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Try again" })).toHaveAttribute("href", "/research?q=transport&year=2024");
  await page.goto("/explorer");
  const idea = "Campus drainage and stormwater on university grounds";
  await page.getByRole("textbox", { name: "Your proposed thesis idea" }).fill(idea);
  await expect(page.getByText(`${idea.length} of 600 characters`)).toBeVisible();
  await page.getByRole("button", { name: "Find related research" }).click();
  await expect(page.getByRole("heading", { name: "Topic search unavailable" })).toBeVisible();
});

test.describe("seeded database", () => {
  test.skip(process.env.TEST_DATABASE_READY !== "1", "Requires the setup and seed SQL");

  test("lists records and opens a citable demonstration record", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".repository-results article")).toHaveCount(9);
    await page.goto("/research");
    await expect(page.locator(".repository-results article")).toHaveCount(9);
    await page.getByRole("link", { name: "Next", exact: true }).click();
    await expect(page.getByText(/Page 2 of/)).toBeVisible();
    await page.goto("/research?q=stormwater%20runoff");
    await page.locator(".repository-results article").filter({ hasText: "Demonstration record" }).first().locator("h3 a").click();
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

    await page.getByRole("searchbox", { name: "Search research" }).fill("");
    await page.getByLabel("Department").selectOption({ label: "Civil Engineering" });
    await page.getByRole("button", { name: "Apply filters" }).click();
    await expect(page.locator(".repository-results article").first()).toBeVisible();
    for (const item of await page.locator(".repository-results article .row-byline").all()) {
      await expect(item).toContainText("Civil Engineering");
    }

    await page.getByLabel("Department").selectOption("");
    await page.getByLabel("Research domain").selectOption({ label: "Human-Computer Interaction" });
    await page.getByRole("button", { name: "Apply filters" }).click();
    await expect(page.locator(".repository-results article").first()).toBeVisible();
    for (const item of await page.locator(".repository-results article .row-domain").all()) {
      await expect(item).toHaveText("Human-Computer Interaction");
    }

    await page.getByLabel("Research domain").selectOption("");
    await page.getByLabel("Year").selectOption("2024");
    await page.getByRole("button", { name: "Apply filters" }).click();
    await expect(page.locator(".repository-results article").first()).toBeVisible();
    for (const item of await page.locator(".repository-results article .row-year").all()) {
      await expect(item).toContainText("2024");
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

test("verified RUET records show source provenance and a documented date", async ({ page }) => {
  test.skip(process.env.TEST_RUET_IMPORT !== "1", "Requires the verified RUET import");
  await page.goto("/research?q=thesis");
  await expect(page.getByText("Source verified", { exact: true }).first()).toBeVisible();
  const result = page.locator(".repository-results article").filter({ hasText: "Source verified" }).first();
  await expect(result.locator(".row-type")).toBeVisible();
  await result.locator("h3 a").click();
  await expect(page.getByRole("heading", { name: "Record information" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Available resources" })).toBeVisible();
});

test("sidebar uses the official RUET emblem with the university name", async ({ page }) => {
  await page.goto("/");
  const university = page.getByRole("link", { name: "Rajshahi University of Engineering & Technology", exact: true });
  await expect(university).toHaveAttribute("href", "https://www.ruet.ac.bd/");
  await expect.poll(() => university.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(university).toBeVisible();
});

test("uses the publisher and PDF for an article and shows supervision evidence for an unlinked thesis", async ({ page }) => {
  test.skip(process.env.TEST_RUET_IMPORT !== "1", "Requires the expanded verified RUET import");
  await page.goto("/research?q=BengaliNet");
  await expect(page.getByRole("link", { name: "Publication", exact: true })).toHaveAttribute("href", "https://www.mdpi.com/2076-3417/11/15/6845");
  await page.getByRole("link", { name: /BengaliNet/ }).click();
  await expect(page.getByRole("link", { name: /^Open publication/ })).toHaveAttribute("href", "https://www.mdpi.com/2076-3417/11/15/6845");
  await expect(page.getByRole("link", { name: /^Read PDF/ })).toHaveAttribute("href", /applsci-11-06845\.pdf$/);

  await page.goto("/research/1a39dde4-e178-7bd9-e887-e0aad7f7036d");
  await expect(page.getByText("No public copy is linked.", { exact: false })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Open publication/ })).toHaveCount(0);
  const evidence = page.getByRole("region", { name: "Source verification" });
  await expect(evidence.getByRole("link", { name: /^www\.ipe\.ruet\.ac\.bd/ })).toHaveAttribute("href", "https://www.ipe.ruet.ac.bd/Asadujjaman");
});

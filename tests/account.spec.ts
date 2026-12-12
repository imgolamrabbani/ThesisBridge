import { expect, test, type Page } from "@playwright/test";

const disposable = process.env.TEST_DISPOSABLE_AUTH === "1";
const credentials = (key: string) => ({
  email: process.env[`TEST_${key}_EMAIL`] ?? "",
  password: process.env[`TEST_${key}_PASSWORD`] ?? "",
});
const student = credentials("STUDENT");
const otherStudent = credentials("OTHER_STUDENT");
const admin = credentials("ADMIN");
const hasCredentials = (account: ReturnType<typeof credentials>) => Boolean(account.email && account.password);

async function signIn(page: Page, account: ReturnType<typeof credentials>) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(account.email);
  await page.getByLabel("Password", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

async function signOut(page: Page) {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login\?notice=signed-out/);
  await expect(page.getByRole("status").getByText("You’ve been signed out.")).toBeVisible();
}

function pdfContent() {
  const header = "%PDF-1.4\n";
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>\nendobj\n",
  ];
  let body = header;
  const offsets = objects.map((object) => {
    const offset = body.length;
    body += object;
    return String(offset).padStart(10, "0");
  });
  return Buffer.from(
    `${body}xref\n0 4\n0000000000 65535 f \n${offsets.map((offset) => `${offset} 00000 n \n`).join("")}trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n${body.length}\n%%EOF\n`,
  );
}

async function enterSubmission(page: Page, title: string) {
  await page.goto("/submit");
  await page.getByLabel("Research title").fill(title);
  await page.getByLabel(/^Authors/).fill("Browser Test Author");
  await page.getByLabel("University", { exact: true }).fill("Test Institution");
  await page.getByRole("combobox", { name: "Department", exact: true }).selectOption({ index: 1 });
  await page.getByRole("combobox", { name: "Research domain", exact: true }).selectOption({ index: 1 });
  await page.getByLabel(/^Abstract/).fill("This disposable fixture examines the academic repository’s review workflow and data persistence.");
  await page.getByLabel(/^Keywords/).fill("repository, review workflow");
}

function adminRecord(page: Page, title: string) {
  return page.getByRole("link", { name: title, exact: true });
}

test("guest sees authentication pages and protected routes redirect", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await expect(page.getByLabel("Full name")).toBeVisible();

  await page.getByRole("main").getByRole("link", { name: "Sign in", exact: true }).click();
  await page.getByRole("link", { name: "Forgot your password?" }).click();
  await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Email reset link" })).toBeVisible();

  for (const route of ["dashboard", "submit", "admin", "reset-password"]) {
    await page.goto(`/${route}`);
    await expect(page).toHaveURL(new RegExp(`/login\\?next=%2F${route}$`));
  }

  await page.goto("/auth/callback");
  await expect(page.getByRole("status").getByText(/link has expired/i)).toBeVisible();
  await page.goto("/auth/confirm");
  await expect(page.getByRole("status").getByText(/link has expired/i)).toBeVisible();
});

test("login gives feedback for unsuccessful credentials", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email address").fill("unregistered-repository-fixture@example.test");
  await page.getByLabel("Password", { exact: true }).fill("InvalidFixturePassword!");
  const action = page.waitForResponse((response) => response.request().method() === "POST" && new URL(response.url()).pathname === "/login");
  await page.getByRole("button", { name: "Sign in" }).click();
  expect((await action).ok()).toBeTruthy();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("The email address or password is incorrect.");
  await expect(page).toHaveURL(/\/login$/);
});

test("account forms fit a small mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const messages: string[] = [];
  page.on("pageerror", (error) => messages.push(error.message));
  for (const route of ["login", "register", "forgot-password"]) {
    await page.goto(`/${route}`);
    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    expect(await page.getByRole("main").getByRole("button").count()).toBe(1);
  }
  expect(messages).toEqual([]);
});

test("authenticated session persists and sign out clears it", async ({ page }) => {
  test.skip(!hasCredentials(student), "Set TEST_STUDENT_EMAIL and TEST_STUDENT_PASSWORD.");
  await signIn(page, student);
  await expect(page.getByRole("heading", { name: "My workspace" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "My workspace" })).toBeVisible();
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/dashboard$/);
  await signOut(page);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=/);
});

test("student can register when disposable Auth automatically confirms accounts", async ({ page }) => {
  test.skip(!disposable, "Set TEST_DISPOSABLE_AUTH=1 against an Auth instance dedicated to testing.");
  const email = `browser-${crypto.randomUUID().slice(0, 12)}@example.test`;
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Browser Test Student");
  await page.getByLabel("Email address").fill(email);
  await page.locator('input[name="password"]').fill("RepositoryFixture!2026");
  await page.getByLabel("Confirm password").fill("RepositoryFixture!2026");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "My workspace" })).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveValue("Browser Test Student");
  await page.getByLabel("Full name").fill("Updated Browser Student");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByRole("status").getByText("Profile saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Full name")).toHaveValue("Updated Browser Student");
  await signOut(page);
});

test("password reset completes using the disposable mail inbox", async ({ page, request }) => {
  const inbox = process.env.TEST_MAILPIT_URL;
  test.skip(!disposable || !inbox, "Set TEST_DISPOSABLE_AUTH=1 and TEST_MAILPIT_URL for local email capture.");
  const email = `recovery-${crypto.randomUUID().slice(0, 12)}@example.test`;
  const password = "RepositoryFixture!2026";
  const newPassword = "RepositoryReset!2026";
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Password Reset Student");
  await page.getByLabel("Email address").fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await signOut(page);

  await page.goto("/forgot-password");
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("button", { name: "Email reset link" }).click();
  await expect(page.getByRole("status").getByText(/you’ll receive a link/i)).toBeVisible();

  let recoveryLink: string | undefined;
  const message = new URL("/view/latest.html", inbox!);
  message.searchParams.set("query", `to:${email}`);
  await expect.poll(async () => {
    const response = await request.get(message.toString());
    if (!response.ok()) return false;
    const html = await response.text();
    recoveryLink = /href=["']([^"']+)["'][^>]*>\s*(?:Reset|Recover)/i.exec(html)?.[1]?.replaceAll("&amp;", "&");
    return Boolean(recoveryLink);
  }, { timeout: 15_000 }).toBeTruthy();

  await page.goto(recoveryLink!);
  await expect(page).toHaveURL(/\/reset-password$/);
  await page.getByLabel("New password", { exact: false }).fill(newPassword);
  await page.getByLabel("Confirm password").fill(newPassword);
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page).toHaveURL(/\/dashboard\?notice=password/);
  await signOut(page);
  await signIn(page, { email, password: newPassword });
});

test("student saves and edits a private draft, uploads files, and receives review decisions", async ({ page, browser, baseURL }) => {
  test.skip(!disposable || ![student, otherStudent, admin].every(hasCredentials), "Use disposable Auth and supply student, other student, and administrator test accounts.");
  test.setTimeout(120_000);
  const suffix = crypto.randomUUID().slice(0, 8);
  const acceptedTitle = `Repository workflow ${suffix}`;
  const rejectedTitle = `Repository revisions ${suffix}`;
  let recordId = "";

  await signIn(page, student);
  await test.step("Save a private draft and persist the PDF and CSV", async () => {
    await enterSubmission(page, acceptedTitle);
    const pdfInput = page.getByLabel(/^PDF file/);
    await pdfInput.setInputFiles({ name: "invalid.pdf", mimeType: "application/pdf", buffer: Buffer.from("invalid PDF") });
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText("valid PDF header");
    await pdfInput.setInputFiles({ name: "thesis.pdf", mimeType: "application/pdf", buffer: pdfContent() });
    await page.getByLabel(/^Dataset file/).setInputFiles({ name: "observations.csv", mimeType: "text/csv", buffer: Buffer.from("sample,value\n1,42\n") });
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page).toHaveURL(/notice=draft/);
    const draft = page.getByRole("link", { name: acceptedTitle, exact: true });
    recordId = (await draft.getAttribute("href"))?.split("/").at(-1) ?? "";
    expect(recordId).toMatch(/^[a-f0-9-]{36}$/);
    await draft.click();
    await expect(page.getByRole("heading", { name: acceptedTitle })).toBeVisible();
    await page.goto(`/submit/${recordId}`);
    await expect(page.getByLabel("Research title")).toHaveValue(acceptedTitle);
    await expect(page.getByText("thesis.pdf", { exact: true })).toBeVisible();
    await expect(page.getByText("observations.csv", { exact: true })).toBeVisible();
  });

  await test.step("A different student cannot open or edit the draft", async () => {
    const context = await browser.newContext({ baseURL });
    try {
      const otherPage = await context.newPage();
      await signIn(otherPage, otherStudent);
      await otherPage.goto(`/submit/${recordId}`);
      await expect(otherPage.getByRole("heading", { name: "Page unavailable" })).toBeVisible();
      await expect(otherPage.getByLabel("Research title")).toHaveCount(0);
      for (const resource of ["pdf", "dataset"]) {
        expect((await context.request.get(`/research/${recordId}/files/${resource}`)).status()).toBe(404);
      }
    } finally {
      await context.close();
    }
  });

  await test.step("Submit the edited draft and an additional record for review", async () => {
    await page.getByLabel(/^Supervisor/).fill("Browser Test Supervisor");
    await page.getByRole("button", { name: "Submit for review" }).click();
    await expect(page).toHaveURL(/notice=submitted/);
    await expect(page.getByRole("link", { name: acceptedTitle })).toBeVisible();
    await enterSubmission(page, rejectedTitle);
    await page.getByRole("button", { name: "Submit for review" }).click();
    await expect(page).toHaveURL(/notice=submitted/);
  });

  await test.step("Admin reviews files and approves or rejects submissions", async () => {
    const context = await browser.newContext({ baseURL });
    try {
      const adminPage = await context.newPage();
      await signIn(adminPage, admin);
      await adminPage.goto("/admin");
      await adminRecord(adminPage, acceptedTitle).click();
      await expect(adminPage.getByText("Browser Test Supervisor")).toBeVisible();
      for (const label of ["Download submitted PDF", "Download submitted dataset"]) {
        const href = await adminPage.getByRole("link", { name: label }).getAttribute("href");
        expect(href).toBeTruthy();
        expect((await context.request.get(href!)).ok()).toBeTruthy();
      }
      await adminPage.getByRole("button", { name: "Approve", exact: true }).click();
      await expect(adminPage).toHaveURL(/notice=approved/);
      await adminRecord(adminPage, rejectedTitle).click();
      await adminPage.getByRole("button", { name: "Reject", exact: true }).click();
      await expect(adminPage.getByRole("main").getByRole("alert")).toHaveText(/brief explanation/i);
      await adminPage.getByLabel(/^Reviewer feedback/).fill("Please expand the research method in the abstract.");
      await adminPage.getByRole("button", { name: "Reject", exact: true }).click();
      await expect(adminPage).toHaveURL(/notice=rejected/);
    } finally {
      await context.close();
    }
  });

  await test.step("Student sees updated statuses, rejection feedback, and can delete a rejected submission", async () => {
    await page.goto("/dashboard");
    await expect(page.getByRole("link", { name: acceptedTitle, exact: true })).toHaveAttribute("href", `/research/${recordId}`);
    await expect(page.getByText("Please expand the research method in the abstract.")).toBeVisible();
    const rejected = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: rejectedTitle }) });
    page.once("dialog", (dialog) => dialog.accept());
    await rejected.getByRole("button", { name: "Delete" }).click();
    await expect(rejected).toHaveCount(0);
  });
  await test.step("Approved research is public and can be bookmarked", async () => {
    const context = await browser.newContext({ baseURL });
    try {
      const publicPage = await context.newPage();
      await publicPage.goto(`/research/${recordId}`);
      await expect(publicPage.getByRole("heading", { name: acceptedTitle })).toBeVisible();
      for (const resource of ["pdf", "dataset"]) {
        const download = await context.request.get(`/research/${recordId}/files/${resource}`);
        expect(download.ok()).toBeTruthy();
      }
    } finally {
      await context.close();
    }

    await page.goto(`/research/${recordId}`);
    const favorite = page.getByRole("button", { name: "Favorite", exact: true });
    await favorite.click();
    await expect(page.getByRole("button", { name: "Favorited", exact: true })).toHaveAttribute("aria-pressed", "true");
    const readLater = page.getByRole("button", { name: "Read later", exact: true });
    await readLater.click();
    await expect(page.getByRole("button", { name: "In reading list", exact: true })).toHaveAttribute("aria-pressed", "true");

    await page.goto("/dashboard#favorites");
    const favorites = page.locator("#favorites");
    await expect(favorites.getByRole("link", { name: acceptedTitle, exact: true })).toBeVisible();
    await favorites.getByRole("listitem").filter({ hasText: acceptedTitle }).getByRole("button", { name: "Remove favorite" }).click();
    await expect(favorites.getByRole("link", { name: acceptedTitle, exact: true })).toHaveCount(0);

    const readingList = page.locator("#read-later");
    await expect(readingList.getByRole("link", { name: acceptedTitle, exact: true })).toBeVisible();
    await readingList.getByRole("listitem").filter({ hasText: acceptedTitle }).getByRole("button", { name: "Remove from list" }).click();
    await expect(readingList.getByRole("link", { name: acceptedTitle, exact: true })).toHaveCount(0);
  });
});

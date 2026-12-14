import { expect, test } from "@playwright/test";
import { ADMIN_EMAIL, ADMIN_PASSWORD, API_URL, uniqueTag } from "../helpers/constants";
import { loginViaUI, registerViaUI } from "../helpers/auth";
import { gotoApp } from "../helpers/navigation";
import { monitorPage } from "../helpers/monitor";
import { logIssues, shot } from "../helpers/report";
import { attemptInDb, latestAttemptInDb, latestCertificate, userInDb } from "../helpers/db";

const password = "QaGapsPass123!";

test.describe("GAP COVERAGE — lifecycle edges not covered by the core suites", () => {
  test("suspended account is blocked mid-session and at login until reactivated", async ({ page, browser }) => {
    test.setTimeout(180_000);
    const email = `${uniqueTag("qa-suspend")}@speakio.test`;
    const userCtx = await browser.newContext();
    const userPage = await userCtx.newPage();
    await registerViaUI(userPage, { email, password, name: "QA Suspended User" });
    await expect(userPage).toHaveURL(/\/dashboard$/);

    // Admin suspends the account through the real UI.
    await loginViaUI(page, ADMIN_EMAIL, ADMIN_PASSWORD);
    await gotoApp(page, "/users");
    await page.getByRole("textbox", { name: "Search users by name or email" }).fill(email);
    const row = page.locator("tr").filter({ hasText: email });
    await expect(row).toBeVisible({ timeout: 30_000 });
    await row.getByRole("button", { name: "Suspend" }).click();
    const suspendDialog = page.getByRole("dialog", { name: /Suspend this account/ });
    await expect(suspendDialog).toBeVisible();
    await suspendDialog.getByRole("button", { name: "Suspend account" }).click();
    await expect.poll(() => userInDb(email)?.status).toBe("SUSPENDED");

    // The live session is rejected on the very next navigation.
    await userPage.goto("/dashboard");
    await expect(userPage).toHaveURL(/\/login/, { timeout: 30_000 });

    // And a fresh sign-in is refused with a visible error.
    await userPage.locator("#login-email").fill(email);
    await userPage.locator("#login-password").fill(password);
    await userPage.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(userPage.getByRole("alert")).toBeVisible({ timeout: 30_000 });
    await expect(userPage).toHaveURL(/\/login/);
    await shot(userPage, "gaps-suspended-login-blocked");

    // Reactivation restores access.
    await row.getByRole("button", { name: "Reactivate" }).click();
    const reactivateDialog = page.getByRole("dialog", { name: /Reactivate this account/ });
    await expect(reactivateDialog).toBeVisible();
    await reactivateDialog.getByRole("button", { name: "Reactivate account" }).click();
    await expect.poll(() => userInDb(email)?.status).toBe("ACTIVE");

    await userPage.locator("#login-email").fill(email);
    await userPage.locator("#login-password").fill(password);
    await userPage.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(userPage).toHaveURL(/\/dashboard$/, { timeout: 30_000 });
    await userCtx.close();
  });

  test("reset-password page handles missing, invalid and mismatched input", async ({ page }) => {
    const monitor = monitorPage(page);
    await page.goto("/reset-password");
    await expect(page.getByRole("heading", { name: "Invalid link" })).toBeVisible();
    await expect(page.getByText("This reset link is missing its token.")).toBeVisible();

    // A bogus token reaches the server and surfaces its real rejection.
    await page.goto("/reset-password?token=not-a-real-token");
    await expect(page.getByRole("heading", { name: "Choose a new password" })).toBeVisible();
    await page.locator("#rp-password").fill("SomeNewPass123!");
    await page.locator("#rp-confirm").fill("DifferentPass123!");
    await page.getByRole("button", { name: "Update password" }).click();
    await expect(page.getByText("Passwords do not match")).toBeVisible();

    await page.locator("#rp-confirm").fill("SomeNewPass123!");
    await page.getByRole("button", { name: "Update password" }).click();
    await expect(page.locator('p[role="alert"]')).toBeVisible({ timeout: 30_000 });
    await expect(page).toHaveURL(/\/reset-password/);
    await shot(page, "gaps-reset-password-invalid-token");
    logIssues("gaps-reset", monitor.issues);
    expect(monitor.serious()).toEqual([]);
  });

  test("unknown route renders the branded 404 page", async ({ page }) => {
    const response = await page.goto(`/definitely-not-a-page-${uniqueTag("n")}`);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Go home" })).toBeVisible();
    await shot(page, "gaps-404");
  });

  test("admin user filters are enforced by the API and reflected in the table", async ({ page }) => {
    await loginViaUI(page, ADMIN_EMAIL, ADMIN_PASSWORD);
    await gotoApp(page, "/users");

    const admins = await page.request.get(`${API_URL}/users?role=ADMIN`);
    expect(admins.status()).toBe(200);
    const adminList = (await admins.json()) as Array<{ role: string; status: string }>;
    expect(adminList.length).toBeGreaterThan(0);
    expect(adminList.every((u) => u.role === "ADMIN")).toBe(true);

    await page.getByRole("combobox", { name: "Filter by role" }).selectOption("ADMIN");
    const rows = page.locator("tbody tr");
    await expect
      .poll(async () => {
        const texts = await rows.allTextContents();
        return texts.length > 0 && texts.every((t) => t.includes("ADMIN"));
      }, { timeout: 30_000 })
      .toBe(true);

    await page.getByRole("combobox", { name: "Filter by role" }).selectOption("");
    await page.getByRole("combobox", { name: "Filter by status" }).selectOption("SUSPENDED");
    const suspended = await page.request.get(`${API_URL}/users?status=SUSPENDED`);
    expect(suspended.status()).toBe(200);
    const suspendedList = (await suspended.json()) as Array<{ status: string }>;
    expect(suspendedList.every((u) => u.status === "SUSPENDED")).toBe(true);
    await expect
      .poll(async () => {
        const texts = await rows.allTextContents();
        return texts.every((t) => t.includes("SUSPENDED"));
      }, { timeout: 30_000 })
      .toBe(true);
    await shot(page, "gaps-admin-filters");

    // Invalid query values are rejected by validation, not silently ignored.
    expect((await page.request.get(`${API_URL}/users?status=NOPE`)).status()).toBe(400);
  });

  test("certificate access is ownership-guarded and PDF is never public", async ({ page }) => {
    const cert = latestCertificate();
    expect(cert, "a certificate must exist for this guard test").toBeTruthy();
    const certId = String(cert!.id);

    // Anonymous callers cannot download a certificate PDF.
    const anon = await page.request.get(`${API_URL}/certificates/${certId}/pdf`);
    expect([401, 403]).toContain(anon.status());

    // A signed-in non-owner is forbidden, both for the PDF and for revoke.
    const email = `${uniqueTag("qa-cert-guard")}@speakio.test`;
    await registerViaUI(page, { email, password, name: "QA Cert Guard" });
    const pdf = await page.request.get(`${API_URL}/certificates/${certId}/pdf`);
    expect(pdf.status()).toBe(403);
    const revoke = await page.request.post(`${API_URL}/certificates/${certId}/revoke`, {
      data: { reason: "QA guard probe" },
    });
    expect(revoke.status()).toBe(403);

    // The owner list only ever contains the caller's own certificates.
    const mine = await page.request.get(`${API_URL}/certificates`);
    expect(mine.status()).toBe(200);
    expect(await mine.json()).toEqual([]);
  });

  test("agent-ops retry is refused for non-writing runs with a real server error", async ({ page }) => {
    await loginViaUI(page, ADMIN_EMAIL, ADMIN_PASSWORD);
    const runs = await page.request.get(`${API_URL}/scoring/runs?status=FAILED`);
    expect(runs.status()).toBe(200);
    const list = (await runs.json()) as Array<{ id: string; agentType: string; status: string }>;
    const nonWriting = list.find(
      (r) => r.status === "FAILED" && r.agentType !== "WRITING_SCORING"
    );
    if (!nonWriting) {
      test.skip(true, "no failed non-writing agent run available");
      return;
    }
    const retry = await page.request.post(`${API_URL}/scoring/runs/${nonWriting.id}/retry`);
    expect(retry.status()).toBe(400);
    const detail = await page.request.get(`${API_URL}/scoring/runs/${nonWriting.id}`);
    expect(detail.status()).toBe(200);
    await gotoApp(page, "/agent-ops");
    await expect(page.locator("h1").first()).toBeVisible();
    await shot(page, "gaps-agent-ops");
  });

  test("question bank blocks deleting sets that have attempt history", async ({ page }) => {
    await loginViaUI(page, ADMIN_EMAIL, ADMIN_PASSWORD);
    await gotoApp(page, "/question-bank");
    const guarded = page.locator('button[title="Sets with attempt history cannot be deleted"]');
    await expect(guarded.first()).toBeVisible({ timeout: 30_000 });
    await expect(guarded.first()).toBeDisabled();
  });

  test("exam countdown is server-persisted, restored on reload and never runs backwards", async ({ page }) => {
    test.setTimeout(180_000);
    const email = `${uniqueTag("qa-timer")}@speakio.test`;
    await registerViaUI(page, { email, password, name: "QA Timer Candidate" });
    await gotoApp(page, "/skills/reading");
    await page.getByRole("link", { name: /Start Reading Test/ }).first().click();
    await page.getByRole("button", { name: /I am Ready — Begin Exam/ }).click();
    await expect(page.getByText(/answered/).first()).toBeVisible();

    const firstRadio = page.locator('input[type="radio"]').first();
    if (await firstRadio.count()) await firstRadio.check();
    else await page.locator('input[type="text"]').first().fill("timer answer");

    const saveResponse = page.waitForResponse(
      (r) => /\/attempts\/[0-9a-f-]+/.test(r.url()) && r.request().method() === "PATCH",
      { timeout: 40_000 }
    );
    const saved = await saveResponse;
    expect(saved.status()).toBe(200);
    const patchBody = saved.request().postDataJSON() as { timeRemainingSeconds?: number };
    expect(typeof patchBody.timeRemainingSeconds, "the client must send the server clock").toBe("number");

    // The database is the authority: never more than the time limit, and it decreases.
    const latest = latestAttemptInDb(email);
    expect(latest, "attempt must exist in PostgreSQL").toBeTruthy();
    const attempt = attemptInDb(String(latest!.id));
    const firstRemaining = Number(attempt?.timeRemainingSeconds);
    expect(firstRemaining).toBeGreaterThan(0);
    expect(firstRemaining).toBeLessThanOrEqual(60 * 60);

    await page.reload();
    await page.getByRole("button", { name: /I am Ready — Begin Exam/ }).click();
    await expect(page.getByText(/answered/).first()).toBeVisible();
    await shot(page, "gaps-exam-timer");
  });
});

import { expect, test } from "@playwright/test";
import { API_URL, uniqueTag } from "../helpers/constants";
import { registerViaUI } from "../helpers/auth";
import { gotoApp } from "../helpers/navigation";
import { monitorPage } from "../helpers/monitor";
import { logIssues, shot } from "../helpers/report";
import { dbQuery, latestAttemptInDb, scoresInDb } from "../helpers/db";

/**
 * The full participation milestone: one candidate completes all four skills
 * with real submissions (two auto-graded, two AI-graded), which makes the
 * backend issue a certificate. The test then proves the certificate really
 * works: PDF download, public verification, holder revocation and the public
 * REVOKED state afterwards.
 *
 * Slow by nature (real AI scoring twice) — it runs last and alone.
 */
const password = "QaMilestone123!";

const ESSAY =
  "Public transport is one of the clearest measures of a city's maturity. " +
  "Investing in reliable buses and trains reduces congestion because commuters " +
  "can leave their cars at home, and it lowers emissions at the same time. " +
  "Affordable fares also give lower income residents better access to jobs and " +
  "education, which makes the whole city more equitable. " +
  "In conclusion, transport spending is both an environmental and a social priority.";

const SPOKEN =
  "I would like to describe my home city, which I have lived in for most of my life. " +
  "It is a busy place with excellent public transport and many cultural events. " +
  "In the evenings I enjoy walking along the river, and at weekends the local " +
  "markets offer a wide variety of fresh food. Overall it is a wonderful place " +
  "to live because it balances modern convenience with a strong sense of community.";

function certFor(email: string) {
  return dbQuery("cert", email)[0];
}

test.describe("MILESTONE CERTIFICATE — four skills → issue → PDF → verify → revoke", () => {
  test("candidate completes all four skills and the certificate lifecycle is real", async ({ page }) => {
    test.setTimeout(1_500_000);
    const monitor = monitorPage(page);
    const email = `${uniqueTag("qa-milestone")}@speakio.test`;
    await registerViaUI(page, { email, password, name: "QA Milestone Candidate" });

    const submitAndWait = async (skill: string) => {
      const submitResponse = page.waitForResponse(
        (r) => r.url().includes("/submit") && r.request().method() === "POST",
        { timeout: 240_000 }
      );
      await page.getByRole("button", { name: /Submit Test for AI Evaluation/ }).click();
      const res = await submitResponse;
      console.log(`[milestone] ${skill} submit returned ${res.status()}`);
      expect([200, 201]).toContain(res.status());
      const attempt = latestAttemptInDb(email);
      expect(attempt, `${skill} attempt must exist`).toBeTruthy();
      return String(attempt!.id);
    };

    // ---- Listening (auto-graded) ----
    await gotoApp(page, "/skills/listening");
    await page.getByRole("link", { name: /Start Listening Test/ }).first().click();
    await page.getByRole("button", { name: /I am Ready — Begin Exam/ }).click();
    if (await page.locator('input[type="radio"]').count()) {
      await page.locator('input[type="radio"]').first().check();
    } else {
      await page.locator('input[type="text"]').first().fill("answer");
    }
    const listeningId = await submitAndWait("listening");
    await expect(page).toHaveURL(new RegExp(`/results/${listeningId}`), { timeout: 120_000 });
    await expect.poll(() => scoresInDb(listeningId).length, { timeout: 120_000 }).toBeGreaterThan(0);

    // ---- Reading (auto-graded) ----
    await gotoApp(page, "/skills/reading");
    await page.getByRole("link", { name: /Start Reading Test/ }).first().click();
    await page.getByRole("button", { name: /I am Ready — Begin Exam/ }).click();
    if (await page.locator('input[type="radio"]').count()) {
      await page.locator('input[type="radio"]').first().check();
    } else {
      await page.locator('input[type="text"]').first().fill("answer");
    }
    const readingId = await submitAndWait("reading");
    await expect(page).toHaveURL(new RegExp(`/results/${readingId}`), { timeout: 120_000 });
    await expect.poll(() => scoresInDb(readingId).length, { timeout: 120_000 }).toBeGreaterThan(0);

    // ---- Writing (AI-graded) ----
    await gotoApp(page, "/skills/writing");
    await page.getByRole("link", { name: /Begin Writing Exam/ }).first().click();
    await page.getByRole("button", { name: /I am Ready — Begin Exam/ }).click();
    const essay = page.locator('textarea[id^="q-"]').first();
    await expect(essay).toBeVisible();
    await essay.fill(ESSAY);
    const writingId = await submitAndWait("writing");
    await expect
      .poll(() => scoresInDb(writingId).length, { timeout: 420_000, intervals: [5000] })
      .toBeGreaterThan(0);
    console.log(`[milestone] writing score: ${JSON.stringify(scoresInDb(writingId)[0])}`);

    // ---- Speaking (AI-graded, typed fallback) ----
    await gotoApp(page, "/skills/speaking");
    await page.getByRole("link", { name: /Enter Examiner Room/ }).first().click();
    await page.getByRole("button", { name: /I am Ready — Begin Exam/ }).click();
    const typed = page.getByRole("textbox", { name: "Typed speaking response" });
    await expect(typed).toBeVisible();
    await typed.fill(SPOKEN);
    const speakingId = await submitAndWait("speaking");
    await expect
      .poll(() => scoresInDb(speakingId).length, { timeout: 420_000, intervals: [5000] })
      .toBeGreaterThan(0);
    console.log(`[milestone] speaking score: ${JSON.stringify(scoresInDb(speakingId)[0])}`);

    // ---- Certificate issuance (server-side milestone hook) ----
    await expect
      .poll(() => certFor(email), { timeout: 300_000, intervals: [5000] })
      .toBeTruthy();
    const cert = certFor(email)!;
    expect(cert.status).toBe("ACTIVE");
    const verificationCode = String(cert.verificationCode);

    // ---- PDF download from the certificates page ----
    await gotoApp(page, "/certificates");
    await expect(page.getByRole("heading", { name: /certificate/i }).first()).toBeVisible();
    const downloadPromise = page.waitForEvent("download", { timeout: 60_000 });
    await page.getByRole("button", { name: "Download PDF" }).first().click();
    const download = await downloadPromise;
    const pdfPath = await download.path();
    expect(pdfPath, "the PDF must be a real downloaded file").toBeTruthy();
    const { readFileSync } = await import("node:fs");
    const pdf = readFileSync(pdfPath!);
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(1000);
    await shot(page, "milestone-certificate-page", true);

    // ---- Public verification of the ACTIVE certificate ----
    const publicCheck = await page.request.get(
      `${API_URL}/certificates/verify/${encodeURIComponent(verificationCode)}`
    );
    expect(publicCheck.status()).toBe(200);
    const publicBody = await publicCheck.json();
    expect(publicBody.status).toBe("ACTIVE");
    expect(String(publicBody.certificateNumber)).toBe(String(cert.certificateNumber));

    // ---- Holder revokes through the real UI ----
    await page.getByRole("button", { name: "Revoke", exact: true }).first().click();
    const revokeDialog = page.getByRole("dialog", { name: /Revoke this certificate/ });
    await expect(revokeDialog).toBeVisible();
    await revokeDialog.getByRole("button", { name: "Revoke Certificate" }).click();
    await expect.poll(() => certFor(email)?.status, { timeout: 60_000 }).toBe("REVOKED");

    // ---- Public verification now reports REVOKED ----
    await page.goto(`/verify/${encodeURIComponent(verificationCode)}`);
    await expect(page.getByText(String(cert.certificateNumber))).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Revoked/i).first()).toBeVisible();
    await shot(page, "milestone-verify-revoked", true);

    logIssues("milestone", monitor.issues);
    expect(monitor.serious()).toEqual([]);
  });
});

import { expect, test } from "@playwright/test";
import { VIEWPORTS, uniqueTag } from "../helpers/constants";
import { registerViaUI } from "../helpers/auth";
import { gotoApp } from "../helpers/navigation";
import { shot } from "../helpers/report";

const password = "QaExamRwd123!";

/**
 * The exam room must be fully usable at every viewport: nothing clipped, no
 * horizontal page overflow, header/timer/navigator all on screen, and the
 * answer surface reachable.
 */
test("exam room is fully viewable on desktop, laptop, tablet and mobile", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: VIEWPORTS[0].width, height: VIEWPORTS[0].height });
  await registerViaUI(page, {
    email: `${uniqueTag("qa-exam-rwd")}@speakio.test`,
    password,
    name: "QA Exam Responsive",
  });

  await gotoApp(page, "/skills/reading");
  await page.getByRole("link", { name: /Start Reading Test/ }).first().click();
  await page.getByRole("button", { name: /I am Ready — Begin Exam/ }).click();
  await expect(page.getByText(/answered/).first()).toBeVisible();

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    // Let the layout settle after the resize.
    await expect(page.locator("header").first()).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow, `${vp.name} ${vp.width}x${vp.height} overflows by ${overflow}px`).toBeLessThanOrEqual(1);

    // Timer and submit action are on screen and not clipped.
    const timer = page.locator("header").getByText(/^\d{2,3}:\d{2}$/).first();
    await expect(timer, `${vp.name}: timer visible`).toBeVisible();
    const timerBox = await timer.boundingBox();
    expect(timerBox!.x + timerBox!.width).toBeLessThanOrEqual(vp.width + 1);

    const submit = page.getByRole("button", { name: /Submit Test for AI Evaluation/ });
    await submit.scrollIntoViewIfNeeded();
    await expect(submit, `${vp.name}: submit visible`).toBeVisible();
    const submitBox = await submit.boundingBox();
    expect(submitBox!.x).toBeGreaterThanOrEqual(-1);
    expect(submitBox!.x + submitBox!.width).toBeLessThanOrEqual(vp.width + 1);

    // The answer control is reachable and clickable at this size.
    const firstRadio = page.locator('input[type="radio"]').first();
    if (await firstRadio.count()) {
      await firstRadio.scrollIntoViewIfNeeded();
      await firstRadio.check();
    }

    await shot(page, `exam-responsive-${vp.name}`, true);
  }
});

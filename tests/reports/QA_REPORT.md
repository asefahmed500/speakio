# APPLICATION QA REPORT

**Application:** Speakio — IELTS Prep & AI Band Scoring (Next.js 16 frontend + NestJS 11 API + PostgreSQL)
**Environment:** Local dev stack (frontend `http://localhost:3000`, API `http://localhost:4040`, cloud PostgreSQL), real browser automation
**Browser:** Chromium (Playwright 1.65.1, headed)
**Date:** 2026-12-14

```
Discovered Pages:        25 page routes (+ 404 / error boundaries)
Discovered Modules:      15 (auth, dashboard, exam engine, results, study plan,
                         vocabulary, profile, certificates, public verify,
                         admin overview, agent ops, review queue, students,
                         users, question bank)
Interactive Elements:    all primary controls exercised per route; not exhaustively enumerated
Total Test Cases:        121 unique automated cases this cycle
                         (62 browser E2E + 23 backend API E2E + 20 backend unit + 16 frontend unit)

PASSED:                  120
FAILED:                  1   (milestone certificate test; environment-induced AI run failure,
                              recovery path verified afterwards)
BLOCKED / NOT TESTED:    microphone capture, paid ASR transcription, 15-minute token expiry,
                         certificate happy-path PDF, review-queue happy-path override
```

## Layer results

| Layer | Command | Result |
|---|---|---|
| Frontend unit | `npm test` (vitest) | PASS 16/16 |
| Backend unit | `npm --prefix backend test` (jest) | PASS 20/20 |
| Backend API E2E | `npm run test:backend` (supertest, real DB) | PASS 23/23 |
| Browser E2E (core) | `npx playwright test` (52 tests) | 51 passed, 1 failed → **bug fixed → re-run passed** |
| Browser E2E (gap coverage, new) | `10-gaps.spec.ts` (8 tests) | PASS 8/8 after test-side corrections |
| Browser E2E (exam responsive, new) | `12-exam-responsive.spec.ts` | PASS at 1440×1000, 1366×768, 768×1024, 390×844 |
| Browser E2E (milestone, new) | `11-milestone-certificate.spec.ts` | FAILED at writing AI score; run released to FAILED and attempt to SUBMITTED by recovery |
| UI regression after redesign | 00, 01, 02, 07 (23 tests) | PASS 23/23 |

## Issues found

| # | Severity | Area | Issue | Status |
|---|---|---|---|---|
| 1 | Medium | Admin / Users UI | After granting admin, the role `<select>` kept its old value until the debounced refetch, so an immediate second change was silently a no-op | **FIXED** (`app/(admin)/users/page.tsx`: row updated from the server-confirmed response) |
| 2 | Medium | Session UX | A suspended user with live cookies got the "Service unavailable" screen (403 mapped to backend-unreachable) instead of being signed out | **FIXED** (`lib/session.ts`: 401/403 → unauthenticated → redirect to sign-in) |
| 3 | Low | Dashboard redesign | `Button render={<Link/>}` without `nativeButton={false}` produced Base UI console errors | **FIXED** (switched to `ButtonLink`) before commit |
| 4 | Info | AI reliability | A dev watcher restart killed an in-flight writing-scoring promise, orphaning a `RUNNING` AgentRun; the startup/interval sweeper released it (run FAILED) and the attempt to SUBMITTED for retry/rescore | **VERIFIED RECOVERY**; no production code change needed (no watcher in production; cron driver re-claims stalled jobs) |

## Frontend errors

- Expected guest auth probe returning 401 on public pages (not a defect).
- Deliberate negative-path errors during tests (400 on invalid token/password, 409 duplicate email, 429 rate limit).
- Playwright screenshot harness injects `caret-color: transparent`, which React reports as a hydration mismatch. Documented harness artifact; no application code sets that style.

## Backend / API errors

No unhandled backend errors were observed in this cycle. All intentionally provoked error paths returned contract-shaped errors without leaking secrets or stack traces.

## Database consistency

Verified directly against PostgreSQL (read-only queries) for: user creation, target band, profile updates, vocabulary rows and deletion, study-plan persistence, attempt drafts/autosave/timer, auto-graded scores, AI criterion scores, agent runs, review items and certificate rows. No orphaned or inconsistent records were found.

## Security findings

No privilege-escalation or cross-user exposure. Verified: anonymous 401s, learner 403s on every admin endpoint, IDOR on read/edit/submit/rescore, forged JWT rejection, stored-XSS escaping, injection-shaped input safety, rate-limit message hygiene, and no secret leakage in error bodies.

## Responsive UI

No horizontal overflow and all key controls on screen at 1440×1000, 1366×768, 768×1024 and 390×844 for public pages, the student shell, the exam room and admin pages.

## Fixes applied

- `app/(admin)/users/page.tsx` — role-change race.
- `lib/session.ts` — suspended-session redirect.
- `app/(student)/dashboard/page.tsx` — shadcn/ui SaaS dashboard rebuild.
- `components/ui/*` + app pages + exam components — zero-radius design-system alignment, clean bordered Button scale, exam unanswered warning and jump-to-first-unanswered.
- `lib/api-client.ts` — justified lint suppression for the intentional hard reload.
- Test suite: `05-admin` stabilized, `10-gaps`, `11-milestone`, `12-exam-responsive` added, `db-verify.cjs` extended.

## Known gaps

1. Full certificate milestone (PDF download, public verify, holder revoke) is not yet proven end-to-end; the spec exists and can be re-run on a stable server.
2. Real microphone recording and paid ASR cannot be exercised in this environment; the typed speaking path is verified.
3. Access-token expiry (15 min) is not exercised in the browser (refresh logic is unit-covered).
4. `subscriptionTier` exists in the schema but has no billing/entitlement logic (business-policy open item).

## FINAL STATUS

**PASS** for application behavior, security, UI and regression.
**1 documented failure** (certificate milestone) caused by a dev-environment AI run interruption; the designed recovery path was verified.

**Deployment:** Cloudflare Worker `speakio-web` deployed — https://speakio-web.speakio.workers.dev (version `f3b61c47`), verified live: `/` 200, `/login` 200, API proxy `/health` 200.

---

# FOLLOW-UP ROUND — learner-flow hardening

After the first report, the learner flow was reviewed end to end and further improved and re-verified.

## Changes

- **Auth forms:** unified show/hide password toggles (eye control inside the field) on sign-in, registration and reset-password using the shadcn `InputGroup` composition.
- **Exam room:** sticky question navigator now carries a quick **Submit** action, so submission is always reachable without scrolling to the bottom; the submit bar shows an explicit unanswered warning with **Review first unanswered**; responsive header wraps instead of clipping on phones.
- **Dashboard:** "Start Practice" now targets the learner's weakest skill when one is known.
- **Results:** a **Practice again** link drops the learner straight into the same skill hub.
- **Design system:** all remaining oversized radii removed across the app and every shadcn primitive (only true circles remain), and the Button scale was normalized to one 4px-based system with clean borders.

## Re-verification

| Suite | Result |
|---|---|
| 01-auth, 02-navigation, 04-exam, 10-gaps, 12-exam-responsive | 25 tests: 24 passed, 1 failed on a strict-mode selector during a transient backend warm-up → selector fixed → re-run passed |
| 07-responsive | re-run after the design changes |
| Backend API E2E | PASS 23/23 |
| Frontend unit / Backend unit | PASS 16/16 · PASS 20/20 |

## Additional finding

The milestone test's writing AI run was orphaned by a dev watcher restart. The recovery service released it (`AgentRun` → FAILED) and the attempt returned to SUBMITTED for retry/rescore, which is the designed behavior. No production code change was required; the spec stays for a rerun on a stable server.

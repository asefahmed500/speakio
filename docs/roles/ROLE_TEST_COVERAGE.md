# Role Test Coverage

**Date:** 2026-12-14 · **Browser:** real Chromium via Playwright, headed · **App:** http://localhost:3000 · **API:** http://localhost:4040 · **DB:** PostgreSQL (verified directly with read-only queries)

## Executed suites

| Suite | Tests | Result |
|---|---|---|
| Frontend unit (`npm test`, vitest) | 16 | ✅ 16/16 |
| Backend unit (`npm test`, jest) | 20 | ✅ 20/20 |
| Browser E2E `00`–`09` (full run) | 52 | ⚠️ 51 passed, 1 failed → **bug fixed → re-run passed** |
| Browser E2E `10-gaps.spec.ts` (new) | 8 | ✅ 8/8 after test-side fixes |
| Browser E2E `12-exam-responsive.spec.ts` (new) | 1 | ✅ passed at 1440×1000, 1366×768, 768×1024, 390×844 |
| Backend API E2E (`test:e2e`, supertest) | 23 | see `tests/reports/run-backend-e2e.log` |

## Coverage by capability

| Capability | USER | ADMIN | Evidence |
|---|---|---|---|
| Register / validate / duplicate email | ✅ | n/a | 01-auth |
| Login valid/invalid/empty | ✅ | ✅ | 01-auth |
| Session persistence / logout / forged JWT | ✅ | ✅ | 01-auth, 08-security |
| Suspension blocks live session and login | ✅ | ✅ (actor) | 10-gaps |
| Reactivation restores access | ✅ | ✅ | 10-gaps |
| Route access (public/student/admin) | ✅ | ✅ | 02-navigation |
| Dashboard, results, profile, vocabulary, study plan, certificates, 4 skill hubs | ✅ | ✅ | 02, 03, 09 |
| Vocabulary CRUD + filters + DB | ✅ | n/a | 03 |
| Profile update + password change + session revocation | ✅ | n/a | 03 |
| Study plan persistence + AI/fallback | ✅ | n/a | 03 |
| Exam start / autosave / timer / restore / submit / score / results | ✅ | n/a | 04, 10, 12 |
| Reading tools (font, flag, navigation, save indicator) | ✅ | n/a | 09 |
| Listening audio console + graded submit | ✅ | n/a | 09 |
| Writing word gate + AI scoring + criterion scores | ✅ | n/a | 09 |
| Speaking typed fallback | ✅ | n/a | 04 |
| AI paraphrase | ✅ | n/a | 03 |
| User management (search, role grant/revoke, suspend, reactivate) | n/a | ✅ | 05, 10 |
| Admin filters (role/status) UI + API validation | n/a | ✅ | 10 |
| Question bank real data + answer-key exposure rules | n/a | ✅ | 05 |
| Review queue / agent ops data + retry guard | n/a | ✅ | 05, 09, 10 |
| IDOR (read/edit/submit/rescore foreign attempt) | ✅ | n/a | 08 |
| RBAC on admin endpoints (403) | ✅ | n/a | 08 |
| Anonymous endpoints (401) | ✅ | n/a | 08 |
| XSS stored-input escaping | ✅ | n/a | 08 |
| SQL-injection-shaped input | ✅ | ✅ | 08 |
| Rate limiting 429 without leaking exception class | ✅ | n/a | 08 |
| Error responses do not leak secrets | ✅ | ✅ | 08 |
| Public certificate verification (+ revoked) | public | public | 06 |
| Certificate PDF ownership guard | ✅ | n/a | 10 |
| Reset-password invalid states | public | public | 10 |
| 404 page | public | public | 10 |
| Responsive (4 viewports) public + shell + exam + admin | ✅ | ✅ | 07, 12 |

## Known gaps (honestly not tested)

| Item | Why | Consequence |
|---|---|---|
| Certificate happy-path PDF (download, print) | The only certificate in the database belongs to a holder whose credentials we do not have. The full milestone spec (`11-milestone-certificate.spec.ts`) was executed: listening + reading scored, writing submitted, but the AI run was orphaned by a dev-server watch-restart and never produced a score within 7 minutes. The startup sweep correctly released the run to FAILED and the attempt to SUBMITTED (recoverable via retry/rescore), but no certificate was reached. | PDF generation code is exercised only through ownership/status guards; full milestone remains open. |
| Review-queue happy-path override | Would permanently mutate a real audit item unless a fresh AI-scored attempt is created in the test. | The override's validation/authorization edges are covered (admin-only, 404, 409 for duplicate). |
| Real audio recording (microphone) | Headless automation has no physical microphone; the typed fallback is tested. | Recorder UI not exercised with real input. |
| ASR transcription (paid upstream model) | Provider quota; honest 503 path is the designed behavior. | Typed speaking path is verified. |
| Token expiry after 15 minutes | Long wall-clock wait; refresh logic is unit-covered. | Not re-run in browser. |

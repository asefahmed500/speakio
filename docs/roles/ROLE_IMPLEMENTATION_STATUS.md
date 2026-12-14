# Role Implementation Status

**Date:** 2026-12-14

## Application roles

| Role | Business purpose | Navigation | Dashboard | Core actions | Backend authz | Status |
|---|---|---|---|---|---|---|
| `USER` (learner) | Prepare for IELTS across 4 skills, get AI bands, earn a verifiable certificate | 10 student destinations + practice entry | Candidate dashboard: band, completed tests, target, per-skill bands, recent attempts | Take exams (autosave/timer/restore), results, study plan, vocabulary, profile/password, certificates (issue/PDF/revoke own), public verify | Ownership checks on every attempt row; admin endpoints 403 | **Operational** |
| `ADMIN` (platform staff) | Operate and govern the platform | 6 admin destinations + all learner destinations | Admin overview KPIs; Agent Ops; review queue; users; students; question bank | Manage users (role/status), curate/generate/delete content, override AI bands, retry agents, per-student detail, revoke certificates | `@Roles('ADMIN')` on every admin controller; last-admin protection | **Operational** |

## Completed in this cycle

1. Full browser E2E regression (52 tests) against the real app, API and database.
2. Fixed admin role-change UI race (`app/(admin)/users/page.tsx`) so a second change is never lost.
3. Fixed suspended-session UX (`lib/session.ts`): `403` now ends the session and redirects to sign-in instead of showing "Service unavailable".
4. Sharpened the UI to the product's zero-radius editorial design: shared `Button`, dashboard, exam room, question navigator, results, speaking examiner, sound-check, admin users, and the shadcn primitives `Card`, `Badge`, `Alert`, `Empty`, `Skeleton`.
5. Rebuilt the candidate dashboard as a production SaaS page using shadcn/ui composition (Card, Badge, Alert, Progress, Separator, Skeleton, Empty, Button/ButtonLink).
6. Added exam UX: explicit unanswered warning, "Review first unanswered" jump, visible primary submit button.
7. Added new automated coverage: `10-gaps.spec.ts` (8 lifecycle/authorization cases) and `12-exam-responsive.spec.ts` (exam fully viewable at 4 viewports).
8. Added role/industry/agent documentation under `docs/roles/` and `docs/agents/`.

## Open items

| Item | Type | Status |
|---|---|---|
| Certificate happy-path PDF + milestone lifecycle | Test | Executed once: blocked by a dev-watch restart that orphaned the AI run; the recovery sweep released it (run FAILED, attempt SUBMITTED). Spec kept for a rerun on a stable server. |
| Review-queue happy-path override | Test | Not executed to avoid mutating real audit data |
| `subscriptionTier` has no billing/entitlement logic | Business policy | Open question for the owner |
| Real microphone capture | Test | Not automatable in this environment |
| ASR provider quota | External | Honest 503 until provider access is restored |
| One ESLint warning (`window.location.assign` in `lib/api-client.ts`) | Code quality | Pre-existing, intentional hard reload on session loss |

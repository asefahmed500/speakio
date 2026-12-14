# Role Permission Matrix

Two application roles exist. The permission identifiers are defined in `lib/rbac/permissions.ts`; server enforcement lives in NestJS guards (`JwtAuthGuard` + `RolesGuard`) on every controller.

## Frontend permission map

| Permission | USER | ADMIN | Server enforcement |
|---|---|---|---|
| `tests:take`, `tests:view` | ✅ | ✅ | `JwtAuthGuard` on `/tests` |
| `tests:manage`, `tests:create`, `tests:delete` | ❌ | ✅ | `@Roles('ADMIN')` on `/tests/manage*`, `/tests/generate`, `/tests/:id/full` |
| `attempts:create` | ✅ | ✅ | `JwtAuthGuard` on `/attempts` |
| `attempts:view_own` | ✅ | ✅ | Ownership check in `AttemptsService.getOwnedAttempt` |
| `attempts:view_all` | ❌ | ✅ | `getResult` allows ADMIN cross-user reads |
| `attempts:rescore` | ❌ | ✅ | `rescore` ownership + status gates |
| `scoring:view`, `scoring:override`, `scoring:retry` | ❌ | ✅ | `@Roles('ADMIN')` on `/scoring/runs*`, `/scoring/review-queue*` |
| `agent_ops:view` | ❌ | ✅ | Same admin guard |
| `review_queue:view`, `review_queue:action` | ❌ | ✅ | Same admin guard |
| `certificates:view_own` | ✅ | ✅ | Ownership in `CertificatesService.getOwnedCertificate` |
| `certificates:issue` | ✅ | ✅ | Requires scored attempts in all 4 skills |
| `certificates:revoke` | ✅ (own only) | ✅ (any, moderation) | `revoke()` checks `cert.userId === userId` unless `adminOverride` |
| `users:view`, `users:manage_role`, `users:manage_status`, `users:delete` | ❌ | ✅ | `@Roles('ADMIN')` on `/users*`, `/admin/*` |
| `study_plan:manage`, `vocabulary:manage` | ✅ | ✅ | Per-user ownership on each row |

## Route map

| Route | Gate | Verified by |
|---|---|---|
| `/dashboard`, `/results`, `/skills/*`, `/study-plan`, `/vocabulary`, `/certificates`, `/profile`, `/test/*` | Server layout session check (USER or ADMIN) | 02-navigation, 01-auth |
| `/overview`, `/agent-ops`, `/review-queue`, `/users`, `/students`, `/question-bank` | Server-side staff gate (ADMIN only) | 02-navigation RBAC test |
| `/verify`, `/verify/[code]` | Public, no session | 06-verify |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Public auth screens | 01-auth, 10-gaps |

## Data-scope rules

1. A learner's attempt is readable only by its owner (or an admin).
2. A learner's certificate list is always scoped to `userId`.
3. Vocabulary rows are scoped to the owner.
4. The public verifier exposes safe fields only (number, band, status, dates) and never personal data.
5. Answer keys are stripped from student-facing test detail and included only in the admin full view.

## Known policy decisions

- Suspended accounts: the JWT guard performs a DB status check (30 s cache, invalidated on admin action) → `403`. Login is refused with an explanation. The frontend now treats that `403` as an ended session and redirects to sign-in instead of the misleading "Service unavailable" screen (`lib/session.ts` fix, 2026-12-14).
- Role changes: a stale signed role yields `401` and forces re-authentication.
- Last-admin demotion is blocked by a `FOR UPDATE` transaction to avoid locking the platform out.

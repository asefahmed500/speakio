# RBAC Audit

**Date:** 2026-12-14 · **Scope:** authorization consistency between UI, server routes, API guards, and data queries.

## Method

- Read every controller and its decorators.
- Read the frontend permission engine and route gate.
- Read the session resolution and JWT guard.
- Cross-check against executed browser tests (see `ROLE_TEST_COVERAGE.md`).

## Findings

| # | Area | Finding | Severity | Status |
|---|---|---|---|---|
| 1 | Server API | Every admin controller (`/users`, `/admin`, `/scoring`, `/tests` management) is behind `JwtAuthGuard` + `RolesGuard` + `@Roles('ADMIN')`. Learners receive `403` on all of them. | ✅ correct | Verified by 08-security |
| 2 | Attempts | Ownership is enforced in the service (`attempt.userId !== userId` → `Forbidden`), not just in the UI. Cross-user read/edit/submit/rescore all rejected. | ✅ correct | Verified by IDOR test |
| 3 | Certificates | PDF and revoke are ownership-guarded; anonymous gets `401`, non-owner gets `403`; public verify is the only anonymous certificate endpoint. | ✅ correct | Verified by 10-gaps |
| 4 | Test content | Student detail strips answer keys; admin `/tests/:id/full` includes them. | ✅ correct | Verified by 05-admin |
| 5 | Role changes | A stale signed role is detected against the DB and yields `401` (re-auth), preventing privilege use after demotion. | ✅ correct | Unit + code review |
| 6 | Suspension | JWT guard checks account status from the DB (30 s cache) and rejects with `403`; cache is invalidated on admin action. | ✅ correct | Verified by 10-gaps |
| 7 | Session UX | A suspended live session rendered "Service unavailable" because `getSessionUser` mapped `403` to `backend_unreachable`. Misleading, though not a security hole. | ⚠️ UX defect | **Fixed 2026-12-14** (`lib/session.ts`: `401/403` → unauthenticated → redirect to sign-in) |
| 8 | Admin role select | After a role change the row kept the old `<select>` value until the debounced refetch, so a rapid second change was silently a no-op. | ⚠️ UI defect | **Fixed 2026-12-14** (row updates from the server-confirmed response immediately) |
| 9 | Frontend route gate | `proxy.ts` is an optimistic cookie-presence gate only; real authorization is in server layouts + API guards. This is documented in code and is the correct layering. | ✅ by design | Code review |
| 10 | Public verifier | Returns safe fields only; revoked certificates are flagged; no personal data. | ✅ correct | Verified by 06-verify |
| 11 | Answer keys | No leakage in student API responses. | ✅ correct | Verified by 05-admin |

## Conclusion

Authorization is enforced server-side at the right layers. No privilege-escalation or cross-user exposure was found. Two usability defects around session/role state were found and fixed. The remaining frontend-only checks are navigation convenience, not security boundaries.

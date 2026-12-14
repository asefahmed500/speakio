# Industry Analysis — Speakio

**Date:** 2026-12-14
**Method:** Derived from the repository itself (routes, Prisma schema, backend controllers, README, seeded content), not from assumptions.

## 1. What industry does this software serve?

**Education technology (EdTech) — high-stakes language test preparation.**

Concretely: a web platform for **IELTS Academic preparation** covering Listening, Reading, Writing and Speaking, with **AI band scoring**, progress analytics, an exam-day test engine, a study planner, a vocabulary studio, and **verifiable participation certificates** with a public lookup page.

## 2. What type of organization would use it?

A **software-as-a-service test-preparation provider** operating a multi-learner platform:

- It serves individual learners (candidates) who self-register.
- It employs a small staff function (administrators) who curate content, watch the AI scoring pipeline, and handle user accounts.
- It does not operate physical classrooms, branches, or departments in the product model. There is one product, one learner population, one staff population.

Evidence: `app/(student)/*`, `app/(admin)/*`, `app/(auth)/*`, `app/verify/*`; Prisma models `User`, `Attempt`, `TestSet`, `Question`, `Score`, `Certificate`, `AgentRun`, `ReviewQueueItem`, `VocabularyItem`.

## 3. What product/service does it provide?

| Capability | Evidence |
|---|---|
| Practice tests per skill with real seeded sets | `TestSet` / `Question` (24 sets, 150 questions in the QA database) |
| Timed exam engine with server-authoritative clock, autosave, draft restore | `app/(exam)/test/[testId]/take/page.tsx`, `AttemptsService.autosave` |
| AI band scoring (writing, speaking) with two-pass review | `agents/writing-scoring.agent.ts`, `agents/speaking-scoring.agent.ts` |
| Progress dashboard and results vault | `app/(student)/dashboard`, `app/(student)/results` |
| Study planner with AI coach + local fallback | `app/(student)/study-plan`, `POST /ai/study-plan` |
| Vocabulary studio | `app/(student)/vocabulary`, `VocabularyItem` |
| Certificates + public verification | `app/(student)/certificates`, `app/verify`, `CertificatesService` |
| Admin content and agent oversight | `app/(admin)/*`, `AgentRun`, `ReviewQueueItem` |

## 4. How does the organization generate revenue?

The schema carries a `subscriptionTier` string on `User` (default `"free"`), which is the signature of a **freemium subscription** model. **No billing, payment, or entitlement workflow is implemented in the codebase**; the field is present but unused by business logic. This is recorded as an open business-policy item, not invented.

## 5. Primary business operations

1. Learner acquisition (self-service registration).
2. Test content production and curation (seeded sets + AI question generation).
3. Test delivery (timed exam engine).
4. Automated assessment (deterministic grading for objective skills, LLM agents for writing/speaking).
5. Quality control of AI decisions (review queue audit trail, admin override).
6. Credentialing (certificate issuance after all four skills are scored; public verification; revocation).
7. Account administration (roles, suspension, reactivation).

## 6. Departments required

Only two staff functions are evidenced: **platform administration** and the **automated scoring operations** layer. There is no HR, finance, sales, or inventory domain in the product. See `ORGANIZATION_STRUCTURE.md`.

## 7. Information flows

Learner → Attempt → Answers → Score → Certificate → Public verifier.
AI pipeline → AgentRun/AgentStep telemetry → Admin review queue → Admin override → Score.

## 8. Decisions requiring approval

The only human approval lever in the product is the **admin override** of an AI review decision (`POST /scoring/review-queue/:id/override`), plus role and suspension changes (`PATCH /users/:id/role`, `PATCH /users/:id/status`). Certificate revocation is the third: a holder may revoke their own certificate; an administrator may revoke any certificate.

## 9. Individual vs. staff responsibilities

- **Learner (`USER`)**: take tests, see own results, manage own plan/vocabulary/profile, earn and revoke own certificates.
- **Administrator (`ADMIN`)**: everything a learner can do, plus user management, content management, AI review oversight, agent retry and platform KPIs.

## 10. Operational risks to control

- AI provider outage/rate limits → attempts stuck in `SCORING` (recovery sweeper exists).
- Unauthorized cross-user access to attempts (ownership checks, verified by IDOR tests).
- Stale role/suspension tokens (DB-checked guard with cache invalidation).
- Certificate forgery (high-entropy number + independent verification code; public verification endpoint).
- Answer-key leakage to students (`/tests/:id` strips keys; admin `/tests/:id/full` includes them).

## 11. Compliance/audit requirements

The product already records an audit trail: `AgentRun`, `AgentStep`, `ReviewQueueItem` (with `reviewedById`, `reviewedAt`, `instructorNotes`), certificate `revokedAt`/`revocationReason`, and structured request logs with request IDs. This is the foundation for AI-decision traceability.

## Conclusion

The organization model is **one SaaS product, two application roles, one AI scoring pipeline, one public credential registry**. Any role model that invents departments or approval chains beyond this would be fiction. The correct engineering response is to make the two real roles complete, secure, and operationally excellent.

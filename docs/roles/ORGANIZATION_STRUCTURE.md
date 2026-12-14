# Organization Structure & Operating Model

## Organizational shape (derived from evidence)

```
                     ┌─────────────────────────────┐
                     │        PLATFORM OWNER       │
                     │  (product + engineering)    │
                     └──────────────┬──────────────┘
                                    │
                 ┌──────────────────┴──────────────────┐
                 │                                     │
      ┌──────────▼──────────┐               ┌──────────▼─────────────┐
      │  ADMINISTRATOR(S)   │               │   AI SCORING PIPELINE  │
      │  role: ADMIN        │◄──audit───    │  LangGraph agents      │
      │  users / content /  │──override──► │  writing / speaking /  │
      │  review / agents    │               │  question generation   │
      └──────────┬──────────┘               └──────────┬─────────────┘
                 │                                     │
                 │ administer                         │ scores
                 ▼                                     ▼
      ┌─────────────────────────────────────────────────────────┐
      │                LEARNER POPULATION  (role: USER)         │
      │  register → practice → exam → results → certificate     │
      └─────────────────────────────────────────────────────────┘
                                   │
                                   ▼
                        PUBLIC CERTIFICATE VERIFIER
                           (no account required)
```

## Positions vs. application roles

| Concept | Reality in Speakio |
|---|---|
| Organizational positions | Platform administrator; learner (candidate); AI agents are software workers, not employees |
| Application roles | Exactly two: `USER`, `ADMIN` (`enum Role` in Prisma; `Role` in `lib/rbac/permissions.ts`) |
| Permission groups | A single flat permission list per role (24 granular permission identifiers) |
| Department membership | Not applicable — no departmental domain exists |
| Reporting relationships | Learners are self-service; administrators oversee the platform |
| Approval authority | Admin override of AI review; role/status changes; certificate revocation |

## Why there are only two roles

The product is a self-service consumer SaaS with a staff back office. There is no tenant hierarchy, no instructor-led classes, no finance desk, no HR function inside the product. Adding roles such as "Sales Manager" or "HR Officer" would create capabilities without business processes behind them. The directive explicitly says not to add roles without a real organizational purpose.

## Operating model

1. **Content in**: admin curates seeded sets and can trigger AI question generation.
2. **Demand in**: learners self-register and pick a skill.
3. **Delivery**: the exam engine serves a snapshot of questions with a server clock and autosave.
4. **Assessment**: objective skills are graded deterministically; writing/speaking go through LLM agents with a second pass on low confidence.
5. **Quality control**: every AI decision lands in an audit trail; admins can override a band.
6. **Credentialing**: once a learner has a scored attempt in all four skills, a certificate is issued automatically; it is publicly verifiable and revocable.
7. **Governance**: role and suspension changes take effect immediately (DB-backed guard + cache invalidation).

## Boundaries of authority

- A learner can never see another learner's attempt, scores, plan or certificate (enforced server-side; verified by IDOR tests).
- An administrator can see platform-wide data but cannot silently rewrite history: overrides are recorded with actor, timestamp and notes.
- The AI pipeline cannot approve its own overrides; the override is the human lever.
- The public verifier sees only safe certificate fields and never requires a session.

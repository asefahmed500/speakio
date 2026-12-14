# Industry Role Catalog & Job Responsibility Matrix

## 1. Learner / Candidate

- **Application role:** `USER`
- **Industry position:** IELTS candidate using self-service preparation software.
- **Reports to:** nobody (consumer).

### Responsibilities
- Register, maintain a profile and a target band.
- Practise Listening, Reading, Writing and Speaking.
- Take timed exams and submit answers.
- Review band results and examiner-style feedback.
- Maintain a study plan and vocabulary list.
- Earn a certificate once all four skills are scored; verify or revoke it.

### Daily / weekly / periodic work
- Daily: practise a skill, review a result, add words.
- Weekly: adjust the study plan, check progress toward the target band.
- Periodic: full mock attempt, certificate milestone.

### Decision authority
- Can decide: which test to take, what to write, whether to revoke an own certificate.
- Cannot: see others' data, change own role/status, download a revoked certificate, issue a certificate without completing all four skills.
- Escalation path: contact platform support (administrator).

## 2. Platform Administrator

- **Application role:** `ADMIN`
- **Industry position:** operations/content administrator of the SaaS platform.
- **Reports to:** platform owner.

### Responsibilities
- Manage user accounts: search, inspect, grant/remove admin, suspend/reactivate.
- Curate the question bank; generate new sets with AI; delete unused sets.
- Monitor AI review decisions and override bands where the model is wrong.
- Monitor agent runs: status, confidence, tokens, latency, failures; retry recoverable runs.
- Read platform KPIs (overview) and per-student detail.
- Revoke certificates in moderation cases.

### Decision authority
- Can: change roles/status, override an AI band, retry failed agent runs, delete test sets with no attempt history.
- Requires caution/audit: every override records the actor and notes; the last admin cannot be demoted (TOCTOU-safe transaction); sets with attempt history cannot be deleted.
- Cannot: forge a certificate (numbers are server-generated), bypass scoring status gates, self-promote (roles are server-assigned).

## 3. AI Agents (software workers, not people)

| Agent | Business responsibility | Human owner |
|---|---|---|
| Writing Scoring Agent | Grade essays on the four IELTS criteria, second pass on low confidence | Administrator (override) |
| Speaking Scoring Agent | Transcribe audio (or accept typed text), grade fluency/lexis/grammar/pronunciation | Administrator (override) |
| Question Generation Agent | Produce fresh, deduplicated practice questions | Administrator (content) |
| Study Plan Coach | Produce a personalised plan from exam date, commitment and weakest skill | Learner |
| Paraphrase Assistant | Rewrite a sentence academically | Learner |

## 4. Positions deliberately NOT modelled

Sales Executive, Accountant, HR Officer, Inventory Officer, Finance Manager, etc. None of these functions exist in this product's operations. Adding them would violate the "no role without a real business purpose" rule.

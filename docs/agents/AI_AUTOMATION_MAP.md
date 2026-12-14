# AI Automation Map

**Scope:** every trigger → agent → outcome path that exists in Speakio, with its guard rails. Only real paths are listed.

| # | Trigger (event) | Initiator | Agent / service | Actions | Output | Guards |
|---|---|---|---|---|---|---|
| 1 | Learner submits a WRITING attempt | `POST /attempts/:id/submit` | Writing Scoring Agent (`WRITING_SCORING`) | Load snapshot question + saved essay → LangGraph rubric pass → optional second pass on low confidence → persist `Score` → write `ReviewQueueItem` → update attempt status | Band + 4 criterion bands + feedback on the results page | Ownership check; status gate (`SUBMITTED` only for students); prompt derived server-side; essay read from DB (client prose ignored); one score per (attempt, skill); audit write failure cannot regress a published score |
| 2 | Learner submits a SPEAKING attempt | `POST /attempts/:id/submit` | Speaking Scoring Agent (`SPEAKING_SCORING`) | Validate audio/text → transcribe WAV segments (or accept typed text) → LangGraph scoring → optional second pass → persist `Score` + review item | Band + speaking criteria | 30 s segment cap, 6 MB attempt cap, ≥40 typed words or ≥1 recording, malformed audio rejected; content rejection rolls back to `IN_PROGRESS`, infrastructure failure to `SUBMITTED` |
| 3 | Any skill scored | Post-scoring hook | Certificates service | Check latest band per skill → if all four exist, issue a certificate (advisory lock, idempotent) | ACTIVE certificate | Server-side eligibility only; never blocks submission |
| 4 | Admin generates content | `POST /tests/generate`, `POST /tests/:id/questions/generate` | Question Generation Agent (`QUESTION_GENERATION`) | Produce questions → dedup fingerprint → persist → AgentRun telemetry | New practice questions | Admin-only; cooldown; AI failure leaves the bank unchanged |
| 5 | Admin retries a failed run | `POST /scoring/runs/:id/retry` | Writing Scoring Agent | Re-checks retryability (FAILED or stale RUNNING) → reclaims wedged attempt → rescoring | Recovered score or honest error | Admin-only; only writing-scoring runs bound to an attempt; 409 while genuinely RUNNING |
| 6 | Learner asks for a study plan | `POST /ai/study-plan` | Study Plan Coach | Prompt with exam date, minutes, weakest skill → plan or local fallback | 5–7 milestones saved to the account | Per-user scope; rate limit 5/min; timeout 90 s; fallback on provider failure |
| 7 | Learner asks to rewrite a sentence | `POST /ai/paraphrase` | Paraphrase Assistant | Academic rewrite | Suggested alternatives | Per-user; rate limit 10/min; honest error surfaced |
| 8 | Cron (every 2 min) | Cloudflare Cron → `POST /internal/process-pending` | Attempts driver | Claim one pending attempt → run the right scoring pipeline → report true outcome | Durable scoring without a long HTTP request | Shared `CRON_SECRET`, fail-closed if unset; capped retries; stalled jobs re-claimed |

## Human-in-the-loop points

| Sensitive action | Who can do it | Safeguard |
|---|---|---|
| Override a published AI band | ADMIN only | Conditional claim (409 on double override), final band validated to IELTS scale, audit row records actor/time/notes, score upserted once |
| Retry an agent run | ADMIN only | Retryability + agent type + bound attempt checks |
| Delete test content | ADMIN only | Sets with attempt history cannot be deleted |
| Revoke a certificate | Holder (own) or ADMIN (moderation) | Ownership check unless admin; revocation is permanent and publicly visible |
| Change a role / suspend an account | ADMIN only | Cannot demote the last admin; changes take effect immediately via guard cache invalidation |

## Observability

- `AgentRun` / `AgentStep`: type, status, input/output payload, confidence, tokens, duration, error, timestamps.
- Agent Ops dashboard and review queue for humans.
- Structured request logs with request IDs.

## Failure handling

- Provider circuit breaker (5 failures → 60 s cooldown, half-open probe).
- Bounded retries with backoff; honest 503 rather than a fake band.
- Recovery sweep releases stale `RUNNING` runs after 10 minutes.
- Rescore path for wedged attempts; retry path for admins.

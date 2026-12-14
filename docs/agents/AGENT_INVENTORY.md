# Agent Inventory

**Scope:** every AI/agent capability that actually exists in Speakio today, plus an explicit list of what is intentionally not built.
**Evidence:** `backend/src/agents/*`, `backend/src/ai/*`, `backend/src/tests/*`, `backend/prisma/schema.prisma` (`AgentRun`, `AgentStep`, `ReviewQueueItem`).

## Runtime architecture

```
HTTP request / business event
        │
        ▼
NestJS service (attempts / tests / ai)
        │  creates an AgentRun row (status RUNNING, type, attemptId)
        ▼
Specialised agent (LangGraph graph + Z.AI provider)
        │  tools = typed service functions + LLM calls
        ▼
PostgreSQL (Score, ReviewQueueItem, AgentStep, attempt status)
        │
        ▼
Results page / review queue / agent-ops dashboard
```

- Every AI operation is a **registered agent job** with a persisted `AgentRun` and per-stage `AgentStep` rows.
- Runs are recoverable: a startup/recovery service releases stale `RUNNING` runs; admins can retry eligible failed runs.
- Provider failures are bounded (circuit breaker, backoff) and never leave an attempt silently stuck.

## Registered agents

| # | Agent | Type | Purpose | Trigger | Model path | Human gate |
|---|---|---|---|---|---|---|
| 1 | Writing Scoring Agent | `WRITING_SCORING` | Grade an essay against the 4 IELTS criteria; independent second pass when confidence is low; publish band + feedback | Learner submits a writing attempt; admin retry | LangGraph graph over Z.AI GLM (reasoning) | Admin review-queue override |
| 2 | Speaking Scoring Agent | `SPEAKING_SCORING` | Transcribe WAV segments (GLM-ASR) or accept typed text; grade fluency/coherence, lexical resource, grammar, pronunciation; second pass on low confidence | Learner submits a speaking attempt | LangGraph graph over Z.AI GLM | Admin review-queue override |
| 3 | Question Generation Agent | `QUESTION_GENERATION` | Generate new IELTS questions for a skill/set with dedup fingerprinting and cooldown | Admin action, or automatic pool top-up | Z.AI GLM | Admin can delete generated sets/questions |
| 4 | Study Plan Coach | (inline AI call, no AgentRun) | Turn exam date, daily minutes and weakest skill into a personalised plan; falls back to a local template on provider failure | Learner clicks "Generate AI Plan" | `POST /ai/study-plan` | Learner edits/saves the plan |
| 5 | Paraphrase Assistant | (inline AI call) | Rewrite a sentence in academic English | Learner clicks "Rewrite" | `POST /ai/paraphrase` | Learner decides to use it |

## Agent tool registry (real tools only)

| Tool | Used by | Kind | Side effects | Guard |
|---|---|---|---|---|
| `runWritingScoringGraph` | 1 | LLM reasoning + rubric validation | none directly | Output validated, band clamped to IELTS scale |
| `runSpeakingScoringGraph` | 2 | LLM reasoning + rubric validation | none directly | Same |
| `zaiProvider.transcribe` | 2 | External ASR | none | 30 s segment cap, 6 MB attempt cap, malformed-data rejection |
| `prisma.agentRun.create/update` | 1–3 | Persistence | audit rows | Attempt-scoped |
| `prisma.score.upsert` | 1, 2, admin override | Persistence | publishes band | One score per (attempt, skill) |
| `prisma.reviewQueueItem.create/updateMany` | 1, 2, admin override | Persistence | audit + human decision | Conditional claim prevents double override |
| `prisma.attempt.updateMany` | 1, 2, submit | Persistence | status transitions | State-machine gates |
| `prisma.question.createMany` | 3 | Persistence | content | Dedup fingerprint + admin only |
| `certificatesService.issue` | post-scoring hook | Business service | certificate | Server checks eligibility; advisory lock |

Tools are ordinary typed NestJS services. No agent has raw database access, shell access, or arbitrary code execution.

## Autonomy levels in use

| Mode | Where |
|---|---|
| Assistant | Study Plan Coach, Paraphrase |
| Supervised automation | Writing/Speaking scoring publishes bands automatically but admins can override |
| Autonomous operations | Background scoring drained by the secured cron (`/internal/process-pending`) on Cloudflare Workers |

## Observability (implemented)

- Agent Ops dashboard: run list, status, confidence, token usage, latency, detail panel, retry.
- Review queue: every automated band decision with the attempt, user, proposed/final band and note.
- Structured request logs with request IDs.

## Explicitly NOT implemented (with reason)

| Proposed agent | Reason not built |
|---|---|
| Finance / HR / Inventory / Sales agents | Those business domains do not exist in this product. |
| Customer Support Agent | No support/ticketing domain, no inbound channel. |
| Multi-agent conversational orchestration | The product's AI work is deterministic, single-purpose pipelines; a chat orchestrator would add a surface without a business process behind it. |
| Agent-configurable tool permissions UI | Agent capabilities are code-defined and deployed together with their guards; exposing them at runtime would create a privilege-escalation surface without an operational need. |

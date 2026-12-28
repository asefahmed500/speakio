"use client"

import React, { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  FileText,
  Headphones,
  Mic,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button, ButtonLink } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader } from "@/components/app/page-header"
import { apiFetch } from "@/lib/api-client"

interface TestSetSummary {
  id: string
  title: string
  skill: string
  moduleType: string
  timeLimitMinutes: number
  isMock: boolean
  questionCount: number
}

interface SkillSummary {
  latestBand: number | null
  attemptsCount: number
  attempts: Array<{
    id: string
    title: string
    status: string
    submittedAt: string | null
    bandScore: number | null
  }>
  bandHistory: Array<{ band: number; date: string }>
}

export type SkillKey = "LISTENING" | "READING" | "WRITING" | "SPEAKING"

const SKILL_CONFIG: Record<
  SkillKey,
  {
    title: string
    subtitle: string
    description: string
    cta: string
    icon: React.ElementType
    criteria: string[]
    note?: string
  }
> = {
  LISTENING: {
    title: "Listening Simulation",
    subtitle: "IELTS Audio Comprehension & Note Taking",
    description:
      "4 continuous sections covering everyday dialogues, orientation lectures, and academic discussions. Auto-graded with official IELTS mark-to-band conversion.",
    cta: "Start Listening Test",
    icon: Headphones,
    criteria: ["Section 1: Social Dialogue", "Section 2: Monologue", "Section 3: Academic Discussion", "Section 4: University Lecture"],
    note: "Official audio plays concurrently. You may enter answers as you listen.",
  },
  READING: {
    title: "Reading Simulation",
    subtitle: "Academic Comprehension & Speed Reading",
    description:
      "Authentic academic articles with split-screen reading. Evaluates skimming, scanning, True/False/Not Given, and argument comprehension.",
    cta: "Start Reading Test",
    icon: BookOpen,
    criteria: ["Passage 1: Factual Foundation", "Passage 2: Analytical Narrative", "Passage 3: Complex Argumentation"],
    note: "Split-screen interface with text size controls and bottom question navigator.",
  },
  WRITING: {
    title: "Writing AI Studio",
    subtitle: "Task 1 & Task 2 Multi-Criteria Rubric",
    description:
      "Write your essay on an official IELTS computer-delivered desk. Scored across all 4 official IELTS criteria by autonomous LangGraph AI review agents.",
    cta: "Begin Writing Exam",
    icon: FileText,
    criteria: ["Task Achievement / Response", "Coherence & Cohesion", "Lexical Resource", "Grammatical Range & Accuracy"],
    note: "Requires a minimum of 20 words for short exercises. Official exams expect 150 words (Task 1) and 250 words (Task 2).",
  },
  SPEAKING: {
    title: "Speaking Voice Examiner",
    subtitle: "Interactive AI Senior Examiner Interview",
    description:
      "Speak directly with AI Examiner Dr. Arthur Pendelton. Part 1 interview, Part 2 cue-card with 1-min prep notepad, and Part 3 analytical discussion.",
    cta: "Enter Examiner Room",
    icon: Mic,
    criteria: ["Fluency & Coherence", "Lexical Resource", "Grammatical Range", "Pronunciation & Phonetics"],
    note: "Recorded audio is transcribed with GLM-ASR and scored with dual-pass AI review agents.",
  },
}

export function SkillTestsPage({ skill }: { skill: SkillKey }) {
  const config = SKILL_CONFIG[skill]

  const [tests, setTests] = useState<TestSetSummary[] | null>(null)
  const [summary, setSummary] = useState<SkillSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchSkillData = useCallback(async () => {
    const [testsResult, summaryResult] = await Promise.all([
      apiFetch<TestSetSummary[]>(`/tests?skill=${skill}`),
      apiFetch<SkillSummary>(`/dashboard/skills/${skill}`),
    ])
    if (testsResult.error || !testsResult.data) {
      setError(testsResult.error?.message ?? "Failed to load practice tests.")
      setTests(null)
    } else {
      setTests(testsResult.data.filter((t) => t.questionCount > 0))
      setError(null)
    }
    if (summaryResult.error || !summaryResult.data) {
      // Never keep a previous skill's (or a stale successful) KPI card visible
      // after a failed refresh.
      setSummary(null)
    } else {
      setSummary(summaryResult.data)
    }
    setLoading(false)
  }, [skill])

  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => {
      if (active) return fetchSkillData()
    })
    return () => {
      active = false
    }
  }, [fetchSkillData])

  const retryFetch = () => {
    setLoading(true)
    void fetchSkillData()
  }

  return (
    <div className="min-h-0 bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6">
        <PageHeader
          eyebrow={`IELTS official module · ${skill}`}
          title={config.title}
          description={config.description}
          stats={[
            {
              label: "Latest band",
              value: loading ? "…" : summary?.latestBand != null ? summary.latestBand.toFixed(1) : "—",
            },
            { label: "Attempts", value: loading ? "…" : summary?.attemptsCount ?? 0 },
          ]}
        >
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="mr-1 text-xs text-muted-foreground">Evaluated on</span>
            {config.criteria.map((c) => (
              <Badge key={c} variant="secondary" className="font-normal">
                {c}
              </Badge>
            ))}
          </div>
          {config.note && (
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{config.note}</span>
            </p>
          )}
        </PageHeader>

        {loading && (
          <div className="flex flex-col gap-3" role="status" aria-live="polite">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <span className="sr-only">Loading practice tests…</span>
          </div>
        )}

        {!loading && error && (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>Could not load practice tests</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
            <Button variant="outline" size="sm" className="mt-2 w-fit" onClick={retryFetch}>
              Retry
            </Button>
          </Alert>
        )}

        {!loading && !error && tests && tests.length === 0 && (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ShieldCheck aria-hidden />
              </EmptyMedia>
              <EmptyTitle>No practice sets available</EmptyTitle>
              <EmptyDescription>
                New {config.title.toLowerCase()} materials are being synchronized. Please check back shortly.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {!loading && !error && tests && tests.length > 0 && (
          <section className="flex flex-col gap-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-base font-medium text-foreground">Available practice sets</h2>
                <p className="text-sm text-muted-foreground">Timed IELTS exam sets with full diagnostic feedback.</p>
              </div>
              <span className="text-xs text-muted-foreground">{tests.length} available</span>
            </div>

            <div className="flex flex-col gap-3">
              {tests.map((test) => (
                <Card key={test.id} className="transition-colors hover:border-foreground/20">
                  <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="font-normal">{test.moduleType}</Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3.5" aria-hidden /> {test.timeLimitMinutes} min
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {test.questionCount} {test.questionCount === 1 ? "question" : "questions"}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-foreground">{test.title}</p>
                    </div>
                    <ButtonLink href={`/test/${test.id}/take`} className="shrink-0 self-start sm:self-auto">
                      {config.cta}
                      <ArrowRight data-icon="inline-end" />
                    </ButtonLink>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {!loading && summary && summary.attempts.length > 0 && (
          <Card>
            <CardHeader className="border-b">
              <CardTitle className="text-base font-medium text-foreground">Recent {config.title.toLowerCase()} history</CardTitle>
              <CardDescription>Review your diagnostic records and scorecards.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="flex flex-col">
                {summary.attempts.slice(0, 6).map((attempt, index) => (
                  <li key={attempt.id} className={index > 0 ? "border-t border-border" : ""}>
                    <Link
                      href={`/results/${attempt.id}`}
                      className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{attempt.title}</p>
                        {attempt.submittedAt && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Submitted {new Date(attempt.submittedAt).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <Badge variant="outline">
                          {attempt.bandScore != null ? `Band ${attempt.bandScore.toFixed(1)}` : "In evaluation"}
                        </Badge>
                        <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

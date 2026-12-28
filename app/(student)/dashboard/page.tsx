"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  FileText,
  Headphones,
  Mic,
  Target,
} from "lucide-react"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button, ButtonLink } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useSessionUser } from "@/components/user-session-provider"
import { apiFetch } from "@/lib/api-client"
import { MascotHero } from "@/components/app/mascot"
import { TypingText } from "@/components/app/typing-text"

interface DashboardStats {
  overallBand: number
  targetBand: number | null
  examDate: string | null
  weakestSkill: string | null
  perSkill: Partial<Record<"LISTENING" | "READING" | "WRITING" | "SPEAKING", number>>
  totals: {
    attempts: number
    completed: number
    certificates: number
    milestonesCompleted: number
    milestonesTotal: number
  }
  recentAttempts: Array<{
    id: string
    status: string
    title: string
    skill: string
    submittedAt: string | null
    bandScore: number | null
  }>
  activeCertificate: {
    id: string
    certificateNumber: string
    overallBand: number
  } | null
}

const SKILLS = [
  {
    key: "LISTENING",
    label: "Listening",
    icon: Headphones,
    href: "/skills/listening",
    desc: "4 sections · audio questions",
  },
  {
    key: "READING",
    label: "Reading",
    icon: BookOpen,
    href: "/skills/reading",
    desc: "3 passages · comprehension",
  },
  {
    key: "WRITING",
    label: "Writing",
    icon: FileText,
    href: "/skills/writing",
    desc: "Task 1 & Task 2 · AI band",
  },
  {
    key: "SPEAKING",
    label: "Speaking",
    icon: Mic,
    href: "/skills/speaking",
    desc: "Examiner interview · AI review",
  },
] as const

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  COMPLETED: "default",
  SUBMITTED: "secondary",
  SCORING: "secondary",
  NEEDS_REVIEW: "outline",
  IN_PROGRESS: "outline",
}

function formatDate(value: string | null): string {
  if (!value) return "Not scheduled"
  return new Date(value).toLocaleDateString(undefined, { dateStyle: "medium" })
}

function bandOrDash(value: number | null | undefined): string {
  return value != null && value > 0 ? value.toFixed(1) : "—"
}

export default function DashboardPage() {
  const user = useSessionUser()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    setLoading(true)
    const { data, error: fetchError } = await apiFetch<DashboardStats>("/dashboard/stats")
    if (fetchError || !data) {
      setError(fetchError?.message ?? "Failed to load dashboard data.")
      setStats(null)
    } else {
      setStats(data)
      setError(null)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => {
      if (active) return fetchStats()
    })
    return () => {
      active = false
    }
  }, [fetchStats])

  const firstName = user.name.split(" ")[0]
  const targetBand = stats?.targetBand ?? user.targetBand ?? 7.0
  const overallBand = stats?.overallBand ?? 0
  const progress = Math.min(100, Math.round((overallBand / Math.max(targetBand, 0.5)) * 100))
  const weakest = stats?.weakestSkill?.toLowerCase()
  const nextSkill = weakest === "listening" || weakest === "reading" || weakest === "writing" || weakest === "speaking" ? weakest : "listening"
  const focusLabel = nextSkill.charAt(0).toUpperCase() + nextSkill.slice(1)
  const nextLabel = weakest ? `Practice ${focusLabel}` : "Start with Listening"
  const completed = stats?.totals.completed ?? 0

  // Typewriter caption in the hero: what to do next, in the student's own numbers.
  const tips = useMemo(() => {
    const band = targetBand.toFixed(1)
    if (completed === 0) {
      return [
        "One clear step at a time — start with a short Listening set.",
        `Your AI examiner is ready whenever you are, ${firstName}.`,
        `Twenty focused minutes a day takes you to Band ${band}.`,
      ]
    }
    return [
      `${progress}% of the way to Band ${band} — keep going.`,
      `Next focus: ${focusLabel}. It is your fastest route up.`,
      "Review your last result before the next attempt.",
    ]
  }, [completed, firstName, targetBand, progress, focusLabel])

  return (
    <div className="flex-1 bg-background text-foreground min-h-0">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-6">
        <MascotHero
          headingLevel={2}
          scenario="study"
          eyebrow="IELTS preparation"
          title={<>Hi {firstName}, let&apos;s get you ready.</>}
          description={<TypingText phrases={tips} />}
          stats={[
            { label: "Current band", value: overallBand > 0 ? overallBand.toFixed(1) : "—" },
            { label: "Target band", value: targetBand.toFixed(1), hint: `${progress}% of the way there` },
            { label: "Completed tests", value: completed },
            { label: "Next focus", value: focusLabel, text: true },
          ]}
          actions={
            <>
              <ButtonLink href={`/skills/${nextSkill}`} size="lg">
                <Target data-icon="inline-start" />
                {nextLabel}
                <ArrowRight data-icon="inline-end" />
              </ButtonLink>
              <ButtonLink href="/study-plan" variant="outline" size="lg">
                <CalendarClock data-icon="inline-start" />
                Study Plan
              </ButtonLink>
            </>
          }
        />

        {error && (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>Dashboard could not be refreshed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
            <AlertAction>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void fetchStats()}
                disabled={loading}
              >
                {loading ? "Retrying…" : "Retry"}
              </Button>
            </AlertAction>
          </Alert>
        )}

        {/* At-a-glance summary */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Overall band", value: overallBand > 0 ? overallBand.toFixed(1) : "—", hint: `Target ${targetBand.toFixed(1)}` },
            { label: "Tests completed", value: String(completed), hint: `${stats?.totals.attempts ?? 0} total attempts` },
            { label: "Next focus", value: focusLabel, hint: weakest ? "Based on your lowest skill" : "Recommended starting point" },
            { label: "Exam date", value: stats?.examDate ? formatDate(stats.examDate) : "Not set", hint: stats?.examDate ? "Scheduled" : "Add it in your profile" },
          ].map((item) => (
            <Card key={item.label} size="sm">
              <CardContent className="flex flex-col gap-1.5 pt-0">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                {loading && !stats ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <p className="text-2xl tracking-tight text-foreground">{item.value}</p>
                )}
                <p className="text-xs text-muted-foreground">{item.hint}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        {/* Practice modules */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-medium text-foreground">Practice modules</h2>
              <p className="text-sm text-muted-foreground">All four IELTS skills, in one place.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SKILLS.map((skill) => {
              const Icon = skill.icon
              const score = stats?.perSkill[skill.key]
              const progress = score != null && score > 0 ? Math.min(100, (score / 9) * 100) : 0
              return (
                <Link key={skill.key} href={skill.href} className="group block focus-visible:outline-none">
                  <Card className="h-full transition-colors group-hover:border-foreground/20 group-focus-visible:ring-2 group-focus-visible:ring-ring/40">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2.5 text-sm font-medium">
                        <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-muted/50 text-muted-foreground transition-colors group-hover:bg-muted group-hover:text-foreground">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        {skill.label}
                      </CardTitle>
                      <CardAction>
                        <Badge variant={score != null && score > 0 ? "default" : "outline"}>
                          {score != null && score > 0 ? `Band ${score.toFixed(1)}` : "Not taken"}
                        </Badge>
                      </CardAction>
                      <CardDescription className="text-[11px]">{skill.desc}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center gap-3">
                      <Progress value={progress} className="flex-1" aria-label={`${skill.label} band progress`} />
                      <ArrowUpRight
                        className="size-4 shrink-0 text-muted-foreground/40 transition-colors group-hover:text-foreground"
                        aria-hidden
                      />
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Recent attempts */}
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-base font-medium text-foreground">
              Recent attempts
            </CardTitle>
            <CardDescription>
              Your latest submissions and their band outcomes.
            </CardDescription>
            <CardAction>
              <ButtonLink variant="ghost" size="sm" href="/results">
                View all results
                <ArrowRight data-icon="inline-end" />
              </ButtonLink>
            </CardAction>
          </CardHeader>
          <CardContent className="pt-0">
            {loading && !stats ? (
              <div className="flex flex-col gap-2 py-2">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : !stats?.recentAttempts?.length ? (
              <Empty className="border border-dashed">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <FileText aria-hidden />
                  </EmptyMedia>
                  <EmptyTitle>No attempts yet</EmptyTitle>
                  <EmptyDescription>
                    Pick a practice module above and your results will appear here with AI band
                    feedback.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <ButtonLink href="/skills/reading" size="sm">
                    Take your first test
                    <ArrowRight data-icon="inline-end" />
                  </ButtonLink>
                </EmptyContent>
              </Empty>
            ) : (
              <ul className="flex flex-col">
                {stats.recentAttempts.slice(0, 5).map((attempt) => (
                  <li key={attempt.id}>
                    <Link
                      href={`/results/${attempt.id}`}
                      className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{attempt.title}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {attempt.skill}
                          {attempt.submittedAt ? ` · ${formatDate(attempt.submittedAt)}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <Badge variant={STATUS_VARIANT[attempt.status] ?? "outline"}>
                          {attempt.status.replaceAll("_", " ")}
                        </Badge>
                        <span className="w-10 text-right font-mono text-sm font-semibold tabular-nums">
                          {bandOrDash(attempt.bandScore)}
                        </span>
                      </div>
                    </Link>
                    <Separator />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
          <CardFooter className="justify-between gap-2 text-[11px] text-muted-foreground">
            <span>Bands are AI-assessed against official IELTS criteria.</span>
            <ButtonLink variant="link" size="sm" href="/certificates">
              Certificates
            </ButtonLink>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

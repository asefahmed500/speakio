"use client"

import React, { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarClock,
  FileText,
  Headphones,
  Mic,
  Target,
  Trophy,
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
  const targetProgress = Math.min(100, Math.round((overallBand / Math.max(targetBand, 0.5)) * 100))
  const milestoneProgress =
    stats && stats.totals.milestonesTotal > 0
      ? Math.round((stats.totals.milestonesCompleted / stats.totals.milestonesTotal) * 100)
      : 0

  return (
    <div className="flex-1 bg-background text-foreground min-h-0">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6">
        {/* Page header */}
        <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Candidate workspace
            </p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Candidate Dashboard
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Welcome back, {firstName} · Target Band {targetBand.toFixed(1)}
              {stats?.examDate ? ` · Exam ${formatDate(stats.examDate)}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ButtonLink href={stats?.weakestSkill ? `/skills/${stats.weakestSkill.toLowerCase()}` : "/skills/listening"} size="lg">
              Start Practice
              <ArrowRight data-icon="inline-end" />
            </ButtonLink>
            <ButtonLink href="/study-plan" variant="outline" size="lg">
              <CalendarClock data-icon="inline-start" />
              Study Plan
            </ButtonLink>
          </div>
        </div>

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

        {/* KPI row */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <Trophy className="size-3.5" aria-hidden /> Overall Band
              </CardTitle>
              <CardAction>
                <Badge variant="outline">Target {targetBand.toFixed(1)}</Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <span className="font-mono text-3xl font-semibold tabular-nums">
                {bandOrDash(stats?.overallBand)}
              </span>
              <Progress value={targetProgress} aria-label={`${targetProgress}% of target band`} />
              <p className="text-[11px] text-muted-foreground">
                {overallBand > 0
                  ? `${targetProgress}% of your target band`
                  : "Complete a test to establish your band"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <Target className="size-3.5" aria-hidden /> Tests Completed
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {loading && !stats ? (
                <Skeleton className="h-9 w-16" />
              ) : (
                <span className="font-mono text-3xl font-semibold tabular-nums">
                  {stats?.totals.completed ?? 0}
                </span>
              )}
              <p className="text-[11px] text-muted-foreground">
                {stats?.totals.attempts ?? 0} attempts started across all skills
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <Award className="size-3.5" aria-hidden /> Certificates
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {loading && !stats ? (
                <Skeleton className="h-9 w-16" />
              ) : (
                <span className="font-mono text-3xl font-semibold tabular-nums">
                  {stats?.totals.certificates ?? 0}
                </span>
              )}
              <p className="text-[11px] text-muted-foreground">
                {stats?.activeCertificate
                  ? `Active: ${stats.activeCertificate.certificateNumber}`
                  : "Score all four skills to earn one"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <CalendarClock className="size-3.5" aria-hidden /> Milestones
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {loading && !stats ? (
                <Skeleton className="h-9 w-16" />
              ) : (
                <span className="font-mono text-3xl font-semibold tabular-nums">
                  {stats?.totals.milestonesCompleted ?? 0}
                  <span className="text-base text-muted-foreground">
                    /{stats?.totals.milestonesTotal ?? 0}
                  </span>
                </span>
              )}
              <Progress value={milestoneProgress} aria-label={`${milestoneProgress}% of study milestones`} />
              <p className="text-[11px] text-muted-foreground">
                {stats?.weakestSkill
                  ? `Weakest skill: ${stats.weakestSkill.toLowerCase()}`
                  : "Study planner milestones complete"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Practice modules */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Practice Modules
            </h2>
            <span className="text-[11px] text-muted-foreground">All four IELTS skills</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SKILLS.map((skill) => {
              const Icon = skill.icon
              const score = stats?.perSkill[skill.key]
              const progress = score != null && score > 0 ? Math.min(100, (score / 9) * 100) : 0
              return (
                <Link key={skill.key} href={skill.href} className="group block focus-visible:outline-none">
                  <Card className="h-full transition-colors group-hover:border-foreground/25 group-focus-visible:ring-2 group-focus-visible:ring-ring/40">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2.5 text-sm font-semibold">
                        <span className="flex size-8 items-center justify-center border border-border bg-surface-subtle text-muted-foreground transition-colors group-hover:text-foreground">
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
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Recent Attempts
            </CardTitle>
            <CardDescription className="text-[11px]">
              Your latest submissions and their band outcomes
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
                      className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-muted/60"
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

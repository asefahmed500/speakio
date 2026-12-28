import * as React from "react"
import { Sparkles } from "lucide-react"

import { MascotCanvas, type MascotScenario } from "./mascot-canvas"
import { cn } from "@/lib/utils"

export type MascotStat = {
  label: string
  value: React.ReactNode
  hint?: React.ReactNode
  /** Smaller figure for words ("Listening") instead of numbers ("7.5"). */
  text?: boolean
}

type MascotHeroProps = {
  scenario: MascotScenario
  title: React.ReactNode
  eyebrow?: React.ReactNode
  description?: React.ReactNode
  stats?: MascotStat[]
  actions?: React.ReactNode
  /** Anything extra that belongs to the hero (pills, notes, chips). */
  children?: React.ReactNode
  headingLevel?: 1 | 2
  className?: string
}

/**
 * The shared page hero: copy, numbers and the primary action on the left, the
 * animated 3D mascot on the right, inside one card. Every student page uses it
 * with the scenario that matches what the student is doing there.
 */
export function MascotHero({
  scenario,
  title,
  eyebrow,
  description,
  stats,
  actions,
  children,
  headingLevel = 1,
  className,
}: MascotHeroProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2"
  return (
    <section className={cn("mascot-card", className)}>
      <div className="mascot-card__grid">
        <div className="mascot-card__body">
          {eyebrow && (
            <p className="mascot-card__eyebrow">
              <Sparkles className="size-3.5" aria-hidden />
              {eyebrow}
            </p>
          )}
          <Heading className="mascot-card__title">{title}</Heading>
          {description && <p className="mascot-card__desc">{description}</p>}
          {stats && stats.length > 0 && (
            <dl className="mascot-card__stats">
              {stats.map((stat) => (
                <div key={stat.label} className="mascot-card__stat">
                  <dt>{stat.label}</dt>
                  <dd className={stat.text ? "mascot-card__stat-text" : undefined}>{stat.value}</dd>
                  {stat.hint && <p className="mascot-card__hint">{stat.hint}</p>}
                </div>
              ))}
            </dl>
          )}
          {actions && <div className="mascot-card__actions">{actions}</div>}
          {children && <div className="mascot-card__extra">{children}</div>}
        </div>
        <div className="mascot-card__visual">
          <MascotCanvas scenario={scenario} />
        </div>
      </div>
    </section>
  )
}

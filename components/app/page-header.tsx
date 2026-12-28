import * as React from "react"

import { cn } from "@/lib/utils"

export type StatItem = {
  label: string
  value: React.ReactNode
  hint?: React.ReactNode
  /** Smaller figure for words ("Listening") instead of numbers ("7.5"). */
  text?: boolean
}

type PageHeaderProps = {
  title: React.ReactNode
  eyebrow?: React.ReactNode
  description?: React.ReactNode
  stats?: StatItem[]
  actions?: React.ReactNode
  /** Anything extra that belongs to the header (pills, notes, badges). */
  children?: React.ReactNode
  className?: string
}

/**
 * The shared page header for every student page: title and copy on the left,
 * primary actions on the right, key numbers in a thin strip below, and an
 * optional row of chips — all above a single hairline divider.
 */
export function PageHeader({ title, eyebrow, description, stats, actions, children, className }: PageHeaderProps) {
  return (
    <header className={cn("page-header", className)}>
      <div className="page-header__main">
        {eyebrow && <p className="page-header__eyebrow">{eyebrow}</p>}
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__desc">{description}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
      {stats && stats.length > 0 && (
        <dl className="page-header__stats">
          {stats.map((stat) => (
            <div key={stat.label} className="page-header__stat">
              <dt>{stat.label}</dt>
              <dd className={stat.text ? "page-header__stat-text" : undefined}>{stat.value}</dd>
              {stat.hint && <p className="page-header__hint">{stat.hint}</p>}
            </div>
          ))}
        </dl>
      )}
      {children && <div className="page-header__extra">{children}</div>}
    </header>
  )
}

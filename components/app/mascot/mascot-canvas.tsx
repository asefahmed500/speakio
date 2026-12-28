"use client"

import * as React from "react"
import dynamic from "next/dynamic"

import { MASCOT_LABELS, type MascotScenario } from "./scenarios"

// The WebGL scene only exists in the browser. It is mounted once per scenario
// and never re-created; the placeholder keeps the exact same box so nothing shifts.
const MascotStage = dynamic(() => import("../mascot-kit/stage").then((m) => m.MascotStage), {
  ssr: false,
  loading: () => <div className="mascot-stage__loading" aria-hidden />,
})

export function MascotCanvas({ scenario, className }: { scenario: MascotScenario; className?: string }) {
  return (
    <div className={className ? `mascot-stage ${className}` : "mascot-stage"} role="img" aria-label={MASCOT_LABELS[scenario]}>
      <MascotStage scenario={scenario} />
    </div>
  )
}

export type { MascotScenario }

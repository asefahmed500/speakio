"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type Props = {
  phrases: string[]
  typeMs?: number
  deleteMs?: number
  holdMs?: number
  className?: string
}

function useReducedMotion() {
  return React.useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)")
      query.addEventListener("change", callback)
      return () => query.removeEventListener("change", callback)
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  )
}

/**
 * Typewriter caption: types each phrase, holds, deletes, moves to the next and
 * loops. The full copy is always available to assistive technology; the
 * animated text is purely visual. Reduced motion shows the first phrase only.
 */
export function TypingText({ phrases, typeMs = 26, deleteMs = 12, holdMs = 2400, className }: Props) {
  const [text, setText] = React.useState("")
  const reduceMotion = useReducedMotion()

  React.useEffect(() => {
    if (reduceMotion) return
    let index = 0
    let position = 0
    let deleting = false
    let timer: ReturnType<typeof setTimeout>
    const step = () => {
      const phrase = phrases[index % phrases.length] ?? ""
      if (!deleting) {
        position += 1
        setText(phrase.slice(0, position))
        if (position >= phrase.length) {
          deleting = true
          timer = setTimeout(step, holdMs)
          return
        }
      } else {
        position -= 1
        setText(phrase.slice(0, position))
        if (position <= 0) {
          deleting = false
          index += 1
        }
      }
      timer = setTimeout(step, deleting ? deleteMs : typeMs)
    }
    timer = setTimeout(step, 500)
    return () => clearTimeout(timer)
  }, [phrases, reduceMotion, typeMs, deleteMs, holdMs])

  return (
    <span className={cn("typing-text", className)}>
      <span className="sr-only">{phrases.join(" ")}</span>
      <span aria-hidden>
        {reduceMotion ? (phrases[0] ?? "") : text}
        {!reduceMotion && <span className="typing-text__caret" />}
      </span>
    </span>
  )
}

import type { DrawFn } from "./kit"
import type { MascotScenario } from "../mascot/scenarios"

/**
 * Monitor content for each scenario, drawn on a 512x320 canvas texture.
 * Shapes stay large and legible at the mascot's size; text is limited to a
 * title and one hero figure.
 */

const BG = "#fbfaf7"
const BAR = "#efe9dd"
const INK = "#1f1a15"
const MUTED = "#8a8274"
const LINE = "#dcd5c8"
const GOLD = "#d4af37"
const GOLD_SOFT = "#f0e2b0"
const FONT = "Geist, system-ui, sans-serif"

function rr(c: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number, col: string) {
  if (w < 2 * r) return
  c.fillStyle = col
  c.beginPath()
  c.moveTo(a + r, b)
  c.arcTo(a + w, b, a + w, b + h, r)
  c.arcTo(a + w, b + h, a, b + h, r)
  c.arcTo(a, b + h, a, b, r)
  c.arcTo(a, b, a + w, b, r)
  c.fill()
}

function chrome(c: CanvasRenderingContext2D, w: number, h: number, title: string) {
  c.fillStyle = BG
  c.fillRect(0, 0, w, h)
  c.fillStyle = BAR
  c.fillRect(0, 0, w, 28)
  ;["#e8a07a", "#f2c76b", "#9ccf8c"].forEach((col, i) => {
    c.fillStyle = col
    c.beginPath()
    c.arc(20 + i * 18, 14, 5, 0, Math.PI * 2)
    c.fill()
  })
  text(c, title, 84, 15, 13, MUTED, 400, "left", "middle")
}

function text(c: CanvasRenderingContext2D, str: string, x: number, y: number, size: number, col: string, weight = 400, align: CanvasTextAlign = "left", baseline: CanvasTextBaseline = "alphabetic") {
  c.fillStyle = col
  c.font = `${weight} ${size}px ${FONT}`
  c.textAlign = align
  c.textBaseline = baseline
  c.fillText(str, x, y)
  c.textBaseline = "alphabetic"
}

function line(c: CanvasRenderingContext2D, x: number, y: number, w: number, h = 10, col = LINE) {
  rr(c, x, y, Math.max(0, w), h, h / 2, col)
}

function tick(c: CanvasRenderingContext2D, x: number, y: number, col = GOLD) {
  c.strokeStyle = col
  c.lineWidth = 4
  c.lineCap = "round"
  c.beginPath()
  c.moveTo(x - 8, y)
  c.lineTo(x - 2, y + 7)
  c.lineTo(x + 10, y - 7)
  c.stroke()
}

function box(c: CanvasRenderingContext2D, x: number, y: number, done: boolean) {
  rr(c, x - 11, y - 11, 22, 22, 6, done ? GOLD : "#ffffff")
  if (!done) {
    rr(c, x - 11, y - 11, 22, 22, 6, LINE)
    rr(c, x - 9, y - 9, 18, 18, 5, "#ffffff")
  } else {
    tick(c, x, y, "#ffffff")
  }
}

function bar(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
  if (h <= 0) return
  rr(c, x, y - h, w, h, Math.min(6, w / 2), col)
}

const grow = (tm: number, i: number, speed = 0.9, stagger = 0.18) => Math.max(0, Math.min(1, tm * speed - i * stagger))

const study: DrawFn = (c, w, h, tm) => {
  chrome(c, w, h, "Speakio · Dashboard")
  const rows = [120, 180, 90, 200, 150]
  const n = Math.floor(tm * 1.2) % (rows.length + 1)
  const f = (tm * 1.2) % 1
  rows.forEach((width, i) => {
    if (i > n) return
    line(c, 28, 62 + i * 28, width * (i < n ? 1 : f), 12, i % 3 === 0 ? GOLD : LINE)
  })
  const values = [0.45, 0.6, 0.5, 0.8]
  values.forEach((v, i) => bar(c, 300 + i * 44, 262, 28, 150 * v * grow(tm, i), i === 3 ? GOLD : GOLD_SOFT))
  line(c, 292, 266, 196, 3, LINE)
  text(c, "7.5", 296, 92, 44, INK)
  text(c, "overall band", 296, 112, 13, MUTED)
}

const listening: DrawFn = (c, w, h, tm) => {
  chrome(c, w, h, "Listening · Section 1")
  for (let i = 0; i < 27; i++) {
    const envelope = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.45 + 1))
    const v = Math.abs(Math.sin(tm * 7 + i * 0.7)) * envelope
    const height = 18 + v * 130
    rr(c, 28 + i * 17, 170 - height / 2, 9, height, 4, i % 5 === 0 ? GOLD : GOLD_SOFT)
  }
  const pulse = 1 + Math.sin(tm * 4) * 0.04
  c.fillStyle = "#ffffff"
  c.beginPath()
  c.arc(256, 68, 22 * pulse, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = GOLD
  c.lineWidth = 3
  c.stroke()
  c.fillStyle = INK
  c.beginPath()
  c.moveTo(250, 58)
  c.lineTo(264, 68)
  c.lineTo(250, 78)
  c.closePath()
  c.fill()
  line(c, 176, 272, 160, 8, LINE)
}

const reading: DrawFn = (c, w, h, tm) => {
  chrome(c, w, h, "Reading · Passage 1")
  const widths = [440, 420, 456, 380, 300, 440, 410, 456, 430, 250]
  const current = Math.floor(tm * 1.4) % widths.length
  let y = 60
  widths.forEach((width, i) => {
    if (i === 5) y += 14
    if (i === current) {
      c.fillStyle = "rgba(212,175,55,0.22)"
      rr(c, 20, y - 6, 472, 24, 6, "rgba(212,175,55,0.22)")
    }
    line(c, 28, y, width, 11, i === current ? "#bfa77a" : LINE)
    y += 26
  })
  rr(c, 28, 292, 456, 6, 3, LINE)
  rr(c, 28, 292, 456 * ((current + 1) / widths.length), 6, 3, GOLD)
}

const writing: DrawFn = (c, w, h, tm) => {
  chrome(c, w, h, "Writing · Task 2")
  const widths = [456, 440, 470, 420, 300, 456, 440, 380]
  const progress = (tm * 0.9) % (widths.length + 1)
  const full = Math.floor(progress)
  widths.forEach((width, i) => {
    if (i > full) return
    const f = i < full ? 1 : progress - full
    line(c, 28, 60 + i * 28, width * f, 12, LINE)
    if (i === full && Math.floor(tm * 2) % 2 === 0) {
      c.fillStyle = GOLD
      c.fillRect(28 + width * f + 2, 54 + i * 28, 3, 20)
    }
  })
  rr(c, 392, 48, 92, 26, 13, GOLD_SOFT)
  text(c, `${Math.min(250, Math.floor(tm * 30))} words`, 438, 61, 12, INK, 400, "center", "middle")
}

const speaking: DrawFn = (c, w, h, tm) => {
  chrome(c, w, h, "Speaking · Part 1")
  const pulse = 1 + Math.sin(tm * 5) * 0.05
  c.strokeStyle = GOLD_SOFT
  c.lineWidth = 6
  for (let i = 1; i <= 3; i++) {
    c.beginPath()
    c.arc(256, 120, 52 + i * 14 + Math.sin(tm * 3 + i) * 4, 0, Math.PI * 2)
    c.globalAlpha = 0.9 - i * 0.25
    c.stroke()
  }
  c.globalAlpha = 1
  c.fillStyle = "#ffffff"
  c.beginPath()
  c.arc(256, 120, 44 * pulse, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = GOLD
  c.lineWidth = 4
  c.stroke()
  c.fillStyle = GOLD_SOFT
  c.beginPath()
  c.arc(256, 108, 16, 0, Math.PI * 2)
  c.fill()
  rr(c, 228, 130, 56, 22, 11, GOLD_SOFT)
  text(c, "Examiner: let's talk about", 256, 226, 16, INK, 400, "center")
  const dots = Math.floor(tm * 3) % 4
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i < dots || dots === 0 ? GOLD : LINE
    c.beginPath()
    c.arc(236 + i * 20, 262, 6, 0, Math.PI * 2)
    c.fill()
  }
}

const results: DrawFn = (c, w, h, tm) => {
  chrome(c, w, h, "Band report")
  const skills: Array<[string, number]> = [
    ["L", 7],
    ["R", 6.5],
    ["W", 7.5],
    ["S", 8],
  ]
  skills.forEach(([label, value], i) => {
    const height = 170 * (value / 9) * grow(tm, i)
    bar(c, 300 + i * 46, 262, 30, height, i === 3 ? GOLD : GOLD_SOFT)
    text(c, label, 315 + i * 46, 284, 13, MUTED, 400, "center")
    if (height > 10) text(c, value.toFixed(1), 315 + i * 46, 262 - height - 8, 13, INK, 400, "center")
  })
  line(c, 292, 266, 196, 3, LINE)
  text(c, "7.5", 28, 150, 96, INK)
  text(c, "Overall band", 32, 180, 16, MUTED)
  rr(c, 32, 204, 140, 28, 14, GOLD_SOFT)
  text(c, "Target reached", 102, 218, 13, INK, 400, "center", "middle")
}

const planning: DrawFn = (c, w, h, tm) => {
  chrome(c, w, h, "Study plan · Day 5")
  const widths = [200, 160, 220, 140, 180]
  const done = Math.floor(tm * 0.7) % (widths.length + 1)
  widths.forEach((width, i) => {
    const y = 70 + i * 44
    box(c, 44, y, i < done)
    line(c, 72, y - 7, width, 12, i < done ? "#cfc8bb" : LINE)
  })
  // mini calendar
  rr(c, 320, 52, 164, 220, 12, "#ffffff")
  rr(c, 320, 52, 164, 220, 12, LINE)
  rr(c, 322, 54, 160, 216, 10, "#ffffff")
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 5; col++) {
      const day = r * 5 + col
      rr(c, 336 + col * 28, 72 + r * 40, 20, 20, 5, day < done ? GOLD : day < 15 ? "#efe9dd" : LINE)
    }
  }
}

const vocabulary: DrawFn = (c, w, h, tm) => {
  chrome(c, w, h, "Vocabulary")
  const flip = Math.cos(tm * 1.1)
  const showBack = flip < 0
  c.save()
  c.translate(256, 168)
  c.scale(Math.max(0.04, Math.abs(flip)), 1)
  rr(c, -176, -104, 352, 208, 16, "#ffffff")
  rr(c, -176, -104, 352, 208, 16, LINE)
  rr(c, -174, -102, 348, 204, 15, "#ffffff")
  if (!showBack) {
    text(c, "meticulous", 0, -30, 40, INK, 400, "center")
    text(c, "/məˈtɪkjʊləs/", 0, 2, 18, MUTED, 400, "center")
    text(c, "adjective", 0, 36, 15, GOLD, 400, "center")
  } else {
    line(c, -120, -50, 240, 14, INK)
    line(c, -140, -18, 280, 11, LINE)
    line(c, -140, 10, 260, 11, LINE)
    line(c, -140, 38, 180, 11, LINE)
  }
  c.restore()
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i === Math.floor(tm * 1.1 / Math.PI) % 5 ? GOLD : LINE
    c.beginPath()
    c.arc(216 + i * 20, 296, 5, 0, Math.PI * 2)
    c.fill()
  }
}

const certificate: DrawFn = (c, w, h, tm) => {
  chrome(c, w, h, "Certificate")
  rr(c, 56, 52, 400, 230, 10, "#ffffff")
  rr(c, 56, 52, 400, 230, 10, GOLD)
  rr(c, 59, 55, 394, 224, 8, "#ffffff")
  rr(c, 68, 64, 376, 206, 6, "#ffffff")
  rr(c, 68, 64, 376, 206, 6, GOLD_SOFT)
  rr(c, 71, 67, 370, 200, 5, "#ffffff")
  line(c, 150, 92, 212, 10, GOLD)
  line(c, 96, 122, 320, 9, INK)
  line(c, 110, 146, 292, 8, LINE)
  line(c, 96, 168, 320, 8, LINE)
  line(c, 150, 190, 212, 8, LINE)
  const pop = Math.min(1, tm * 1.5)
  c.save()
  c.translate(256, 226)
  c.scale(pop, pop)
  c.fillStyle = GOLD
  c.beginPath()
  c.arc(0, 0, 22, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = GOLD_SOFT
  c.beginPath()
  c.arc(0, 0, 14, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = GOLD
  ;[-1, 1].forEach((s) => {
    c.save()
    c.rotate(s * 0.35)
    c.fillRect(-4, 18, 8, 26)
    c.restore()
  })
  c.restore()
}

const profile: DrawFn = (c, w, h, tm) => {
  chrome(c, w, h, "Profile")
  c.fillStyle = "#ffffff"
  c.beginPath()
  c.arc(112, 130, 46, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = GOLD
  c.lineWidth = 4
  c.stroke()
  c.fillStyle = GOLD_SOFT
  c.beginPath()
  c.arc(112, 116, 16, 0, Math.PI * 2)
  c.fill()
  rr(c, 82, 140, 60, 24, 12, GOLD_SOFT)
  line(c, 186, 100, 220, 16, INK)
  line(c, 186, 134, 260, 10, LINE)
  line(c, 186, 158, 200, 10, LINE)
  const pulse = 1 + Math.sin(tm * 3) * 0.02
  c.save()
  c.translate(110, 232)
  c.scale(pulse, pulse)
  rr(c, -82, -22, 164, 44, 22, GOLD_SOFT)
  text(c, "Target 7.5", 0, 1, 16, INK, 400, "center", "middle")
  c.restore()
  ;(
    [
      [212, 232, "Listening", 0.78],
      [330, 232, "Writing", 0.55],
    ] as Array<[number, number, string, number]>
  ).forEach(([x, y, label, v], i) => {
    rr(c, x, y - 18, 110, 36, 18, "#ffffff")
    rr(c, x, y - 18, 110, 36, 18, LINE)
    rr(c, x + 4, y + 8, 102 * v, 6, 3, i === 0 ? GOLD : GOLD_SOFT)
    text(c, label, x + 55, y - 4, 12, MUTED, 400, "center")
  })
}

export const SCREENS: Record<MascotScenario, DrawFn> = {
  study,
  listening,
  reading,
  writing,
  speaking,
  results,
  planning,
  vocabulary,
  certificate,
  profile,
}

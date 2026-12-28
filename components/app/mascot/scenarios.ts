/**
 * Scenario list shared by the hero (UI) and the WebGL scene. Kept free of
 * three.js imports so the scene stays a lazy, separately loaded chunk.
 */
export type MascotScenario =
  | "study"
  | "listening"
  | "reading"
  | "writing"
  | "speaking"
  | "results"
  | "planning"
  | "vocabulary"
  | "certificate"
  | "profile"

export const MASCOT_LABELS: Record<MascotScenario, string> = {
  study: "3D student preparing for IELTS at a desk with a laptop",
  listening: "3D student practising IELTS Listening with headphones",
  reading: "3D student reading a book for IELTS Reading",
  writing: "3D student writing an IELTS essay with a pencil",
  speaking: "3D student speaking into a microphone for IELTS Speaking",
  results: "3D student reviewing rising band scores on a chart",
  planning: "3D student working through an IELTS study checklist",
  vocabulary: "3D student browsing vocabulary cards",
  certificate: "3D student with a sealed IELTS certificate",
  profile: "3D student with a candidate profile card",
}

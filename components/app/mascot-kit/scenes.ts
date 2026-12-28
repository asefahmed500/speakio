import * as THREE from "three"

import { V, type Cam, type Kit, type PersonOptions } from "./kit"
import { SCREENS } from "./screens"
import type { MascotScenario } from "../mascot/scenarios"

/** The Speakio student: soft-gold hoodie, navy trousers, glasses, short hair. */
const LOOK: PersonOptions = {
  top: "hoodie",
  pants: "pants2",
  hairc: "hair",
  skin: "skin",
  style: "short",
  beard: false,
  pose: "sit",
  z: 0.95,
}

function openBook(kit: Kit) {
  const { M } = kit
  const pages = kit.tex(256, 320, (c, w, h) => {
    c.fillStyle = "#fbfaf7"
    c.fillRect(0, 0, w, h)
    c.fillStyle = "#dcd5c8"
    for (let i = 0; i < 11; i++) c.fillRect(30, 40 + i * 24, i % 4 === 3 ? 130 : 196, 6)
  })
  const half = (side: -1 | 1) => {
    const g = new THREE.Group()
    g.position.set(side * 0.17, 1.085, 0.32)
    g.rotation.z = -side * 0.2
    kit.root.add(g)
    kit.mesh(kit.rbox(0.34, 0.028, 0.46, 0.01), M.gold, 0, -0.004, 0, g)
    kit.mesh(kit.rbox(0.32, 0.02, 0.44, 0.008), M.cream, 0, 0.012, 0, g)
    const sheet = kit.face(pages, 0.3, 0.42, 0, 0.024, 0, g)
    sheet.rotation.x = -Math.PI / 2
  }
  half(-1)
  half(1)
}

function notepad(kit: Kit) {
  const { M } = kit
  const paper = kit.mesh(kit.rbox(0.3, 0.006, 0.4, 0.004), M.cream, 0.62, 1.055, 0.32)
  paper.rotation.y = 0.12
  const lines = kit.tex(200, 260, (c, w, h) => {
    c.fillStyle = "#fbfaf7"
    c.fillRect(0, 0, w, h)
    c.fillStyle = "#d4af37"
    c.fillRect(22, 12, 70, 6)
    c.fillStyle = "#dcd5c8"
    for (let i = 0; i < 9; i++) c.fillRect(22, 28 + i * 24, i === 8 ? 90 : 150, 5)
  })
  const sheet = kit.face(lines, 0.26, 0.36, 0, 0.005, 0, paper)
  sheet.rotation.x = -Math.PI / 2
  kit.rod(V(0.5, 1.07, 0.48), V(0.76, 1.07, 0.2), 0.012, M.gold)
}

function microphone(kit: Kit) {
  const { M } = kit
  kit.mesh(kit.cyl(0.07, 0.08, 0.02), M.dark, 0.62, 1.06, 0.28)
  kit.mesh(kit.cyl(0.01, 0.01, 0.3), M.dark, 0.62, 1.22, 0.28)
  kit.mesh(new THREE.TorusGeometry(0.05, 0.006, 8, 24), M.gold, 0.62, 1.35, 0.28).rotation.x = Math.PI / 2
  kit.mesh(kit.sph(0.05), M.dark, 0.62, 1.4, 0.28)
}

/** Builds the workstation for one scenario and returns the camera framing. */
export function buildScenario(kit: Kit, scenario: MascotScenario): Cam {
  const typing = (extra: PersonOptions = {}): PersonOptions => ({
    ...LOOK,
    lean: -0.2,
    hands: [V(-0.13, 1.13, 0.3), V(0.13, 1.13, 0.3)],
    move: [kit.tap(0), kit.tap(1)],
    ...extra,
  })
  const resting = (extra: PersonOptions = {}): PersonOptions => ({
    ...LOOK,
    lean: -0.1,
    hands: [V(-0.24, 1.1, 0.05), V(0.24, 1.1, 0.05)],
    ...extra,
  })

  switch (scenario) {
    case "listening":
      kit.workstation({ screen: SCREENS.listening, person: resting({ lean: -0.05, acc: ["headset"] }) })
      break
    case "reading":
      kit.workstation({
        screen: SCREENS.reading,
        keyboard: false,
        person: { ...LOOK, lean: -0.32, hands: [V(-0.3, 1.14, 0.3), V(0.3, 1.14, 0.3)] },
        props: () => openBook(kit),
      })
      break
    case "writing":
      kit.workstation({ screen: SCREENS.writing, person: typing(), props: () => notepad(kit) })
      break
    case "speaking":
      kit.workstation({ screen: SCREENS.speaking, person: resting({ lean: -0.04 }), props: () => microphone(kit) })
      break
    case "results":
      kit.workstation({ screen: SCREENS.results, person: resting() })
      break
    case "planning":
      kit.workstation({ screen: SCREENS.planning, person: typing({ lean: -0.16 }) })
      break
    case "vocabulary":
      kit.workstation({ screen: SCREENS.vocabulary, person: typing({ lean: -0.16 }) })
      break
    case "certificate":
      kit.workstation({ screen: SCREENS.certificate, person: resting() })
      break
    case "profile":
      kit.workstation({ screen: SCREENS.profile, person: typing({ lean: -0.16 }) })
      break
    default:
      kit.workstation({ screen: SCREENS.study, person: typing() })
  }

  // Same framing as the kit's default: the whole setup visible, the figure small and clean.
  return { t: V(0, 1.1, 0.5), d: 5.6, az: 0.95, el: 0.3 }
}

"use client"

import * as THREE from "three"

/**
 * Mascot kit: a realistic seated character (about 7.5 heads tall, with face,
 * glasses and idle motion), an office chair and a workstation with a monitor
 * whose screen is a live canvas texture. Everything is procedural and local —
 * no HDR downloads — so the scene renders instantly and offline.
 *
 * Ported to TypeScript from the project's mascot kit.
 */

export type Vec3 = THREE.Vector3
export type DrawFn = (c: CanvasRenderingContext2D, w: number, h: number, tm: number) => void
export interface AnimTexture extends THREE.CanvasTexture {
  redraw: (tm: number) => void
}
type Mat = THREE.Material
export interface Mats {
  [key: string]: Mat
  gold: THREE.MeshStandardMaterial
}
export type Tick = (t: number) => void

export type MoveFn = (t: number) => [number, number, number]
export type PersonOptions = {
  x?: number
  y?: number
  z?: number
  s?: number
  ry?: number
  lean?: number
  pose?: "stand" | "sit" | "genie"
  top?: string
  skin?: string
  hairc?: string
  pants?: string
  style?: string
  acc?: string[]
  fem?: boolean
  short?: boolean
  glasses?: boolean
  beard?: boolean
  hands?: Array<Vec3 | undefined>
  move?: Array<MoveFn | undefined>
}

export const V = (x: number, y: number, z: number): Vec3 => new THREE.Vector3(x, y, z)

const DEFAULT: Record<string, number> = {
  hoodie: 0xf08a3c,
  skin: 0xc99672,
  hair: 0x1f1916,
  pants: 0x5a4033,
  accent: 0xf08a3c,
  cream: 0xfff3df,
  soft: 0xf1dcc0,
  dark: 0x6b4a36,
  line: 0x2a1f1a,
  eye: 0xf2efe9,
  iris: 0x4a3222,
  lip: 0xa0564b,
  shirt: 0xf4f1ec,
  suit: 0x2f3b52,
  coat: 0xf2efe9,
  scrub: 0x2f9e9a,
  vest: 0xf2992e,
  hat: 0xf5c518,
  skin2: 0x8d5a3b,
  skin3: 0xe8c3a0,
  hair2: 0x5a3a24,
  hair3: 0xb9b4ad,
  pants2: 0x2b3140,
}
const RGH: Record<string, number> = {
  hoodie: 0.92,
  skin: 0.55,
  hair: 0.42,
  pants: 0.9,
  accent: 0.6,
  cream: 0.55,
  soft: 0.55,
  dark: 0.5,
  line: 0.3,
  eye: 0.25,
  iris: 0.35,
  lip: 0.5,
  shirt: 0.9,
  suit: 0.85,
  coat: 0.9,
  scrub: 0.9,
  vest: 0.85,
  hat: 0.4,
  skin2: 0.55,
  skin3: 0.55,
  hair2: 0.42,
  hair3: 0.45,
  pants2: 0.9,
}

/** Speakio palette: white desk, soft-gold hoodie, navy trousers, gold accents. */
export const PALETTE: Record<string, number> = {
  hoodie: 0xf0dfae,
  skin: 0xc99672,
  hair: 0x1f1916,
  accent: 0xd4af37,
  cream: 0xfaf6ee,
  soft: 0xe9e1d2,
  dark: 0x2e2822,
  pants2: 0x2b3140,
}

export function makeMats(c: Record<string, number> = {}): Mats {
  const m = {} as Mats
  Object.keys(DEFAULT).forEach((k) => {
    const x = new THREE.MeshPhysicalMaterial({ color: c[k] != null ? c[k] : DEFAULT[k], roughness: RGH[k] || 0.78 })
    if (/^skin|^hair|^lip/.test(k)) {
      x.clearcoat = 0.18
      x.clearcoatRoughness = 0.55
    }
    m[k] = x
  })
  m.gold = new THREE.MeshStandardMaterial({ color: 0xffd36b, emissive: 0xffb000, emissiveIntensity: 0.45, roughness: 0.5 })
  return m
}

const UP = new THREE.Vector3(0, 1, 0)

export interface Cam {
  t: Vec3
  d: number
  az: number
  el: number
}

export interface Kit {
  root: THREE.Group
  ticks: Tick[]
  S: { glasses: boolean; beard: boolean }
  M: Mats
  V: typeof V
  mesh: (geo: THREE.BufferGeometry, m: Mat, x?: number, y?: number, z?: number, p?: THREE.Object3D) => THREE.Mesh
  rod: (a: Vec3, b: Vec3, r: number, m: Mat, p?: THREE.Object3D) => THREE.Mesh
  rbox: (w: number, h: number, d: number, r: number) => THREE.ExtrudeGeometry
  sph: (r: number) => THREE.SphereGeometry
  cyl: (a: number, b: number, h: number) => THREE.CylinderGeometry
  tex: (w: number, h: number, fn: DrawFn) => AnimTexture
  face: (t: THREE.Texture, w: number, h: number, x: number, y: number, z: number, p?: THREE.Object3D) => THREE.Mesh
  animTex: (t: AnimTexture, iv?: number) => AnimTexture
  tap: (k: number) => MoveFn
  person: (o: PersonOptions) => THREE.Group
  chairAt: (x: number, z: number, ry?: number) => THREE.Group
  workstation: (o: WorkstationOptions) => void
  addLights: (scene: THREE.Scene) => void
  addEnv: (renderer: THREE.WebGLRenderer, scene: THREE.Scene) => void
}

export interface WorkstationOptions {
  screen: DrawFn
  interval?: number
  person: PersonOptions
  /** Keyboard + mouse on the desk; off when the character reads a book instead. */
  keyboard?: boolean
  /** Extra desk props (book, paper, microphone…). */
  props?: () => void
}

export function createKit(palette: Record<string, number> = {}): Kit {
  const M = makeMats(palette)
  const root = new THREE.Group()
  const ticks: Tick[] = []
  const S = { glasses: true, beard: true }

  function mesh(geo: THREE.BufferGeometry, m: Mat, x = 0, y = 0, z = 0, p?: THREE.Object3D): THREE.Mesh {
    const o = new THREE.Mesh(geo, m)
    o.position.set(x, y, z)
    o.castShadow = true
    o.receiveShadow = true
    ;(p || root).add(o)
    return o
  }
  const sph = (r: number) => new THREE.SphereGeometry(r, 32, 24)
  const cyl = (a: number, b: number, h: number) => new THREE.CylinderGeometry(a, b, h, 32)

  /** Rounded box built from an extruded rounded rectangle. */
  function rbox(w: number, h: number, d: number, r: number): THREE.ExtrudeGeometry {
    r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)
    const iw = w - 2 * r
    const ih = h - 2 * r
    const k = r * 0.9
    const s = new THREE.Shape()
    s.moveTo(-iw / 2 + k, -ih / 2)
    s.lineTo(iw / 2 - k, -ih / 2)
    s.quadraticCurveTo(iw / 2, -ih / 2, iw / 2, -ih / 2 + k)
    s.lineTo(iw / 2, ih / 2 - k)
    s.quadraticCurveTo(iw / 2, ih / 2, iw / 2 - k, ih / 2)
    s.lineTo(-iw / 2 + k, ih / 2)
    s.quadraticCurveTo(-iw / 2, ih / 2, -iw / 2, ih / 2 - k)
    s.lineTo(-iw / 2, -ih / 2 + k)
    s.quadraticCurveTo(-iw / 2, -ih / 2, -iw / 2 + k, -ih / 2)
    const g = new THREE.ExtrudeGeometry(s, {
      depth: Math.max(d - 2 * r, 0.001),
      bevelEnabled: true,
      bevelThickness: r,
      bevelSize: r,
      bevelSegments: 5,
      curveSegments: 8,
    })
    g.translate(0, 0, -(d - 2 * r) / 2)
    return g
  }

  function limb(m: THREE.Mesh, a: Vec3, b: Vec3) {
    const d = b.clone().sub(a)
    m.position.copy(a).addScaledVector(d, 0.5)
    m.scale.y = d.length()
    m.quaternion.setFromUnitVectors(UP, d.normalize())
  }
  function rod(a: Vec3, b: Vec3, r: number, m: Mat, p?: THREE.Object3D) {
    const o = mesh(cyl(r, r, 1), m, 0, 0, 0, p)
    limb(o, a, b)
    return o
  }

  function tex(w: number, h: number, fn: DrawFn): AnimTexture {
    const canvas = document.createElement("canvas")
    canvas.width = w
    canvas.height = h
    const x = canvas.getContext("2d")
    const t = new THREE.CanvasTexture(canvas) as AnimTexture
    t.anisotropy = 4
    t.redraw = (tm: number) => {
      if (x) fn(x, w, h, tm || 0)
      t.needsUpdate = true
    }
    t.redraw(0)
    return t
  }

  function face(t: THREE.Texture, w: number, h: number, x: number, y: number, z: number, p?: THREE.Object3D) {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }))
    o.position.set(x, y, z)
    ;(p || root).add(o)
    return o
  }

  /** Typing hand: small lateral drift plus a fast up/down tap. */
  const tap =
    (k: number): MoveFn =>
    (t) => [Math.sin(t * 3 + k) * 0.04, Math.max(0, Math.sin(t * 14 + k * 2.4)) * 0.035, 0]

  /** Redraw a canvas texture at a fixed cadence. */
  function animTex(t: AnimTexture, iv = 0.08) {
    let a = 0
    ticks.push((tm) => {
      if (tm - a > iv) {
        a = tm
        t.redraw(tm)
      }
    })
    return t
  }

  type Arm = {
    s: number
    sh: Vec3
    up: THREE.Mesh
    fo: THREE.Mesh
    ej: THREE.Mesh
    hd: THREE.Mesh
    base: Vec3
    move?: MoveFn
  }

  /**
   * Builds the character. Faces -Z. `hands` are world-space targets for the
   * two-bone IK arms; `move` adds per-hand animation offsets.
   */
  function person(o: PersonOptions): THREE.Group {
    const pose = o.pose || "stand"
    const sit = pose === "sit"
    const py = sit ? 0.8 : 1.2
    const lean = o.lean || 0
    const g = new THREE.Group()
    const top = o.top || "hoodie"
    const TOP = M[top] || M.hoodie
    const SK = M[o.skin || "skin"]
    const HC = M[o.hairc || "hair"]
    const PN = M[o.pants || "pants"]
    const fem = !!o.fem
    const sw = fem ? 0.27 : 0.3
    const st = o.style || "short"
    g.position.set(o.x || 0, o.y || 0, o.z || 0)
    g.rotation.y = o.ry || 0
    g.scale.setScalar(o.s || 1)
    root.add(g)

    const add = (geo: THREE.BufferGeometry, m: Mat, x = 0, y = 0, z = 0, p?: THREE.Object3D) => mesh(geo, m, x, y, z, p || g)
    const el = (m: Mat, x: number, y: number, z: number, sx: number, sy: number, sz: number, p?: THREE.Object3D) => {
      const e = add(sph(1), m, x, y, z, p)
      e.scale.set(sx, sy, sz)
      return e
    }

    // Hips and legs
    el(PN, 0, py, 0, 0.19, 0.12, 0.14)
    if (pose === "genie") {
      limb(add(new THREE.CylinderGeometry(0.03, 0.2, 1, 32), PN), V(0, py - 0.05, 0), V(0, py - 0.65, 0.65))
    } else {
      ;[-1, 1].forEach((s) => {
        const hip = V(s * 0.095, py - 0.02, 0)
        const kn = sit ? V(s * 0.09, 0.72, -0.55) : V(s * 0.09, 0.64, -0.02)
        const an = sit ? V(s * 0.09, 0.12, -0.6) : V(s * 0.09, 0.1, 0)
        limb(add(new THREE.CylinderGeometry(0.065, 0.088, 1, 24), PN), hip, kn)
        limb(add(new THREE.CylinderGeometry(0.045, 0.062, 1, 24), PN), kn, an)
        add(sph(0.088), PN, hip.x, hip.y, hip.z)
        add(sph(0.066), PN, kn.x, kn.y, kn.z)
        el(M.cream, s * 0.09, 0.045, an.z - 0.07, 0.05, 0.04, 0.115)
      })
    }

    // Torso and head
    const ub = new THREE.Group()
    ub.position.set(0, py, 0)
    ub.rotation.x = lean
    g.add(ub)
    add(new THREE.CylinderGeometry(0.215, 0.19, 0.4, 32), TOP, 0, 0.21, 0, ub).scale.z = 0.72
    el(TOP, 0, 0.5, 0, fem ? 0.22 : 0.245, 0.19, 0.17, ub)
    el(TOP, 0, 0.67, 0, fem ? 0.3 : 0.34, 0.095, 0.125, ub)
    add(new THREE.CylinderGeometry(0.052, 0.062, 0.16, 20), SK, 0, 0.79, 0, ub)
    if (top === "hoodie") add(new THREE.TorusGeometry(0.085, 0.032, 12, 28), TOP, 0, 0.76, 0.035, ub).rotation.x = Math.PI / 2.15
    if (top === "hoodie") {
      ;[-1, 1].forEach((s) => add(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 8), M.cream, s * 0.04, 0.5, -0.166, ub))
    }
    const head = new THREE.Group()
    head.position.set(0, 0.98, 0)
    ub.add(head)
    el(SK, 0, 0, 0, 0.105, 0.158, 0.125, head)
    el(SK, 0, -0.085, -0.012, 0.088, 0.07, 0.105, head)

    // Face: eyes, brows, nose, lips, ears, glasses
    const gl: THREE.Object3D[] = []
    ;[-1, 1].forEach((s) => {
      el(SK, s * 0.104, -0.005, 0.005, 0.012, 0.03, 0.02, head)
      el(M.eye, s * 0.043, 0.025, -0.108, 0.021, 0.015, 0.01, head)
      el(M.iris, s * 0.043, 0.025, -0.115, 0.0115, 0.0115, 0.004, head)
      el(M.line, s * 0.043, 0.025, -0.1185, 0.006, 0.006, 0.002, head)
      add(rbox(0.05, 0.01, 0.014, 0.004), HC, s * 0.045, 0.062, -0.1, head).rotation.z = -s * 0.1
      el(SK, s * 0.016, -0.045, -0.122, 0.01, 0.01, 0.01, head)
      el(HC, s * 0.1, -0.03, -0.01, 0.012, 0.045, 0.035, head)
      gl.push(add(new THREE.TorusGeometry(0.04, 0.0032, 8, 32), M.line, s * 0.045, 0.025, -0.119, head))
      gl.push(rod(V(s * 0.084, 0.03, -0.1), V(s * 0.103, 0.03, -0.01), 0.0026, M.line, head))
    })
    el(SK, 0, 0, -0.118, 0.012, 0.035, 0.014, head)
    el(SK, 0, -0.04, -0.132, 0.017, 0.014, 0.016, head)
    el(M.lip, 0, -0.088, -0.117, 0.027, 0.0075, 0.012, head)
    el(M.lip, 0, -0.1, -0.115, 0.024, 0.01, 0.012, head)
    gl.push(add(rbox(0.024, 0.004, 0.004, 0.002), M.line, 0, 0.03, -0.12, head))
    if (o.glasses === false) {
      gl.forEach((m) => head.remove(m))
      gl.length = 0
    }
    gl.forEach((m) => {
      m.visible = S.glasses
    })

    // Hair styles
    if (st !== "bald") {
      const hc = add(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.43), HC, 0, 0.012, 0.015, head)
      hc.scale.set(0.113, 0.168, 0.136)
      hc.rotation.x = 0.5
    }
    if (st === "short") el(HC, 0, 0.147, -0.04, 0.07, 0.035, 0.085, head).rotation.x = 0.25
    if (st === "long") {
      el(HC, 0, -0.12, 0.065, 0.12, 0.19, 0.09, head)
      ;[-1, 1].forEach((s) => el(HC, s * 0.098, -0.09, -0.01, 0.028, 0.14, 0.06, head))
    }
    if (st === "bun") el(HC, 0, 0.17, 0.085, 0.055, 0.055, 0.055, head)
    if (st === "pony") rod(V(0, 0.06, 0.12), V(0, -0.16, 0.2), 0.032, HC, head)
    if (st === "curly") {
      for (let ci = 0; ci < 14; ci++) {
        const ca = (ci / 14) * 6.2832
        el(HC, Math.sin(ca) * 0.1, 0.09, Math.cos(ca) * 0.1 + 0.02, 0.035, 0.035, 0.035, head)
      }
      for (let cj = 0; cj < 5; cj++) el(HC, Math.sin(cj * 1.3) * 0.05, 0.15, Math.cos(cj * 1.3) * 0.05, 0.04, 0.04, 0.04, head)
    }

    // Accessories
    const acc = o.acc || []
    if (top === "suit") el(M.shirt, 0, 0.6, -0.13, 0.075, 0.15, 0.04, ub)
    if (acc.indexOf("tie") >= 0) {
      add(rbox(0.045, 0.22, 0.02, 0.01), M.accent, 0, 0.52, -0.172, ub)
      add(sph(0.028), M.accent, 0, 0.63, -0.168, ub)
    }
    if (acc.indexOf("badge") >= 0) {
      add(rbox(0.07, 0.1, 0.012, 0.004), M.cream, 0.13, 0.42, -0.172, ub)
      add(rbox(0.03, 0.012, 0.014, 0.004), M.accent, 0.13, 0.48, -0.172, ub)
    }
    if (acc.indexOf("headset") >= 0) {
      const hb = add(new THREE.TorusGeometry(0.115, 0.009, 8, 28, Math.PI), M.dark, 0, 0.02, 0, head)
      hb.scale.set(1, 1.25, 1.1)
      ;[-1, 1].forEach((s) => add(sph(0.03), M.dark, s * 0.113, -0.005, 0.005, head))
      rod(V(0.113, -0.02, -0.01), V(0.045, -0.095, -0.105), 0.005, M.dark, head)
    }

    // Beard (hidden by default in Speakio for a clean student look)
    const bd: THREE.Object3D[] = []
    const JB = (a: number, b: number, c: number, d: number) => {
      const m = add(new THREE.SphereGeometry(1, 40, 24, a, b, c, d), HC, 0, -0.03, -0.005, head)
      m.scale.set(0.112, 0.18, 0.137)
      return m
    }
    bd.push(JB(Math.PI, Math.PI, Math.PI * 0.64, Math.PI * 0.36), JB(Math.PI, 1.05, Math.PI * 0.47, Math.PI * 0.17), JB(Math.PI * 2 - 1.05, 1.05, Math.PI * 0.47, Math.PI * 0.17))
    ;[-1, 1].forEach((s) => {
      const m = el(HC, s * 0.016, -0.072, -0.121, 0.022, 0.009, 0.012, head)
      m.rotation.z = -s * 0.2
      bd.push(m)
    })
    if (o.beard === false) {
      bd.forEach((m) => head.remove(m))
      bd.length = 0
    }
    bd.forEach((m) => {
      m.visible = S.beard
    })

    // Arms with two-bone IK toward the hand targets
    const rot = new THREE.Matrix4().makeRotationX(lean)
    g.updateMatrixWorld(true)
    const arms: Arm[] = []
    ;[-1, 1].forEach((s, i) => {
      const sh = V(s * sw, 0.66, 0).applyMatrix4(rot).add(V(0, py, 0))
      add(sph(0.062), TOP, sh.x, sh.y, sh.z)
      const target = o.hands && o.hands[i]
      arms.push({
        s,
        sh,
        up: add(new THREE.CylinderGeometry(0.048, 0.058, 1, 20), TOP),
        fo: add(new THREE.CylinderGeometry(0.04, 0.048, 1, 20), o.short ? SK : TOP),
        ej: add(sph(0.048), TOP),
        hd: el(SK, 0, 0, 0, 0.038, 0.026, 0.058),
        base: target ? g.worldToLocal(target.clone()) : sit ? V(s * 0.2, 0.95, -0.3) : V(s * 0.36, py + 0.04, -0.03),
        move: o.move && o.move[i],
      })
    })
    const Z = V(0, 0, 1)
    function solve(a: Arm, t: number) {
      const h = a.base.clone()
      const L1 = 0.34
      const L2 = 0.31
      const R = L1 + L2 - 0.02
      if (a.move) {
        const d = a.move(t)
        h.x += d[0]
        h.y += d[1]
        h.z += d[2]
      }
      const dir = h.clone().sub(a.sh)
      let dist = dir.length()
      if (dist > R) {
        dir.setLength(R)
        h.copy(a.sh).add(dir)
        dist = R
      }
      dir.normalize()
      const a1 = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist)
      const hh = Math.sqrt(Math.max(L1 * L1 - a1 * a1, 0.0004))
      const hint = V(a.s * 0.7, -1, 0.55)
      hint.addScaledVector(dir, -hint.dot(dir)).normalize()
      const e = a.sh.clone().addScaledVector(dir, a1).addScaledVector(hint, hh)
      limb(a.up, a.sh, e)
      limb(a.fo, e, h)
      a.ej.position.copy(e)
      a.hd.position.copy(h)
      a.hd.quaternion.setFromUnitVectors(Z, h.clone().sub(e).normalize())
    }
    const ph = (o.x || 0) + (o.z || 0)
    const tilt = 0.04 - lean * 0.7
    function tick(t: number) {
      head.rotation.x = tilt + Math.sin(t * 1.4 + ph) * 0.02
      head.rotation.y = Math.sin(t * 0.6 + ph) * 0.05
      arms.forEach((a) => solve(a, t))
    }
    tick(0)
    g.userData.head = head
    ticks.push(tick)
    return g
  }

  function chairAt(x: number, z: number, ry = 0) {
    const ch = new THREE.Group()
    ch.position.set(x, 0, z)
    ch.rotation.y = ry
    root.add(ch)
    mesh(rbox(0.62, 0.1, 0.62, 0.05), M.soft, 0, 0.62, -0.1, ch)
    mesh(rbox(0.58, 0.72, 0.08, 0.04), M.soft, 0, 1.08, 0.2, ch)
    mesh(cyl(0.06, 0.06, 0.45), M.dark, 0, 0.35, -0.1, ch)
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Group()
      g.rotation.y = (i / 5) * 6.2832
      g.position.z = -0.1
      ch.add(g)
      mesh(rbox(0.08, 0.06, 0.4, 0.025), M.dark, 0, 0.14, 0.2, g)
      mesh(sph(0.05), M.soft, 0, 0.05, 0.4, g)
    }
    return ch
  }

  /** Desk, monitor with a live screen, keyboard, chair and the seated character. */
  function workstation({ screen, interval = 0.06, person: personOpts, keyboard = true, props }: WorkstationOptions) {
    mesh(rbox(3.2, 0.1, 1.4, 0.05), M.cream, 0, 1, 0)
    ;[
      [-1.45, -0.55],
      [1.45, -0.55],
      [-1.45, 0.55],
      [1.45, 0.55],
    ].forEach((p) => mesh(cyl(0.05, 0.05, 0.96), M.soft, p[0], 0.48, p[1]))

    if (keyboard) {
      mesh(rbox(1, 0.06, 0.7, 0.03), M.soft, 0, 1.08, 0.15)
      mesh(rbox(0.78, 0.02, 0.26, 0.01), M.cream, 0, 1.115, 0.22)
      mesh(sph(0.035), M.cream, 0.56, 1.075, 0.22).scale.set(1, 0.7, 1.3)
    }

    const hg = new THREE.Group()
    hg.position.set(0, 1.1, -0.2)
    hg.rotation.x = -0.3
    root.add(hg)
    mesh(rbox(1, 0.66, 0.05, 0.025), M.soft, 0, 0.33, 0, hg)
    face(animTex(tex(512, 320, screen), interval), 0.9, 0.56, 0, 0.33, 0.028, hg)

    chairAt(0, 0.95, 0)
    if (props) props()
    person(personOpts)
  }

  function addLights(scene: THREE.Scene) {
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d2c4, 0.4))
    const sun = new THREE.DirectionalLight(0xfff4e0, 1.1)
    sun.position.set(4, 8, 6)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.radius = 5
    sun.shadow.bias = -0.0005
    const c = sun.shadow.camera
    c.left = -6
    c.right = 6
    c.top = 6
    c.bottom = -6
    c.near = 1
    c.far = 25
    scene.add(sun)
    scene.add(root)
  }

  /** Image-based lighting from a tiny procedural room (no network asset). */
  function addEnv(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
    try {
      const pm = new THREE.PMREMGenerator(renderer)
      const es = new THREE.Scene()
      es.add(new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.62, 0.6, 0.56), side: THREE.BackSide })))
      ;[
        [0, 12, 0, 16, 0.3, 16, 3.5],
        [12, 5, 6, 0.3, 9, 12, 2.6],
        [-12, 4, 5, 0.3, 9, 12, 1.5],
        [0, 4, -12, 16, 7, 0.3, 2],
        [0, -0.5, 0, 40, 0.2, 40, 0.7],
      ].forEach((b) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(b[3], b[4], b[5]), new THREE.MeshBasicMaterial({ color: new THREE.Color(b[6], b[6] * 0.98, b[6] * 0.94) }))
        m.position.set(b[0], b[1], b[2])
        es.add(m)
      })
      scene.environment = pm.fromScene(es, 0.03).texture
    } catch {
      /* Lighting still works without the environment map. */
    }
  }

  return {
    root,
    ticks,
    S,
    M,
    V,
    mesh,
    rod,
    rbox,
    sph,
    cyl,
    tex,
    face,
    animTex,
    tap,
    person,
    chairAt,
    workstation,
    addLights,
    addEnv,
  }
}

/** Positions the camera on an orbit around `cam.t`; narrow containers zoom out so the scene stays in frame. */
export function placeCam(camera: THREE.PerspectiveCamera, cam: Cam) {
  const d = cam.d * Math.max(1, 1.2 / camera.aspect)
  camera.position.set(
    cam.t.x + Math.sin(cam.az) * Math.cos(cam.el) * d,
    cam.t.y + Math.sin(cam.el) * d,
    cam.t.z + Math.cos(cam.az) * Math.cos(cam.el) * d
  )
  camera.lookAt(cam.t)
}

"use client"

import * as React from "react"
import * as THREE from "three"

import { createKit, PALETTE, placeCam } from "./kit"
import { buildScenario } from "./scenes"
import type { MascotScenario } from "../mascot/scenarios"

/**
 * Mounts the WebGL mascot once per scenario. ResizeObserver keeps the canvas
 * matched to its container; the renderer and scene are disposed on unmount.
 */
export function MascotStage({ scenario }: { scenario: MascotScenario }) {
  const hostRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    const canvas = renderer.domElement
    host.appendChild(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
    const kit = createKit(PALETTE)
    kit.addLights(scene)
    kit.addEnv(renderer, scene)
    const cam = buildScenario(kit, scenario)

    const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.ShadowMaterial({ opacity: 0.16 }))
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    const render = (t: number) => {
      kit.ticks.forEach((f) => f(t))
      placeCam(camera, cam)
      renderer.render(scene, camera)
    }
    const size = () => {
      const w = host.clientWidth || 600
      const h = host.clientHeight || 400
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      if (reduceMotion) render(0)
    }
    const observer = new ResizeObserver(size)
    observer.observe(host)
    size()

    // Mouse-only look-around. No wheel zoom, so the page keeps scrolling normally.
    let dragging = false
    let px = 0
    let py = 0
    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return
      dragging = true
      px = e.clientX
      py = e.clientY
      canvas.setPointerCapture(e.pointerId)
      canvas.style.cursor = "grabbing"
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      cam.az = clamp(cam.az - (e.clientX - px) * 0.005, 0.35, 1.55)
      cam.el = clamp(cam.el + (e.clientY - py) * 0.003, 0.08, 0.75)
      px = e.clientX
      py = e.clientY
      if (reduceMotion) render(0)
    }
    const onUp = () => {
      dragging = false
      canvas.style.cursor = "grab"
    }
    canvas.style.cursor = "grab"
    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerup", onUp)
    canvas.addEventListener("pointercancel", onUp)

    let raf = 0
    const start = performance.now()
    if (reduceMotion) {
      render(0)
    } else {
      const loop = () => {
        raf = requestAnimationFrame(loop)
        render((performance.now() - start) / 1000)
      }
      loop()
    }

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerup", onUp)
      canvas.removeEventListener("pointercancel", onUp)
      scene.environment?.dispose()
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (!m.isMesh) return
        m.geometry.dispose()
        const mats = Array.isArray(m.material) ? m.material : [m.material]
        mats.forEach((mat) => {
          const map = (mat as THREE.MeshBasicMaterial).map
          if (map) map.dispose()
          mat.dispose()
        })
      })
      renderer.dispose()
      if (canvas.parentElement === host) host.removeChild(canvas)
    }
  }, [scenario])

  return <div ref={hostRef} className="mascot-stage__host" />
}

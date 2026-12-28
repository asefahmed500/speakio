"use client"

import * as React from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { ContactShadows, Environment, Float, OrbitControls, RoundedBox } from "@react-three/drei"
import { Box3, PerspectiveCamera, Quaternion, Vector3, type Group } from "three"
import type { MascotScenario } from "./scenarios"

const GOLD = "#D4AF37"
const GOLD_SOFT = "#E7D8A8"
const LINE = "#DAD5CA"
const LINE_DARK = "#B9B2A4"
const INK = "#1A1714"

function useReducedMotion() {
  const [reduce, setReduce] = React.useState(false)
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduce(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  return reduce
}

/* ───────────────────────── Furniture (preserved) ───────────────────────── */

function Chair() {
  return (
    <group position={[0, 0, 0]}>
      <RoundedBox args={[1.2, 0.12, 1.15]} radius={0.05} smoothness={4} position={[0, 1.0, 0]}>
        <meshStandardMaterial color="#FAFAF8" roughness={0.28} metalness={0.15} />
      </RoundedBox>
      <RoundedBox args={[1.1, 1.25, 0.14]} radius={0.06} smoothness={4} position={[0, 1.72, -0.48]}>
        <meshStandardMaterial color="#FCFCFA" roughness={0.28} metalness={0.12} />
      </RoundedBox>
      <mesh position={[0, 1.05, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.5, 0.015, 16, 80, Math.PI]} />
        <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.75} />
      </mesh>
      {[[-0.45, 0.5, 0.42], [0.45, 0.5, 0.42], [-0.45, 0.5, -0.35], [0.45, 0.5, -0.35]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <cylinderGeometry args={[0.045, 0.045, 1, 24]} />
          <meshStandardMaterial color={GOLD_SOFT} roughness={0.25} metalness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 0.05, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.05, 32]} />
        <meshStandardMaterial color="#D8CBA6" roughness={0.3} metalness={0.55} />
      </mesh>
    </group>
  )
}

function Desk() {
  return (
    <group position={[0, 0, 1.05]}>
      <RoundedBox args={[2.8, 0.1, 1.2]} radius={0.04} smoothness={4} position={[0, 1.35, 0]}>
        <meshStandardMaterial color="#FCFCFA" roughness={0.2} metalness={0.08} />
      </RoundedBox>
      {[[-1.2, 0.67, 0.45], [1.2, 0.67, 0.45], [-1.2, 0.67, -0.45], [1.2, 0.67, -0.45]].map((p, i) => (
        <RoundedBox key={i} args={[0.1, 1.35, 0.1]} radius={0.02} smoothness={4} position={p as [number, number, number]}>
          <meshStandardMaterial color="#EEEAE0" roughness={0.25} metalness={0.15} />
        </RoundedBox>
      ))}
      <mesh position={[0, 1.405, 0.58]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[2.4, 0.02, 0.01]} />
        <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.8} />
      </mesh>
    </group>
  )
}

function Laptop({ position = [0.2, 1.4, 0.85], rotation = [0, -0.18, 0] }: { position?: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[0.95, 0.04, 0.65]} radius={0.02} smoothness={4} position={[0, 0.02, 0]}>
        <meshStandardMaterial color="#F5F3EE" roughness={0.25} metalness={0.2} />
      </RoundedBox>
      <group position={[0, 0.34, -0.3]} rotation={[-0.18, 0, 0]}>
        <RoundedBox args={[0.92, 0.62, 0.04]} radius={0.02} smoothness={4}>
          <meshStandardMaterial color="#EFECE6" roughness={0.2} metalness={0.25} />
        </RoundedBox>
        <mesh position={[0, 0, 0.021]}>
          <planeGeometry args={[0.82, 0.52]} />
          <meshStandardMaterial color={INK} roughness={0.2} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.12, 0.03]}>
          <planeGeometry args={[0.34, 0.05]} />
          <meshStandardMaterial color="#E7D28A" />
        </mesh>
        <mesh position={[-0.08, -0.01, 0.03]}>
          <planeGeometry args={[0.46, 0.035]} />
          <meshStandardMaterial color="#EFE7D2" />
        </mesh>
        <mesh position={[-0.1, -0.09, 0.03]}>
          <planeGeometry args={[0.42, 0.03]} />
          <meshStandardMaterial color="#D8CFAF" />
        </mesh>
        <mesh position={[0.24, -0.16, 0.03]}>
          <planeGeometry args={[0.18, 0.07]} />
          <meshStandardMaterial color={GOLD} />
        </mesh>
      </group>
    </group>
  )
}

/* ───────────────────────── Character (preserved, pose per scenario) ───────────────────────── */

function Headphones() {
  return (
    <group>
      <mesh>
        <torusGeometry args={[0.31, 0.028, 12, 40, Math.PI]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} metalness={0.1} />
      </mesh>
      {[-0.285, 0.285].map((x) => (
        <group key={x} position={[x, -0.04, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.085, 0.085, 0.06, 24]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.35} metalness={0.1} />
          </mesh>
          <mesh position={[x < 0 ? -0.032 : 0.032, 0, 0]} rotation={[0, x < 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
            <circleGeometry args={[0.055, 24]} />
            <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function SoundWaves() {
  return (
    <group position={[0.62, 2.58, 0.12]} rotation={[0, 0.62, 0]}>
      {[0.16, 0.27].map((r, i) => (
        <mesh key={r} position={[i * 0.05, i * 0.04, i * 0.01]}>
          <torusGeometry args={[r, 0.012, 8, 24, Math.PI * 0.55]} />
          <meshStandardMaterial color={GOLD} roughness={0.3} metalness={0.6} transparent opacity={0.75 - i * 0.25} />
        </mesh>
      ))}
    </group>
  )
}

function Book() {
  const half = (side: -1 | 1) => (
    <group position={[side * 0.2, 0, 0]} rotation={[0, 0, -side * 0.28]}>
      <mesh>
        <boxGeometry args={[0.4, 0.025, 0.52]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.018, 0]}>
        <boxGeometry args={[0.43, 0.014, 0.55]} />
        <meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.5} />
      </mesh>
      {[-0.16, -0.08, 0, 0.08, 0.16].map((z) => (
        <mesh key={z} position={[0, 0.014, z]}>
          <planeGeometry args={[0.3, 0.016]} />
          <meshStandardMaterial color={LINE_DARK} />
        </mesh>
      ))}
    </group>
  )
  return (
    <group position={[0, 1.46, 0.5]} rotation={[-0.9, 0, 0]}>
      {half(-1)}
      {half(1)}
    </group>
  )
}

function Pencil() {
  // Tip rests on the paper; the shaft runs back to the right hand.
  const up = new Vector3(0.4, -0.4, -0.82).normalize()
  const orientation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), up)
  return (
    <group position={[0.14, 1.43, 0.93]} quaternion={orientation}>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.34, 16]} />
        <meshStandardMaterial color={INK} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.021, 0.021, 0.03, 16]} />
        <meshStandardMaterial color={GOLD} roughness={0.3} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.035, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.02, 0.07, 16]} />
        <meshStandardMaterial color="#2B2724" roughness={0.5} />
      </mesh>
    </group>
  )
}

function Paper() {
  return (
    <group position={[0.12, 1.406, 0.98]} rotation={[0, 0.1, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.34, 0.44]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.7} />
      </mesh>
      {[-0.15, -0.09, -0.03, 0.03].map((z, i) => (
        <mesh key={z} position={[i === 3 ? -0.03 : 0, 0.003, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[i === 3 ? 0.22 : 0.27, 0.012]} />
          <meshStandardMaterial color={LINE_DARK} />
        </mesh>
      ))}
      <mesh position={[0, 0.003, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.18, 0.016]} />
        <meshStandardMaterial color={GOLD} />
      </mesh>
    </group>
  )
}

function Mug() {
  return (
    <group position={[-0.75, 1.4, 0.95]}>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.09, 0.08, 0.18, 24]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.3} metalness={0.05} />
      </mesh>
      <mesh position={[0.1, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.05, 0.012, 8, 20]} />
        <meshStandardMaterial color={GOLD} roughness={0.3} metalness={0.7} />
      </mesh>
    </group>
  )
}

function Microphone() {
  return (
    <group position={[0.42, 1.4, 0.98]}>
      <mesh position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.1, 0.11, 0.024, 32]} />
        <meshStandardMaterial color="#F2EFE8" roughness={0.3} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.3, 12]} />
        <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.37, 0]}>
        <torusGeometry args={[0.05, 0.01, 8, 24]} />
        <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.43, 0]}>
        <sphereGeometry args={[0.065, 24, 24]} />
        <meshStandardMaterial color="#2B2724" roughness={0.6} />
      </mesh>
    </group>
  )
}

function Human({ scenario }: { scenario: MascotScenario }) {
  const skin = "#EED8CA"
  const shirt = "#FBFAF7"
  const pants = "#D9D6CF"
  const shoe = "#F7F5F1"
  const tilted = scenario === "reading" || scenario === "writing"
  const headTilt = tilted ? 0.3 : scenario === "speaking" ? 0.08 : 0
  return (
    <group position={[0, 0, 0.1]}>
      <group position={[0, 2.15, -0.05]} rotation={[headTilt, 0, 0]}>
        <mesh>
          <sphereGeometry args={[0.23, 32, 32]} />
          <meshStandardMaterial color={skin} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.13, -0.02]} scale={[1, 0.72, 1]}>
          <sphereGeometry args={[0.24, 32, 32]} />
          <meshStandardMaterial color="#3A2F2A" roughness={0.7} />
        </mesh>
        {scenario === "listening" && <Headphones />}
      </group>
      <mesh position={[0, 1.9, -0.03]}>
        <cylinderGeometry args={[0.07, 0.09, 0.16, 24]} />
        <meshStandardMaterial color={skin} roughness={0.45} />
      </mesh>
      <RoundedBox args={[0.62, 0.72, 0.32]} radius={0.1} smoothness={4} position={[0, 1.48, -0.02]}>
        <meshStandardMaterial color={shirt} roughness={0.45} metalness={0.05} />
      </RoundedBox>
      <mesh position={[0, 1.28, 0.145]}>
        <boxGeometry args={[0.12, 0.015, 0.01]} />
        <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.8} />
      </mesh>
      <mesh position={[-0.43, 1.48, 0.18]} rotation={[1.1, 0.2, 0.4]}>
        <capsuleGeometry args={[0.075, 0.55, 8, 16]} />
        <meshStandardMaterial color={shirt} roughness={0.45} />
      </mesh>
      <mesh position={[0.43, 1.5, 0.22]} rotation={[1.0, -0.2, -0.4]}>
        <capsuleGeometry args={[0.075, 0.55, 8, 16]} />
        <meshStandardMaterial color={shirt} roughness={0.45} />
      </mesh>
      <mesh position={[-0.32, 1.2, 0.52]}>
        <sphereGeometry args={[0.085, 24, 24]} />
        <meshStandardMaterial color={skin} roughness={0.45} />
      </mesh>
      <mesh position={[0.33, 1.22, 0.56]}>
        <sphereGeometry args={[0.085, 24, 24]} />
        <meshStandardMaterial color={skin} roughness={0.45} />
      </mesh>
      <mesh position={[-0.16, 0.86, 0.28]} rotation={[-1.25, 0, 0.05]}>
        <capsuleGeometry args={[0.1, 0.62, 8, 16]} />
        <meshStandardMaterial color={pants} roughness={0.55} />
      </mesh>
      <mesh position={[0.16, 0.86, 0.28]} rotation={[-1.25, 0, -0.05]}>
        <capsuleGeometry args={[0.1, 0.62, 8, 16]} />
        <meshStandardMaterial color={pants} roughness={0.55} />
      </mesh>
      <mesh position={[-0.18, 0.42, 0.72]} rotation={[0.05, 0, 0]}>
        <capsuleGeometry args={[0.085, 0.5, 8, 16]} />
        <meshStandardMaterial color={pants} roughness={0.55} />
      </mesh>
      <mesh position={[0.2, 0.42, 0.72]} rotation={[0.05, 0, 0]}>
        <capsuleGeometry args={[0.085, 0.5, 8, 16]} />
        <meshStandardMaterial color={pants} roughness={0.55} />
      </mesh>
      <RoundedBox args={[0.22, 0.12, 0.42]} radius={0.04} smoothness={4} position={[-0.18, 0.1, 0.82]}>
        <meshStandardMaterial color={shoe} roughness={0.3} />
      </RoundedBox>
      <RoundedBox args={[0.22, 0.12, 0.42]} radius={0.04} smoothness={4} position={[0.22, 0.1, 0.82]}>
        <meshStandardMaterial color={shoe} roughness={0.3} />
      </RoundedBox>
      {[
        [0.22, 0.11, 0.62],
        [-0.18, 0.11, 0.62],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <boxGeometry args={[0.16, 0.01, 0.02]} />
          <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.8} />
        </mesh>
      ))}
      {scenario === "reading" && <Book />}
      {scenario === "writing" && <Pencil />}
    </group>
  )
}

/* ───────────────────────── Floating info panels ───────────────────────── */

type Vec3 = [number, number, number]

function Panel({ position, size, children, radius = 0.08 }: { position: Vec3; size: [number, number]; children: React.ReactNode; radius?: number }) {
  return (
    <group position={position} rotation={[-0.16, 0.62, 0]} scale={1.3}>
      <Float speed={1.6} rotationIntensity={0.12} floatIntensity={0.22}>
        {/* Soft gold rim so the white card reads against the pale stage. */}
        <RoundedBox args={[size[0] + 0.04, size[1] + 0.04, 0.045]} radius={radius + 0.01} smoothness={4} position={[0, 0, -0.006]}>
          <meshStandardMaterial color={GOLD_SOFT} roughness={0.4} metalness={0.3} />
        </RoundedBox>
        <RoundedBox args={[size[0], size[1], 0.05]} radius={radius} smoothness={4}>
          <meshStandardMaterial color="#FFFFFF" roughness={0.35} metalness={0.02} />
        </RoundedBox>
        <group position={[0, 0, 0.03]}>{children}</group>
      </Float>
    </group>
  )
}

function Line({ x = 0, y = 0, w, color = LINE, h = 0.03 }: { x?: number; y?: number; w: number; color?: string; h?: number }) {
  return (
    <mesh position={[x, y, 0]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

function Dot({ x, y, r = 0.045, color = GOLD }: { x: number; y: number; r?: number; color?: string }) {
  return (
    <mesh position={[x, y, 0.01]}>
      <sphereGeometry args={[r, 16, 16]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.5} />
    </mesh>
  )
}

function Check({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, 0.015]}>
      <mesh position={[-0.016, -0.01, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <planeGeometry args={[0.035, 0.014]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[0.014, 0.012, 0]} rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[0.06, 0.014]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
    </group>
  )
}

function Checkbox({ x, y, done }: { x: number; y: number; done: boolean }) {
  return (
    <group position={[x, y, 0.01]}>
      <RoundedBox args={[0.085, 0.085, 0.02]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={done ? GOLD : "#FFFFFF"} roughness={0.35} metalness={done ? 0.5 : 0} />
      </RoundedBox>
      {!done && (
        <mesh position={[0, 0, 0.001]}>
          <planeGeometry args={[0.085, 0.085]} />
          <meshStandardMaterial color={LINE_DARK} />
        </mesh>
      )}
      {!done && (
        <mesh position={[0, 0, 0.002]}>
          <planeGeometry args={[0.065, 0.065]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      )}
      {done && <Check x={0} y={0} />}
    </group>
  )
}

function FloatingPanel({ scenario }: { scenario: MascotScenario }) {
  switch (scenario) {
    case "listening":
      return <SoundWaves />
    case "speaking":
      return (
        <Panel position={[0.98, 2.56, 0.2]} size={[0.62, 0.42]} radius={0.14}>
          <Dot x={-0.16} y={0} />
          <Dot x={0} y={0} />
          <Dot x={0.16} y={0} />
          <mesh position={[-0.2, -0.26, -0.01]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.05, 0.14, 3]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
          </mesh>
        </Panel>
      )
    case "results":
      return (
        <Panel position={[0.98, 2.5, 0.2]} size={[0.74, 0.56]}>
          <Line y={-0.2} w={0.54} color={LINE} h={0.012} />
          {[0.12, 0.2, 0.28, 0.4].map((h, i) => (
            <mesh key={h} position={[-0.21 + i * 0.14, -0.2 + h / 2, 0.006]}>
              <planeGeometry args={[0.1, h]} />
              <meshStandardMaterial color={i === 3 ? GOLD : GOLD_SOFT} roughness={0.35} metalness={0.4} />
            </mesh>
          ))}
          <mesh position={[0.27, 0.2, 0.03]}>
            <octahedronGeometry args={[0.07, 0]} />
            <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.8} />
          </mesh>
        </Panel>
      )
    case "planning":
      return (
        <Panel position={[0.96, 2.52, 0.2]} size={[0.64, 0.54]}>
          <Line y={0.19} w={0.2} color={LINE_DARK} h={0.035} />
          <Checkbox x={-0.21} y={0.07} done />
          <Line x={0.04} y={0.07} w={0.3} />
          <Checkbox x={-0.21} y={-0.07} done />
          <Line x={0.04} y={-0.07} w={0.24} />
          <Checkbox x={-0.21} y={-0.21} done={false} />
          <Line x={0.01} y={-0.21} w={0.18} />
        </Panel>
      )
    case "vocabulary":
      return (
        <group position={[0.98, 2.52, 0.2]} rotation={[-0.16, 0.62, 0]} scale={1.3}>
          <Float speed={1.6} rotationIntensity={0.12} floatIntensity={0.22}>
            {([
              [-0.24, 0.0, 0.0, 0.14, false],
              [0.02, 0.0, 0.03, 0.0, true],
              [0.28, 0.02, 0.06, -0.12, false],
            ] as Array<[number, number, number, number, boolean]>).map(([x, y, z, r, active], i) => (
              <group key={i} position={[x, y, z]} rotation={[0, 0, r]}>
                <RoundedBox args={[0.34, 0.34, 0.04]} radius={0.05} smoothness={3}>
                  <meshStandardMaterial color={active ? GOLD_SOFT : "#FFFFFF"} roughness={0.4} metalness={active ? 0.25 : 0} />
                </RoundedBox>
                {/* A bold "word" block and two text lines keep each card legible from afar. */}
                <mesh position={[-0.07, 0.08, 0.026]}>
                  <planeGeometry args={[0.12, 0.1]} />
                  <meshStandardMaterial color={active ? "#FFFFFF" : INK} />
                </mesh>
                <Dot x={0.09} y={0.08} r={0.03} color={active ? GOLD : GOLD_SOFT} />
                <Line x={0} y={-0.05} w={0.24} color={active ? "#FFFFFF" : LINE_DARK} h={0.024} />
                <Line x={-0.03} y={-0.11} w={0.18} h={0.022} />
              </group>
            ))}
          </Float>
        </group>
      )
    case "certificate":
      return (
        <Panel position={[0.98, 2.5, 0.2]} size={[0.68, 0.5]}>
          <Line y={0.16} w={0.3} color={GOLD} h={0.03} />
          <Line y={0.06} w={0.46} color={LINE_DARK} h={0.028} />
          <Line y={-0.03} w={0.4} h={0.022} />
          <Line y={-0.09} w={0.3} h={0.022} />
          <mesh position={[0.2, -0.15, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.02, 24]} />
            <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.8} />
          </mesh>
          <mesh position={[0.17, -0.23, 0.012]} rotation={[0, 0, 0.3]}>
            <planeGeometry args={[0.03, 0.08]} />
            <meshStandardMaterial color={GOLD_SOFT} />
          </mesh>
          <mesh position={[0.23, -0.23, 0.012]} rotation={[0, 0, -0.3]}>
            <planeGeometry args={[0.03, 0.08]} />
            <meshStandardMaterial color={GOLD_SOFT} />
          </mesh>
        </Panel>
      )
    case "profile":
      return (
        <Panel position={[0.98, 2.5, 0.2]} size={[0.62, 0.48]}>
          <mesh position={[-0.18, 0.06, 0.006]}>
            <circleGeometry args={[0.09, 32]} />
            <meshStandardMaterial color="#E8E4DA" />
          </mesh>
          <mesh position={[-0.18, 0.09, 0.012]}>
            <circleGeometry args={[0.032, 24]} />
            <meshStandardMaterial color={GOLD} />
          </mesh>
          <Line x={0.09} y={0.1} w={0.2} color={LINE_DARK} h={0.035} />
          <Line x={0.07} y={0.0} w={0.26} h={0.025} />
          <Line y={-0.15} w={0.46} color={GOLD_SOFT} h={0.03} />
        </Panel>
      )
    default:
      return null
  }
}

function DeskProps({ scenario }: { scenario: MascotScenario }) {
  switch (scenario) {
    case "reading":
      return <Mug />
    case "writing":
      return (
        <>
          <Laptop position={[-0.85, 1.4, 0.78]} rotation={[0, 0.55, 0]} />
          <Paper />
        </>
      )
    case "speaking":
      return (
        <>
          <Laptop position={[-0.8, 1.4, 0.78]} rotation={[0, 0.6, 0]} />
          <Microphone />
        </>
      )
    default:
      return <Laptop />
  }
}

/* ───────────────────────── Camera framing ───────────────────────── */

const CAMERA_DIRECTION = new Vector3(0.4, 0.3, 0.87).normalize()

/**
 * Measures the scene and places the camera so every scenario fits any
 * container shape. Only the `children` (character, chair, props, panel) are
 * measured, so the wide desk may crop at the edges like a portrait and the
 * character stays the hero. Re-runs only when the canvas is resized, so the
 * renderer and scene are never re-created.
 */
function FitCamera({
  children,
  backdrop,
  floatSpeed,
}: {
  children: React.ReactNode
  backdrop?: React.ReactNode
  floatSpeed: number
}) {
  const content = React.useRef<Group>(null)
  const controls = React.useRef<React.ComponentRef<typeof OrbitControls>>(null)
  const { camera, size } = useThree()
  const fitted = React.useRef(false)

  React.useLayoutEffect(() => {
    const group = content.current
    const ctrl = controls.current
    if (!group || !ctrl) return
    const box = new Box3().setFromObject(group)
    if (box.isEmpty()) return
    const center = box.getCenter(new Vector3())
    const cam = camera as PerspectiveCamera

    // Keep the visitor's orbit on resize; use the house angle on first fit.
    const dir = fitted.current
      ? cam.position.clone().sub(ctrl.target).normalize()
      : CAMERA_DIRECTION.clone()

    // Measure the projected footprint along the camera axes.
    cam.position.copy(center).add(dir.clone().multiplyScalar(10))
    cam.lookAt(center)
    cam.updateMatrixWorld()
    const forward = center.clone().sub(cam.position).normalize()
    const right = new Vector3().crossVectors(forward, cam.up).normalize()
    const up = new Vector3().crossVectors(right, forward).normalize()
    const point = new Vector3()
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (const x of [box.min.x, box.max.x]) {
      for (const y of [box.min.y, box.max.y]) {
        for (const z of [box.min.z, box.max.z]) {
          point.set(x, y, z).sub(center)
          minX = Math.min(minX, point.dot(right))
          maxX = Math.max(maxX, point.dot(right))
          minY = Math.min(minY, point.dot(up))
          maxY = Math.max(maxY, point.dot(up))
        }
      }
    }

    const vFov = (cam.fov * Math.PI) / 180
    const aspect = size.width / Math.max(1, size.height)
    const distHeight = (maxY - minY) / 2 / Math.tan(vFov / 2)
    const distWidth = (maxX - minX) / 2 / (Math.tan(vFov / 2) * aspect)
    const distance = Math.max(distHeight, distWidth) * 1.12

    cam.position.copy(center).add(dir.multiplyScalar(distance))
    ctrl.target.copy(center)
    ctrl.update()
    fitted.current = true
  }, [camera, size])

  return (
    <>
      <Float speed={floatSpeed} rotationIntensity={0.08} floatIntensity={0.12}>
        <group ref={content}>{children}</group>
        {backdrop}
      </Float>
      <OrbitControls
        ref={controls}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={1.0}
        maxPolarAngle={1.36}
        minAzimuthAngle={0.1}
        maxAzimuthAngle={1.1}
      />
    </>
  )
}

function Scene({ scenario }: { scenario: MascotScenario }) {
  const reduceMotion = useReducedMotion()
  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 6, 4]} intensity={1.35} />
      <directionalLight position={[-4, 3, 2]} intensity={0.55} color="#FFF6DD" />
      <pointLight position={[0, 2.5, 2]} intensity={0.35} color="#F6E7B2" />
      <FitCamera floatSpeed={reduceMotion ? 0 : 1.1} backdrop={<Desk />}>
        <Chair />
        <Human scenario={scenario} />
        <DeskProps scenario={scenario} />
        <FloatingPanel scenario={scenario} />
      </FitCamera>
      <ContactShadows position={[0, 0.02, 0.5]} opacity={0.2} scale={6} blur={2.3} far={2.5} color="#7A6A3A" />
      <React.Suspense fallback={null}>
        <Environment preset="studio" />
      </React.Suspense>
    </>
  )
}

export function MascotScene({ scenario }: { scenario: MascotScenario }) {
  return (
    <Canvas
      camera={{ fov: 30, near: 0.1, far: 100, position: [5.5, 4.2, 7.2] }}
      dpr={[1, 1.8]}
      gl={{ alpha: true, antialias: true }}
      style={{ background: "transparent" }}
      aria-hidden
    >
      <Scene scenario={scenario} />
    </Canvas>
  )
}

"use client"

import { useMemo, useRef, type MutableRefObject } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

export type StreamWave = { mode: "open" | "close"; id: number; started: number }

const RINGS = 72
const RADIAL = 10
const DROPLETS = 14

const OPEN_MS = 2050
const CLOSE_MS = 1050
const RISE_END = 0.18
const ORBIT_END = 0.66
const RISE_CLOCK = 350 / OPEN_MS
const ORBIT_CLOCK = 1350 / OPEN_MS

const center = new THREE.Vector3()
const prev = new THREE.Vector3()
const next = new THREE.Vector3()
const tangent = new THREE.Vector3()
const normal = new THREE.Vector3()
const binormal = new THREE.Vector3()
const up = new THREE.Vector3()
const dropVel = new THREE.Vector3()
const yAxis = new THREE.Vector3(0, 1, 0)
const dropPrev: THREE.Vector3[] = Array.from({ length: DROPLETS }, () => new THREE.Vector3())
const samples: THREE.Vector3[] = Array.from({ length: RINGS }, () => new THREE.Vector3())

function timelineHead(p: number) {
  const clamped = THREE.MathUtils.clamp(p, 0, 1)
  if (clamped <= RISE_CLOCK) {
    const u = clamped / RISE_CLOCK
    const eased = u * u * (2.15 - 1.15 * u)
    return RISE_END * eased
  }
  if (clamped <= ORBIT_CLOCK) {
    const u = (clamped - RISE_CLOCK) / (ORBIT_CLOCK - RISE_CLOCK)
    return RISE_END + (ORBIT_END - RISE_END) * u
  }
  const u = (clamped - ORBIT_CLOCK) / (1 - ORBIT_CLOCK)
  const eased = u * u * (3 - 2 * u)
  return ORBIT_END + (1 - ORBIT_END) * eased
}

function samplePath(s: number, time: number, target: THREE.Vector3) {
  const clamped = THREE.MathUtils.clamp(s, 0, 1)
  const swell = 0.075 * Math.sin(clamped * 34 - time * 1.55) + 0.04 * Math.sin(clamped * 18 - time * 1.05)
  if (clamped <= RISE_END) {
    const u = clamped / RISE_END
    const e = u * u * (3 - 2 * u)
    target.set(-0.2 + e * 0.2, -0.55 + e * 1.2 + swell, -1.95 + e * 0.22)
    return
  }
  if (clamped <= ORBIT_END) {
    const u = (clamped - RISE_END) / (ORBIT_END - RISE_END)
    const warped = THREE.MathUtils.clamp(u - 0.045 * Math.sin(u * Math.PI * 4), 0, 1)
    const ang = warped * Math.PI * 2
    const radius = 1.78 + Math.sin(u * Math.PI * 3 + time * 1.1) * 0.08
    const y = 0.58 + Math.sin(ang * 2) * 0.32 + swell
    target.set(Math.sin(ang) * radius, y, -Math.cos(ang) * radius)
    return
  }
  const u = (clamped - ORBIT_END) / (1 - ORBIT_END)
  target.set((u - 0.35) * 3.4, 0.72 + Math.sin(u * Math.PI) * 0.7 + swell * 0.65, 1.15 + u * 0.85)
}

function buildRibbon() {
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(RINGS * RADIAL * 3)
  const normals = new Float32Array(RINGS * RADIAL * 3)
  const indices: number[] = []
  for (let i = 0; i < RINGS - 1; i++) {
    for (let k = 0; k < RADIAL; k++) {
      const k2 = (k + 1) % RADIAL
      const a = i * RADIAL + k
      const b = i * RADIAL + k2
      const c = (i + 1) * RADIAL + k
      const d = (i + 1) * RADIAL + k2
      indices.push(a, c, b, b, c, d)
    }
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3))
  geometry.setIndex(indices)
  geometry.setDrawRange(0, 0)
  return geometry
}

export default function LiquidStream({
  wave,
  stage,
  onMid,
  onDone,
}: {
  wave: StreamWave | null
  stage: MutableRefObject<HTMLDivElement | null>
  onMid: () => void
  onDone: () => void
}) {
  const geometry = useMemo(buildRibbon, [])
  const drops = useRef<(THREE.Mesh | null)[]>([])
  const token = useRef(0)
  const flags = useRef({ mid: false, done: false })
  const midRef = useRef(onMid)
  const doneRef = useRef(onDone)
  midRef.current = onMid
  doneRef.current = onDone

  useFrame(({ clock }) => {
    const position = geometry.getAttribute("position") as THREE.BufferAttribute
    if (!wave) {
      geometry.setDrawRange(0, 0)
      drops.current.forEach((drop) => {
        if (drop) drop.visible = false
      })
      if (stage.current) stage.current.dataset.wave = "idle"
      return
    }
    if (token.current !== wave.id) {
      token.current = wave.id
      flags.current.mid = false
      flags.current.done = false
      dropPrev.forEach((point) => point.set(0, 0, 0))
    }
    const duration = wave.mode === "close" ? CLOSE_MS : OPEN_MS
    const raw = Math.min(1, (performance.now() - wave.started) / duration)
    const head = timelineHead(wave.mode === "close" ? 1 - raw : raw)
    const span = 0.26 + Math.max(0, head - ORBIT_END) * 0.2
    const tail = Math.max(0, head - span)
    const time = clock.elapsedTime
    const phase =
      wave.mode === "close"
        ? "recede"
        : raw < RISE_CLOCK
          ? "rise"
          : raw < ORBIT_CLOCK
            ? "orbit"
            : raw < 0.9
              ? "slosh"
              : "drain"
    if (stage.current) stage.current.dataset.wave = phase

    if (head - tail < 0.025) {
      geometry.setDrawRange(0, 0)
    } else {
      for (let i = 0; i < RINGS; i++) {
        const u = i / (RINGS - 1)
        const s = tail + (head - tail) * u
        samplePath(s, time, samples[i])
      }
      const array = position.array as Float32Array
      for (let i = 0; i < RINGS; i++) {
        const u = i / (RINGS - 1)
        const s = tail + (head - tail) * u
        prev.copy(samples[Math.max(0, i - 1)])
        next.copy(samples[Math.min(RINGS - 1, i + 1)])
        tangent.subVectors(next, prev)
        if (tangent.lengthSq() < 1e-6) tangent.set(0, 1, 0)
        else tangent.normalize()
        if (s > 0.7) {
          normal.set(0, 0, 1)
          binormal.set(0, 1, 0)
        } else {
          up.set(Math.abs(tangent.y) > 0.92 ? 1 : 0, Math.abs(tangent.y) > 0.92 ? 0 : 1, 0)
          normal.crossVectors(up, tangent).normalize()
          binormal.crossVectors(tangent, normal).normalize()
        }
        const surge = Math.max(0, (s - ORBIT_END) / (1 - ORBIT_END))
        const crest = 0.28 + u * 0.72
        const traveling = 0.2 * Math.sin(i * 0.5 - time * 1.6) + 0.1 * Math.sin(i * 1.05 - time * 2.35)
        const wide = (0.16 + surge * surge * 1.7) * crest
        const thick = (0.11 + surge * 0.22) * (0.55 + u * 0.45)
        const roll = 0.055 * Math.sin(i * 0.46 - time * 1.45)
        for (let k = 0; k < RADIAL; k++) {
          const a = (k / RADIAL) * Math.PI * 2
          const ripple = 1 + traveling
          const rx = Math.cos(a) * wide * ripple
          const ry = Math.sin(a) * thick * ripple
          const idx = (i * RADIAL + k) * 3
          array[idx] = samples[i].x + normal.x * rx + binormal.x * (ry + roll)
          array[idx + 1] = samples[i].y + normal.y * rx + binormal.y * (ry + roll)
          array[idx + 2] = samples[i].z + normal.z * rx + binormal.z * (ry + roll)
        }
      }
      position.needsUpdate = true
      geometry.computeVertexNormals()
      geometry.setDrawRange(0, (RINGS - 1) * RADIAL * 6)
      geometry.computeBoundingSphere()
    }

    for (let i = 0; i < DROPLETS; i++) {
      const drop = drops.current[i]
      if (!drop) continue
      const lag = 0.045 + i * 0.022
      const s = head - lag
      if (s <= 0.02 || head < 0.1) {
        drop.visible = false
        dropPrev[i].set(0, 0, 0)
        continue
      }
      samplePath(s, time, center)
      const side = i % 2 === 0 ? 1 : -1
      const fall = Math.pow((i + 1) / DROPLETS, 1.55) * 0.4
      center.x += side * (0.1 + (i % 4) * 0.03) + Math.sin(time * 1.7 + i) * 0.018
      center.y += -fall + Math.cos(time * 1.35 + i * 0.8) * 0.02
      center.z += side * 0.08
      const previous = dropPrev[i]
      if (previous.lengthSq() < 1e-6) previous.copy(center)
      dropVel.subVectors(center, previous)
      previous.copy(center)
      const speed = dropVel.length()
      const stretch = 1 + Math.min(1.2, speed * 24)
      const squash = 1 / Math.sqrt(stretch)
      const size = 0.045 + (i % 4) * 0.012 + Math.max(0, s - ORBIT_END) * 0.08
      drop.position.copy(center)
      drop.scale.set(size * squash, size * stretch, size * squash)
      if (speed > 1e-4) {
        drop.quaternion.setFromUnitVectors(yAxis, dropVel.multiplyScalar(1 / speed))
      }
      drop.visible = true
    }

    if (wave.mode === "open" && raw >= 0.84 && !flags.current.mid) {
      flags.current.mid = true
      midRef.current()
    }
    if (raw >= 1 && !flags.current.done) {
      flags.current.done = true
      geometry.setDrawRange(0, 0)
      if (stage.current) stage.current.dataset.wave = "idle"
      doneRef.current()
    }
  })

  return (
    <group>
      <mesh geometry={geometry} frustumCulled={false} raycast={() => null}>
        <meshPhysicalMaterial
          color="#f4f7fb"
          metalness={1}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={2.55}
          side={THREE.DoubleSide}
        />
      </mesh>
      {Array.from({ length: DROPLETS }, (_, i) => (
        <mesh key={i} ref={(node) => { drops.current[i] = node }} frustumCulled={false} visible={false} raycast={() => null}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshPhysicalMaterial color="#f7f9fc" metalness={1} roughness={0.055} clearcoat={1} clearcoatRoughness={0.04} envMapIntensity={2.5} />
        </mesh>
      ))}
    </group>
  )
}

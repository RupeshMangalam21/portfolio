"use client"

import { useRef, type MutableRefObject } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { useTheme } from "next-themes"
import type { Group } from "three"

type Wind = { x: number; z: number; held: number | null }

const HOOKS = [-1.05, -0.62, -0.2, 0.2, 0.62, 1.05]

export function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas")
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"))
  } catch {
    return false
  }
}

function Enamel({ color, emissive }: { color: string; emissive?: string }) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={0.38}
      metalness={0.12}
      emissive={emissive ?? "#000000"}
      emissiveIntensity={emissive ? 0.45 : 0}
    />
  )
}

function CharmShape({ index }: { index: number }) {
  if (index === 0) {
    return (
      <group>
        <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.34, 0.37, 0.07, 28]} />
          <Enamel color="#f4efe6" />
        </mesh>
        <mesh position={[0.02, 0.16, 0.04]}>
          <sphereGeometry args={[0.2, 24, 24]} />
          <Enamel color="#e23b32" />
        </mesh>
        <mesh position={[0.08, 0.34, 0.02]} rotation={[0.2, 0, 0.6]}>
          <coneGeometry args={[0.07, 0.14, 8]} />
          <Enamel color="#3d8f4c" />
        </mesh>
      </group>
    )
  }
  if (index === 1) {
    return (
      <group>
        <mesh>
          <boxGeometry args={[0.46, 0.58, 0.08]} />
          <Enamel color="#2563eb" />
        </mesh>
        <mesh position={[0, 0.16, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.07, 0.02, 10, 18]} />
          <Enamel color="#dbeafe" />
        </mesh>
        <mesh position={[0, -0.06, 0.06]}>
          <sphereGeometry args={[0.11, 18, 18]} />
          <Enamel color="#7dd3fc" />
        </mesh>
      </group>
    )
  }
  if (index === 2) {
    return (
      <group>
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry args={[0.2, 20, 20]} />
          <Enamel color="#e11d48" />
        </mesh>
        <mesh position={[-0.14, 0.1, 0]}>
          <sphereGeometry args={[0.15, 18, 18]} />
          <Enamel color="#e11d48" />
        </mesh>
        <mesh position={[0.14, 0.1, 0]}>
          <sphereGeometry args={[0.15, 18, 18]} />
          <Enamel color="#e11d48" />
        </mesh>
        <mesh position={[0, 0.02, 0.16]}>
          <boxGeometry args={[0.08, 0.24, 0.04]} />
          <Enamel color="#f8fafc" />
        </mesh>
        <mesh position={[0, 0.02, 0.17]}>
          <boxGeometry args={[0.24, 0.08, 0.04]} />
          <Enamel color="#f8fafc" />
        </mesh>
      </group>
    )
  }
  if (index === 3) {
    return (
      <group>
        <mesh position={[0, -0.08, 0]}>
          <boxGeometry args={[0.38, 0.32, 0.22]} />
          <Enamel color="#1f2937" />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[0.28, 0.22, 0.2]} />
          <Enamel color="#111827" />
        </mesh>
        <mesh position={[-0.07, 0.24, 0.11]}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <Enamel color="#2ee59d" emissive="#2ee59d" />
        </mesh>
        <mesh position={[0.07, 0.24, 0.11]}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <Enamel color="#2ee59d" emissive="#2ee59d" />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.16, 8]} />
          <Enamel color="#9ca3af" />
        </mesh>
      </group>
    )
  }
  if (index === 4) {
    return (
      <group>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.08, 28]} />
          <Enamel color="#115e59" />
        </mesh>
        <mesh position={[0.02, 0.02, 0.06]} rotation={[0, 0, 0.7]}>
          <boxGeometry args={[0.07, 0.34, 0.04]} />
          <Enamel color="#f8fafc" />
        </mesh>
        <mesh position={[0.14, 0.2, 0.08]}>
          <octahedronGeometry args={[0.09, 0]} />
          <Enamel color="#fbbf24" emissive="#f59e0b" />
        </mesh>
      </group>
    )
  }
  return (
    <group>
      {[0, 1, 2].map((layer) => (
        <mesh key={layer} position={[layer * 0.05, layer * 0.07, layer * 0.05]}>
          <boxGeometry args={[0.46, 0.28, 0.05]} />
          <Enamel color={["#0f172a", "#1d4ed8", "#38bdf8"][layer]} />
        </mesh>
      ))}
    </group>
  )
}

function Charm({
  index,
  metal,
  wind,
  onSelect,
}: {
  index: number
  metal: string
  wind: MutableRefObject<Wind>
  onSelect: (index: number) => void
}) {
  const swing = useRef<Group>(null)
  const body = useRef<Group>(null)
  const motion = useRef({ angle: (index - 2.5) * 0.2, vel: (index % 2 === 0 ? 1 : -1) * 1.1 })
  const hover = useRef(false)
  const moved = useRef(0)
  const drop = 0.78 + (index % 3) * 0.1

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.033)
    const m = motion.current
    const sway = Math.sin(state.clock.elapsedTime * 1.15 + index * 0.7) * 0.11
    const held = wind.current.held === index
    const target = sway + (hover.current ? Math.sin(state.clock.elapsedTime * 4 + index) * 0.14 : 0)
    m.vel += (target - m.angle) * 8 * dt
    m.vel += wind.current.x * (held ? 3 : 0.85)
    m.vel *= 0.9
    m.angle = Math.max(-0.9, Math.min(0.9, m.angle + m.vel * dt * 8))
    if (swing.current) {
      swing.current.rotation.z = m.angle
      swing.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.85 + index) * 0.045
    }
    if (body.current) {
      const next = hover.current ? 1.1 : 1
      body.current.scale.x += (next - body.current.scale.x) * 0.18
      body.current.scale.y += (next - body.current.scale.y) * 0.18
      body.current.scale.z += (next - body.current.scale.z) * 0.18
    }
  })

  const stop = (event: { stopPropagation: () => void }) => event.stopPropagation()

  return (
    <group position={[HOOKS[index], 1.2, 0.12]}>
      <group ref={swing}>
        {[0, 1, 2, 3].map((link) => (
          <mesh key={link} position={[0, -0.1 - link * 0.145, 0]} rotation={[link % 2 ? Math.PI / 2 : 0, 0.15, 0]}>
            <torusGeometry args={[0.078, 0.022, 12, 20]} />
            <meshStandardMaterial color={metal} metalness={0.55} roughness={0.32} />
          </mesh>
        ))}
        <group ref={body} position={[0, -drop, 0]}>
          <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.07, 0.02, 8, 16]} />
            <meshStandardMaterial color={metal} metalness={0.55} roughness={0.32} />
          </mesh>
          <CharmShape index={index} />
          <mesh
            onPointerOver={(event) => {
              stop(event)
              hover.current = true
              document.body.style.cursor = "pointer"
            }}
            onPointerOut={() => {
              hover.current = false
              document.body.style.cursor = ""
            }}
            onPointerDown={(event) => {
              stop(event)
              moved.current = 0
              wind.current.held = index
            }}
            onPointerMove={(event) => {
              if (wind.current.held === index) {
                moved.current += Math.abs(event.nativeEvent.movementX) + Math.abs(event.nativeEvent.movementY)
              }
            }}
            onClick={(event) => {
              stop(event)
              if (moved.current < 12) onSelect(index)
            }}
          >
            <sphereGeometry args={[0.5, 16, 16]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

function Cluster({
  metal,
  wind,
  onSelect,
}: {
  metal: string
  wind: MutableRefObject<Wind>
  onSelect: (index: number) => void
}) {
  const ring = useRef<Group>(null)
  const spin = useRef(0)

  useFrame(() => {
    if (!ring.current || wind.current.held !== null) return
    spin.current += wind.current.x * 0.2
    spin.current *= 0.9
    ring.current.rotation.y += spin.current
  }, -1)

  return (
    <group ref={ring}>
      <mesh position={[0, 1.55, 0]} rotation={[Math.PI / 2.15, 0, 0]}>
        <torusGeometry args={[0.82, 0.075, 22, 64]} />
        <meshStandardMaterial color={metal} metalness={0.55} roughness={0.3} />
      </mesh>
      {HOOKS.map((_, index) => (
        <Charm key={index} index={index} metal={metal} wind={wind} onSelect={onSelect} />
      ))}
    </group>
  )
}

export default function KeychainScene({ onSelect }: { onSelect: (index: number) => void }) {
  const { resolvedTheme } = useTheme()
  const metal = resolvedTheme === "dark" ? "#c5ced6" : "#d7dee6"
  const wind = useRef<Wind>({ x: 0, z: 0, held: null })

  return (
    <div
      className="h-72 w-full touch-none md:h-96"
      onPointerMove={(event) => {
        wind.current.x += event.movementX * 0.025
        wind.current.z += event.movementY * 0.012
      }}
      onPointerUp={() => {
        wind.current.held = null
      }}
      onPointerLeave={() => {
        wind.current.held = null
        document.body.style.cursor = ""
      }}
    >
      <Canvas
        camera={{ position: [0, 0.35, 5.7], fov: 38 }}
        dpr={[1, 1.6]}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
        onCreated={({ gl, camera }) => {
          gl.setClearColor(0x000000, 0)
          camera.lookAt(0, 0.85, 0)
        }}
      >
        <hemisphereLight args={["#f8fafc", "#94a3b8", 0.85]} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 6, 5]} intensity={1.25} />
        <directionalLight position={[-3, 1.5, -2]} intensity={0.35} />
        <Cluster metal={metal} wind={wind} onSelect={onSelect} />
        <WindDecay wind={wind} />
      </Canvas>
    </div>
  )
}

function WindDecay({ wind }: { wind: MutableRefObject<Wind> }) {
  useFrame(() => {
    wind.current.x *= 0.84
    wind.current.z *= 0.84
  }, -2)
  return null
}

"use client"

import { useEffect, useMemo, useRef, type MutableRefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useTheme } from "next-themes"
import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { projects } from "@/lib/projects"

type Api = {
  windX: number
  windZ: number
  held: number | null
  hover: number | null
  angles: number[]
  anchors: THREE.Vector3[]
}

const RING_R = 0.92
const PHIS = [-2.55, -2.12, -1.7, -1.28, -0.86, -0.46]
const DROPS = [0.26, 0.38, 0.22, 0.4, 0.28, 0.34]

const extrude = {
  bevelEnabled: true,
  bevelThickness: 0.018,
  bevelSize: 0.016,
  bevelSegments: 2,
  curveSegments: 12,
} as const

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

function heartShape() {
  const s = new THREE.Shape()
  s.moveTo(0, 0.16)
  s.bezierCurveTo(0, 0.16, -0.02, 0.28, -0.16, 0.28)
  s.bezierCurveTo(-0.34, 0.28, -0.36, 0.08, -0.2, -0.04)
  s.bezierCurveTo(-0.1, -0.12, 0, -0.2, 0, -0.28)
  s.bezierCurveTo(0, -0.2, 0.1, -0.12, 0.2, -0.04)
  s.bezierCurveTo(0.36, 0.08, 0.34, 0.28, 0.16, 0.28)
  s.bezierCurveTo(0.02, 0.28, 0, 0.16, 0, 0.16)
  return s
}

function makeTexture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 512, h = 512) {
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) return null
  draw(ctx, w, h)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

function useStudio(dark: boolean) {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = dark ? 1.22 : 1.08
    return () => {
      env.dispose()
      pmrem.dispose()
    }
  }, [dark, gl, scene])
  return null
}

function Steel({ color = "#e7edf2" }: { color?: string }) {
  return <meshStandardMaterial color={color} metalness={1} roughness={0.22} envMapIntensity={1.45} />
}

function Enamel({ color, emissive, intensity = 0 }: { color: string; emissive?: string; intensity?: number }) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.16}
      metalness={0.04}
      clearcoat={1}
      clearcoatRoughness={0.06}
      envMapIntensity={1.15}
      emissive={emissive ?? "#000000"}
      emissiveIntensity={intensity}
    />
  )
}

function FoodCharm() {
  const plate = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.02, 0.05),
      new THREE.Vector2(0.16, 0.03),
      new THREE.Vector2(0.28, -0.02),
      new THREE.Vector2(0.33, 0.01),
      new THREE.Vector2(0.3, 0.045),
      new THREE.Vector2(0.22, 0.03),
    ]
    return new THREE.LatheGeometry(pts, 40)
  }, [])
  return (
    <group>
      <mesh geometry={plate} rotation={[0.15, 0, 0]}>
        <Enamel color="#f7f1e6" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <torusGeometry args={[0.3, 0.018, 12, 40]} />
        <Steel color="#f3d2a4" />
      </mesh>
      <mesh position={[0.02, 0.16, 0.02]}>
        <sphereGeometry args={[0.16, 28, 28]} />
        <Enamel color="#d83a32" />
      </mesh>
      <mesh position={[0.05, 0.3, 0.02]} rotation={[0.2, 0, 0.5]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <Enamel color="#3c8f4a" />
      </mesh>
    </group>
  )
}

function DomainCharm() {
  const body = useMemo(() => new THREE.ExtrudeGeometry(roundedRect(0.42, 0.56, 0.1), { ...extrude, depth: 0.06 }), [])
  const tex = useMemo(
    () =>
      makeTexture((ctx, w, h) => {
        ctx.clearRect(0, 0, w, h)
        ctx.fillStyle = "#eff6ff"
        ctx.font = "700 150px Inter, sans-serif"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(".dev", w / 2, h / 2)
      }, 512, 512),
    [],
  )
  return (
    <group>
      <mesh geometry={body} position={[0, 0, -0.03]}>
        <meshPhysicalMaterial
          color="#7dd3fc"
          roughness={0.12}
          metalness={0}
          transmission={0.55}
          thickness={0.4}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={1.3}
          transparent
          opacity={0.92}
        />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[0.34, 0.2]} />
        {tex && <meshBasicMaterial map={tex} transparent toneMapped={false} />}
      </mesh>
      <mesh>
        <torusGeometry args={[0.22, 0.016, 10, 28]} />
        <Steel />
      </mesh>
    </group>
  )
}

function PravahaCharm() {
  const heart = useMemo(() => new THREE.ExtrudeGeometry(heartShape(), { ...extrude, depth: 0.07 }), [])
  return (
    <group>
      <mesh geometry={heart} position={[0, 0, -0.035]}>
        <Enamel color="#0f766e" />
      </mesh>
      <mesh position={[0, -0.02, 0.05]}>
        <boxGeometry args={[0.07, 0.22, 0.03]} />
        <Enamel color="#f8fafc" />
      </mesh>
      <mesh position={[0, 0.01, 0.055]}>
        <boxGeometry args={[0.2, 0.07, 0.03]} />
        <Enamel color="#f8fafc" />
      </mesh>
    </group>
  )
}

function SteerCharm() {
  const body = useMemo(() => new THREE.ExtrudeGeometry(roundedRect(0.42, 0.5, 0.08), { ...extrude, depth: 0.08 }), [])
  return (
    <group>
      <mesh geometry={body} position={[0, 0, -0.04]}>
        <meshStandardMaterial color="#2c3442" metalness={0.72} roughness={0.32} envMapIntensity={1.3} />
      </mesh>
      <mesh position={[0, 0.02, 0.055]}>
        <boxGeometry args={[0.3, 0.1, 0.02]} />
        <meshStandardMaterial color="#042f2e" metalness={0.4} roughness={0.25} emissive="#14b8a6" emissiveIntensity={0.85} />
      </mesh>
      <mesh position={[-0.07, 0.02, 0.075]}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshStandardMaterial color="#ccfbf1" emissive="#5eead4" emissiveIntensity={2.4} toneMapped={false} />
      </mesh>
      <mesh position={[0.07, 0.02, 0.075]}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshStandardMaterial color="#ccfbf1" emissive="#5eead4" emissiveIntensity={2.4} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.16, 0.05]}>
        <sphereGeometry args={[0.03, 12, 12]} />
        <meshStandardMaterial color="#99f6e4" emissive="#2dd4bf" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
    </group>
  )
}

function CueCharm() {
  const disc = useMemo(() => new THREE.ExtrudeGeometry(roundedRect(0.46, 0.46, 0.12), { ...extrude, depth: 0.06 }), [])
  const tex = useMemo(
    () =>
      makeTexture((ctx, w, h) => {
        ctx.clearRect(0, 0, w, h)
        ctx.fillStyle = "#f6c453"
        ctx.font = "600 220px Inter, sans-serif"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText("⌘", w / 2, h / 2 + 8)
      }),
    [],
  )
  return (
    <group>
      <mesh geometry={disc} position={[0, 0, -0.03]}>
        <Enamel color="#134e4a" />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[0.28, 0.28]} />
        {tex && <meshBasicMaterial map={tex} transparent toneMapped={false} />}
      </mesh>
      <mesh position={[0.16, 0.16, 0.06]}>
        <octahedronGeometry args={[0.05, 0]} />
        <meshStandardMaterial color="#fde68a" metalness={0.8} roughness={0.2} emissive="#f59e0b" emissiveIntensity={0.35} />
      </mesh>
    </group>
  )
}

function TabCharm() {
  const tab = useMemo(() => new THREE.ExtrudeGeometry(roundedRect(0.44, 0.28, 0.05), { ...extrude, depth: 0.035 }), [])
  const colors = ["#1e3a8a", "#2563eb", "#7dd3fc"]
  return (
    <group>
      {colors.map((color, layer) => (
        <mesh key={color} geometry={tab} position={[layer * 0.04, layer * 0.045, layer * 0.045]}>
          <meshPhysicalMaterial
            color={color}
            roughness={0.08}
            metalness={0.02}
            transmission={layer === 2 ? 0.45 : 0.15}
            thickness={0.3}
            clearcoat={1}
            clearcoatRoughness={0.08}
            transparent
            opacity={0.94}
            envMapIntensity={1.2}
          />
        </mesh>
      ))}
    </group>
  )
}

const SHAPES = [FoodCharm, DomainCharm, PravahaCharm, SteerCharm, CueCharm, TabCharm]

function Charm({
  index,
  api,
  onSelect,
}: {
  index: number
  api: MutableRefObject<Api>
  onSelect: (index: number) => void
}) {
  const swing = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const motion = useRef({ angle: (index - 2.5) * 0.12, vel: (index % 2 ? -1 : 1) * 0.45 })
  const hover = useRef(false)
  const moved = useRef(0)
  const phi = PHIS[index]
  const hookX = Math.cos(phi) * RING_R
  const hookY = Math.sin(phi) * RING_R
  const drop = DROPS[index]
  const Shape = SHAPES[index]
  const links = index % 2 === 0 ? 2 : 3
  const anchor = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.033)
    const m = motion.current
    const t = state.clock.elapsedTime
    const sway = Math.sin(t * 1.05 + index * 0.8) * 0.055
    const held = api.current.held === index
    m.vel += (sway - m.angle) * 7.5 * dt
    m.vel += api.current.windX * (held ? 2.6 : 0.55)
    m.vel *= 0.9
    const mine = hookX + Math.sin(m.angle) * drop
    for (let other = 0; other < PHIS.length; other += 1) {
      if (other === index) continue
      const theirs = Math.cos(PHIS[other]) * RING_R + Math.sin(api.current.angles[other] || 0) * DROPS[other]
      const gap = mine - theirs
      if (Math.abs(gap) < 0.28) m.vel += Math.sign(gap || 1) * 0.8 * dt
    }
    m.angle = THREE.MathUtils.clamp(m.angle + m.vel * dt * 7, -0.7, 0.7)
    api.current.angles[index] = m.angle
    if (swing.current) swing.current.rotation.z = m.angle
    if (body.current) {
      body.current.getWorldPosition(anchor)
      api.current.anchors[index] = anchor
      const lift = hover.current ? 0.06 : 0
      body.current.position.y = THREE.MathUtils.damp(body.current.position.y, -drop + lift, 10, dt)
      body.current.rotation.x = THREE.MathUtils.damp(body.current.rotation.x, hover.current ? -0.28 : 0.04, 8, dt)
      const scale = hover.current ? 1.08 : 1
      body.current.scale.x += (scale - body.current.scale.x) * 0.18
      body.current.scale.y += (scale - body.current.scale.y) * 0.18
      body.current.scale.z += (scale - body.current.scale.z) * 0.18
    }
  })

  return (
    <group position={[hookX, hookY, index % 2 === 0 ? 0.02 : -0.02]}>
      <group ref={swing}>
        {Array.from({ length: links }, (_, link) => (
          <mesh key={link} position={[0, -link * 0.07, 0]} rotation={[Math.PI / 2, 0, phi]}>
            <torusGeometry args={[0.055, 0.012, 12, 20]} />
            <Steel />
          </mesh>
        ))}
        <group ref={body} position={[0, -drop, 0]}>
          <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.045, 0.012, 8, 16]} />
            <Steel />
          </mesh>
          <group scale={0.68}>
            <Shape />
          </group>
          <mesh
            onPointerOver={(event) => {
              event.stopPropagation()
              hover.current = true
              api.current.hover = index
              document.body.style.cursor = "pointer"
            }}
            onPointerOut={() => {
              hover.current = false
              if (api.current.hover === index) api.current.hover = null
              document.body.style.cursor = ""
            }}
            onPointerDown={(event) => {
              event.stopPropagation()
              moved.current = 0
              api.current.held = index
            }}
            onPointerMove={(event) => {
              if (api.current.held === index) {
                moved.current += Math.abs(event.nativeEvent.movementX) + Math.abs(event.nativeEvent.movementY)
              }
            }}
            onClick={(event) => {
              event.stopPropagation()
              if (moved.current < 12) onSelect(index)
            }}
          >
            <sphereGeometry args={[0.42, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

function Cluster({ api, onSelect }: { api: MutableRefObject<Api>; onSelect: (index: number) => void }) {
  const ring = useRef<THREE.Group>(null)
  const spin = useRef(0)
  useFrame(() => {
    if (!ring.current || api.current.held !== null) return
    spin.current = spin.current * 0.9 + api.current.windX * 0.12
    ring.current.rotation.y += spin.current
  })
  return (
    <group ref={ring} position={[0, 0.15, 0]} rotation={[0.95, 0.18, 0.04]}>
      <mesh>
        <torusGeometry args={[RING_R, 0.03, 28, 140]} />
        <Steel />
      </mesh>
      <mesh rotation={[0, 0, 0.16]}>
        <torusGeometry args={[RING_R, 0.02, 20, 140]} />
        <Steel color="#f4f6f8" />
      </mesh>
      <mesh position={[RING_R - 0.02, 0.08, 0.02]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <Steel />
      </mesh>
      {PHIS.map((_, index) => (
        <Charm key={index} index={index} api={api} onSelect={onSelect} />
      ))}
    </group>
  )
}

function Shadow() {
  const tex = useMemo(
    () =>
      makeTexture((ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2)
        g.addColorStop(0, "rgba(0,0,0,0.45)")
        g.addColorStop(1, "rgba(0,0,0,0)")
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }, 256, 256),
    [],
  )
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.72, 0]}>
      <planeGeometry args={[2.4, 1.3]} />
      {tex && <meshBasicMaterial map={tex} transparent depthWrite={false} />}
    </mesh>
  )
}

function Label({ api, label }: { api: MutableRefObject<Api>; label: MutableRefObject<HTMLDivElement | null> }) {
  const { camera, size } = useThree()
  const dummy = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const el = label.current
    if (!el) return
    const index = api.current.hover
    if (index === null) {
      el.style.opacity = "0"
      return
    }
    const spot = api.current.anchors[index]
    if (!spot) return
    dummy.copy(spot)
    dummy.project(camera)
    const x = (dummy.x * 0.5 + 0.5) * size.width
    const y = (-dummy.y * 0.5 + 0.5) * size.height
    el.style.opacity = "1"
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -130%)`
    el.textContent = `${projects[index].title} · Click to preview`
  })
  return null
}

export default function KeychainScene({ onSelect }: { onSelect: (index: number) => void }) {
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  const api = useRef<Api>({
    windX: 0,
    windZ: 0,
    held: null,
    hover: null,
    angles: [0, 0, 0, 0, 0, 0],
    anchors: PHIS.map(() => new THREE.Vector3()),
  })
  const label = useRef<HTMLDivElement>(null)

  return (
    <div
      className="relative h-72 w-full touch-none sm:h-80 md:h-[26rem]"
      onPointerMove={(event) => {
        api.current.windX += event.movementX * 0.02
        api.current.windZ += event.movementY * 0.01
      }}
      onPointerUp={() => {
        api.current.held = null
      }}
      onPointerLeave={() => {
        api.current.held = null
        api.current.hover = null
        document.body.style.cursor = ""
      }}
    >
      <Canvas
        camera={{ position: [0, 0.42, 4.7], fov: 32 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
        onCreated={({ gl, camera }) => {
          gl.setClearColor(0x000000, 0)
          camera.lookAt(0, 0.05, 0)
        }}
      >
        <Studio dark={dark} />
        <hemisphereLight args={[dark ? "#dbeafe" : "#fff7ed", dark ? "#1e293b" : "#cbd5e1", 0.55]} />
        <directionalLight position={[3.2, 4.5, 3.4]} intensity={dark ? 2.1 : 2.4} color="#fff4e5" />
        <directionalLight position={[-3.2, 1.2, 2]} intensity={0.7} color="#c7d2fe" />
        <directionalLight position={[0, 1.5, -3]} intensity={0.85} color="#ffffff" />
        <Cluster api={api} onSelect={onSelect} />
        <Shadow />
        <Wind api={api} />
        <Label api={api} label={label} />
      </Canvas>
      <div
        ref={label}
        className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-full border border-gray-200 bg-white/95 px-3 py-1.5 text-xs font-medium text-gray-900 opacity-0 shadow-md dark:border-gray-600 dark:bg-gray-900/95 dark:text-gray-50"
      />
    </div>
  )
}

function Studio({ dark }: { dark: boolean }) {
  useStudio(dark)
  return null
}

function Wind({ api }: { api: MutableRefObject<Api> }) {
  useFrame(() => {
    api.current.windX *= 0.86
    api.current.windZ *= 0.86
  }, -2)
  return null
}

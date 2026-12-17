"use client"

import { useEffect, useMemo, useRef, type MutableRefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useTheme } from "next-themes"
import * as THREE from "three"
import { projects } from "@/lib/projects"

type Api = {
  nx: number
  ny: number
  hover: number | null
  pressedAt: number[]
  anchors: THREE.Vector3[]
}

const SLOTS = [
  [-0.62, -0.34],
  [0, -0.34],
  [0.62, -0.34],
  [-0.62, 0.34],
  [0, 0.34],
  [0.62, 0.34],
]

function roundedRect(w: number, h: number, r: number) {
  const shape = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  shape.moveTo(x + r, y)
  shape.lineTo(x + w - r, y)
  shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  shape.lineTo(x + w, y + h - r)
  shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  shape.lineTo(x + r, y + h)
  shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  shape.lineTo(x, y + r)
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return shape
}

function heartShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0.12)
  shape.bezierCurveTo(-0.02, 0.22, -0.16, 0.24, -0.2, 0.12)
  shape.bezierCurveTo(-0.28, -0.02, -0.08, -0.12, 0, -0.22)
  shape.bezierCurveTo(0.08, -0.12, 0.28, -0.02, 0.2, 0.12)
  shape.bezierCurveTo(0.16, 0.24, 0.02, 0.22, 0, 0.12)
  return shape
}

function useStudio(dark: boolean) {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const studio = new THREE.Scene()
    studio.background = new THREE.Color(dark ? "#8b939c" : "#9aa3ad")
    const strip = (w: number, h: number, x: number, y: number, z: number, rot: [number, number, number], color: string) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color }))
      mesh.position.set(x, y, z)
      mesh.rotation.set(rot[0], rot[1], rot[2])
      studio.add(mesh)
    }
    strip(10, 6, 0, 4.5, 0, [Math.PI / 2, 0, 0], "#ffffff")
    strip(8, 0.7, 0, 2.2, 2.4, [-0.9, 0, 0.2], "#ffffff")
    strip(0.45, 6, -3.4, 1.2, 0, [0, 0.8, 0], "#ffffff")
    strip(0.35, 5, 3.1, 1.4, -0.2, [0, -0.7, 0], "#f7f7f7")
    strip(8, 5, 0, -1.5, -1, [1.2, 0, 0], "#101216")
    const env = pmrem.fromScene(studio, 0.02).texture
    scene.environment = env
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = dark ? 1.28 : 1.12
    return () => {
      env.dispose()
      pmrem.dispose()
    }
  }, [dark, gl, scene])
  return null
}

function Liquid({
  color,
  shimmer = 0,
}: {
  color: string
  shimmer?: number
}) {
  const material = useRef<THREE.MeshPhysicalMaterial>(null)
  useFrame(({ clock }) => {
    if (!material.current) return
    const wave = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 0.85 + shimmer)
    material.current.envMapIntensity = 1.65 + wave * 0.4
    material.current.roughness = 0.07 + wave * 0.04
  })
  return (
    <meshPhysicalMaterial
      ref={material}
      color={color}
      metalness={1}
      roughness={0.09}
      clearcoat={1}
      clearcoatRoughness={0.04}
      envMapIntensity={1.9}
      iridescence={0.22}
      iridescenceIOR={1.35}
    />
  )
}

const heartGeometry = new THREE.ExtrudeGeometry(heartShape(), {
  depth: 0.04,
  bevelEnabled: true,
  bevelThickness: 0.01,
  bevelSize: 0.01,
  bevelSegments: 2,
})

function Emblem({ index }: { index: number }) {
  if (index === 0) {
    return (
      <group position={[0, 0.38, 0]}>
        <mesh>
          <sphereGeometry args={[0.11, 24, 24]} />
          <Liquid color="#e23b32" shimmer={0.2} />
        </mesh>
        <mesh position={[0.04, 0.1, 0]} rotation={[0.3, 0, 0.4]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <Liquid color="#3d8f4a" shimmer={1} />
        </mesh>
      </group>
    )
  }
  if (index === 1) {
    return (
      <group position={[0, 0.38, 0]}>
        <mesh>
          <sphereGeometry args={[0.08, 20, 20]} />
          <Liquid color="#dbe7f5" shimmer={0.4} />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0.4, 0]}>
          <torusGeometry args={[0.12, 0.012, 10, 28]} />
          <Liquid color="#f8fafc" shimmer={1.2} />
        </mesh>
      </group>
    )
  }
  if (index === 2) {
    return (
      <group position={[0, 0.38, 0]}>
        <mesh geometry={heartGeometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.08]}>
          <Liquid color="#14b8a6" shimmer={0.6} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[0.04, 0.05, 0.14]} />
          <Liquid color="#f8fafc" shimmer={2} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[0.12, 0.05, 0.04]} />
          <Liquid color="#f8fafc" shimmer={2.2} />
        </mesh>
      </group>
    )
  }
  if (index === 3) {
    return (
      <group position={[0, 0.38, 0]}>
        <mesh>
          <boxGeometry args={[0.2, 0.05, 0.08]} />
          <meshStandardMaterial color="#042f2e" metalness={0.6} roughness={0.25} emissive="#14b8a6" emissiveIntensity={0.7} />
        </mesh>
        <mesh position={[-0.05, 0.04, 0.02]}>
          <sphereGeometry args={[0.028, 14, 14]} />
          <meshStandardMaterial color="#ccfbf1" emissive="#5eead4" emissiveIntensity={2.6} toneMapped={false} />
        </mesh>
        <mesh position={[0.05, 0.04, 0.02]}>
          <sphereGeometry args={[0.028, 14, 14]} />
          <meshStandardMaterial color="#ccfbf1" emissive="#5eead4" emissiveIntensity={2.6} toneMapped={false} />
        </mesh>
      </group>
    )
  }
  if (index === 4) {
    return (
      <group position={[0, 0.38, 0]}>
        <mesh>
          <torusGeometry args={[0.07, 0.018, 10, 24]} />
          <Liquid color="#f6c453" shimmer={0.8} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.07, 0.018, 10, 24]} />
          <Liquid color="#f6c453" shimmer={1.1} />
        </mesh>
      </group>
    )
  }
  return (
    <group position={[0, 0.15, 0]}>
      {[0, 1, 2].map((layer) => (
        <mesh key={layer} position={[layer * 0.035, layer * 0.02, layer * 0.03]}>
          <boxGeometry args={[0.2, 0.035, 0.1]} />
          <Liquid color={["#1e3a8a", "#2563eb", "#93c5fd"][layer]} shimmer={layer} />
        </mesh>
      ))}
    </group>
  )
}

const CAP_COLORS = ["#e8eef4", "#f4f7fb", "#e7edf3", "#8d98a6", "#1c2428", "#d5dde6"]

function Keycap({
  index,
  api,
  onSelect,
}: {
  index: number
  api: MutableRefObject<Api>
  onSelect: (index: number) => void
}) {
  const group = useRef<THREE.Group>(null)
  const hover = useRef(false)
  const [x, z] = SLOTS[index]
  const shell = useMemo(
    () =>
      new THREE.ExtrudeGeometry(roundedRect(0.5, 0.5, 0.08), {
        depth: 0.2,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.028,
        bevelSegments: 3,
        curveSegments: 8,
      }),
    [],
  )

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.033)
    const node = group.current
    if (!node) return
    const elapsed = (performance.now() - (api.current.pressedAt[index] || 0)) / 1000
    let target = hover.current ? 0.045 : 0
    if (elapsed >= 0 && elapsed < 0.09) target = -0.1
    else if (elapsed < 0.22) target = 0.03
    node.position.y = THREE.MathUtils.damp(node.position.y, target, 16, dt)
    node.rotation.x = THREE.MathUtils.damp(node.rotation.x, hover.current ? -0.12 : 0, 8, dt)
    node.getWorldPosition(api.current.anchors[index])
  })

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.08, 16]} />
        <meshStandardMaterial color="#1f242b" metalness={0.7} roughness={0.35} />
      </mesh>
      <group ref={group}>
        <mesh
          geometry={shell}
          position={[0, 0.08, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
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
          onClick={(event) => {
            event.stopPropagation()
            api.current.pressedAt[index] = performance.now()
            window.setTimeout(() => onSelect(index), 180)
          }}
        >
          <Liquid color={CAP_COLORS[index]} shimmer={index * 0.4} />
        </mesh>
        <Emblem index={index} />
      </group>
    </group>
  )
}

function Macropad({ api, onSelect, dark }: { api: MutableRefObject<Api>; onSelect: (index: number) => void; dark: boolean }) {
  const board = useRef<THREE.Group>(null)
  const chassis = useMemo(
    () =>
      new THREE.ExtrudeGeometry(roundedRect(2.45, 1.75, 0.18), {
        depth: 0.28,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 4,
        curveSegments: 10,
      }),
    [],
  )
  const plate = useMemo(() => new THREE.ExtrudeGeometry(roundedRect(2.05, 1.35, 0.08), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 }), [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.033)
    if (!board.current) return
    const tiltX = 0.58 + api.current.ny * 0.1
    const tiltY = -0.62 + api.current.nx * 0.14
    board.current.rotation.x = THREE.MathUtils.damp(board.current.rotation.x, tiltX, 4, dt)
    board.current.rotation.y = THREE.MathUtils.damp(board.current.rotation.y, tiltY, 4, dt)
  })

  return (
    <group ref={board} rotation={[0.58, -0.62, 0.02]}>
      <mesh geometry={chassis} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, 0]}>
        <meshPhysicalMaterial
          color={dark ? "#e6edf3" : "#5c6772"}
          metalness={1}
          roughness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={2.1}
        />
      </mesh>
      <mesh geometry={plate} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <meshStandardMaterial color={dark ? "#1a1e24" : "#14181d"} metalness={0.85} roughness={0.28} />
      </mesh>
      {[
        [-1.05, -0.72],
        [1.05, -0.72],
        [-1.05, 0.72],
        [1.05, 0.72],
      ].map(([sx, sz]) => (
        <mesh key={`${sx}-${sz}`} position={[sx, 0.12, sz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.02, 12]} />
          <meshStandardMaterial color="#c5ccd4" metalness={1} roughness={0.25} />
        </mesh>
      ))}
      <group position={[1.02, 0.18, -0.72]}>
        <mesh>
          <cylinderGeometry args={[0.11, 0.12, 0.08, 24]} />
          <meshPhysicalMaterial color="#e8eef3" metalness={1} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} envMapIntensity={1.8} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <torusGeometry args={[0.09, 0.012, 8, 24]} />
          <meshStandardMaterial color="#9aa3ad" metalness={1} roughness={0.35} />
        </mesh>
      </group>
      {SLOTS.map((_, index) => (
        <Keycap key={index} index={index} api={api} onSelect={onSelect} />
      ))}
    </group>
  )
}

function Label({ api, label }: { api: MutableRefObject<Api>; label: MutableRefObject<HTMLDivElement | null> }) {
  const { camera, size } = useThree()
  const dummy = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const el = label.current
    if (!el) return
    const index = api.current.hover
    const spot = index === null ? null : api.current.anchors[index]
    if (index === null || !spot) {
      el.style.opacity = "0"
      return
    }
    dummy.copy(spot)
    dummy.y += 0.35
    dummy.project(camera)
    el.style.opacity = "1"
    el.style.transform = `translate(${(dummy.x * 0.5 + 0.5) * size.width}px, ${(-dummy.y * 0.5 + 0.5) * size.height}px) translate(-50%, -140%)`
    el.textContent = `${projects[index].title} · Press to preview`
  })
  return null
}

export default function KeyboardScene({ onSelect }: { onSelect: (index: number) => void }) {
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  const api = useRef<Api>({
    nx: 0,
    ny: 0,
    hover: null,
    pressedAt: SLOTS.map(() => 0),
    anchors: SLOTS.map(() => new THREE.Vector3()),
  })
  const label = useRef<HTMLDivElement>(null)

  return (
    <div
      className="relative h-80 w-full touch-none sm:h-96 md:h-[32rem]"
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        api.current.nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
        api.current.ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
      }}
      onPointerLeave={() => {
        api.current.nx = 0
        api.current.ny = 0
        api.current.hover = null
        document.body.style.cursor = ""
      }}
    >
      <Canvas
        camera={{ position: [2.35, 2.25, 2.9], fov: 32 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
        onCreated={({ gl, camera }) => {
          gl.setClearColor(0x000000, 0)
          camera.lookAt(0, 0.05, 0)
        }}
      >
        <Studio dark={dark} />
        <hemisphereLight args={[dark ? "#f8fafc" : "#fff7ed", dark ? "#1c2430" : "#94a3b8", 0.35]} />
        <directionalLight position={[3.5, 5, 2.5]} intensity={dark ? 2.4 : 2.1} color="#fff6ea" />
        <directionalLight position={[-3, 2, 1]} intensity={0.55} color="#dbe4ff" />
        <Macropad api={api} onSelect={onSelect} dark={dark} />
        <ContactShadow />
        <Label api={api} label={label} />
      </Canvas>
      <div
        ref={label}
        className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-full border border-neutral-200 bg-white/95 px-3 py-1.5 text-xs font-medium text-neutral-950 opacity-0 shadow-md dark:border-neutral-600 dark:bg-neutral-950/95 dark:text-neutral-50"
      />
    </div>
  )
}

function Studio({ dark }: { dark: boolean }) {
  useStudio(dark)
  return null
}

function ContactShadow() {
  const tex = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 256
    canvas.height = 256
    const ctx = canvas.getContext("2d")
    if (!ctx) return null
    const gradient = ctx.createRadialGradient(128, 128, 16, 128, 128, 128)
    gradient.addColorStop(0, "rgba(0,0,0,0.5)")
    gradient.addColorStop(1, "rgba(0,0,0,0)")
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 256)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.42, 0]}>
      <planeGeometry args={[3.4, 2.4]} />
      {tex && <meshBasicMaterial map={tex} transparent depthWrite={false} />}
    </mesh>
  )
}

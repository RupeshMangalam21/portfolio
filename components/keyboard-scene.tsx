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
  [-0.7, -0.28],
  [0, -0.28],
  [0.7, -0.28],
  [-0.7, 0.28],
  [0, 0.28],
  [0.7, 0.28],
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
  shape.moveTo(0, 0.07)
  shape.bezierCurveTo(-0.01, 0.13, -0.09, 0.14, -0.11, 0.07)
  shape.bezierCurveTo(-0.15, -0.01, -0.045, -0.07, 0, -0.13)
  shape.bezierCurveTo(0.045, -0.07, 0.15, -0.01, 0.11, 0.07)
  shape.bezierCurveTo(0.09, 0.14, 0.01, 0.13, 0, 0.07)
  return shape
}

function useStudio(dark: boolean) {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const studio = new THREE.Scene()
    studio.background = new THREE.Color("#07090d")
    const strip = (w: number, h: number, x: number, y: number, z: number, rot: [number, number, number], color: string) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
      )
      mesh.position.set(x, y, z)
      mesh.rotation.set(rot[0], rot[1], rot[2])
      studio.add(mesh)
    }
    strip(10, 6, 0, 5.4, 0, [Math.PI / 2, 0, 0], "#ffffff")
    strip(8, 4.5, -1.2, 4.2, 1.6, [1.05, 0.2, 0], "#f4f7fb")
    strip(7, 3.2, 1.4, 3.6, -1.2, [1.15, -0.15, 0], "#e7eef8")
    strip(8, 0.22, 0, 4.8, 0.2, [1.2, 0, 0], "#05070c")
    strip(7.2, 0.16, 0.3, 3.9, -0.85, [1.1, 0.1, 0], "#0a0d12")
    strip(6.4, 0.28, -0.4, 3.3, 1.35, [1.0, -0.05, 0], "#030508")
    strip(3.2, 5.5, -4.2, 1.4, 0, [0, Math.PI / 2, 0], "#ffffff")
    strip(0.35, 5, -3.3, 1.8, 1.2, [0, 1.05, 0], "#05070c")
    strip(2.8, 5, 4.1, 1.5, 0.3, [0, -Math.PI / 2, 0], "#f7fbff")
    strip(0.28, 4.2, 3.2, 2, -0.6, [0, -1.1, 0], "#07090d")
    strip(6, 2.4, 0, 0.2, -3.6, [2.2, 0, 0], "#05060a")
    const env = pmrem.fromScene(studio, 0).texture
    scene.environment = env
    scene.environmentIntensity = dark ? 1.45 : 1.3
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = dark ? 1.22 : 1.05
    return () => {
      env.dispose()
      pmrem.dispose()
      studio.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose()
          const material = obj.material
          if (!Array.isArray(material)) material.dispose()
        }
      })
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
    const wave = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 0.7 + shimmer)
    material.current.envMapIntensity = 2.35 + wave * 0.25
    material.current.roughness = 0.045 + (1 - wave) * 0.04
  })
  return (
    <meshPhysicalMaterial
      ref={material}
      color={color}
      metalness={1}
      roughness={0.05}
      clearcoat={1}
      clearcoatRoughness={0.035}
      envMapIntensity={2.55}
      reflectivity={1}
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
      <group position={[0, 0.4, 0]}>
        <mesh>
          <sphereGeometry args={[0.085, 28, 28]} />
          <Liquid color="#e23b32" shimmer={0.2} />
        </mesh>
        <mesh position={[0.03, 0.07, -0.01]} scale={[1, 0.45, 0.7]}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <Liquid color="#3d8f4a" shimmer={1} />
        </mesh>
      </group>
    )
  }
  if (index === 1) {
    return (
      <group position={[0, 0.4, 0]}>
        <mesh>
          <sphereGeometry args={[0.07, 24, 24]} />
          <Liquid color="#e8eef6" shimmer={0.4} />
        </mesh>
        <mesh rotation={[Math.PI / 2.2, 0.45, 0.15]}>
          <torusGeometry args={[0.105, 0.014, 14, 36]} />
          <Liquid color="#f8fafc" shimmer={1.2} />
        </mesh>
        <mesh rotation={[0.4, 0.2, 0.8]}>
          <torusGeometry args={[0.078, 0.008, 10, 28]} />
          <Liquid color="#dbe7f5" shimmer={1.8} />
        </mesh>
      </group>
    )
  }
  if (index === 2) {
    return (
      <group position={[0, 0.4, 0]}>
        <mesh geometry={heartGeometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <Liquid color="#14b8a6" shimmer={0.6} />
        </mesh>
        <mesh position={[0, 0.055, 0.01]}>
          <boxGeometry args={[0.03, 0.028, 0.12]} />
          <Liquid color="#f8fafc" shimmer={2} />
        </mesh>
        <mesh position={[0, 0.055, 0.012]}>
          <boxGeometry args={[0.1, 0.028, 0.03]} />
          <Liquid color="#f8fafc" shimmer={2.2} />
        </mesh>
      </group>
    )
  }
  if (index === 3) {
    return (
      <group position={[0, 0.4, 0]}>
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[0.16, 0.035, 0.07]} />
          <meshPhysicalMaterial color="#1a2428" metalness={0.96} roughness={0.12} clearcoat={1} clearcoatRoughness={0.04} envMapIntensity={2.3} emissive="#0f766e" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[-0.04, 0.04, 0.02]}>
          <sphereGeometry args={[0.022, 16, 16]} />
          <meshStandardMaterial color="#ccfbf1" emissive="#5eead4" emissiveIntensity={3} toneMapped={false} />
        </mesh>
        <mesh position={[0.04, 0.04, 0.02]}>
          <sphereGeometry args={[0.022, 16, 16]} />
          <meshStandardMaterial color="#ccfbf1" emissive="#5eead4" emissiveIntensity={3} toneMapped={false} />
        </mesh>
      </group>
    )
  }
  if (index === 4) {
    return (
      <group position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {[
          [-0.04, -0.04],
          [0.04, -0.04],
          [-0.04, 0.04],
          [0.04, 0.04],
        ].map(([x, y]) => (
          <mesh key={`${x}-${y}`} position={[x, y, 0]}>
            <torusGeometry args={[0.032, 0.011, 12, 24]} />
            <Liquid color="#f6c453" shimmer={0.8 + x} />
          </mesh>
        ))}
        <mesh>
          <boxGeometry args={[0.05, 0.018, 0.02]} />
          <Liquid color="#f6c453" shimmer={1.1} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.018, 0.05, 0.02]} />
          <Liquid color="#f6c453" shimmer={1.4} />
        </mesh>
      </group>
    )
  }
  return (
    <group position={[0, 0.39, 0]}>
      {[0, 1, 2].map((layer) => (
        <mesh key={layer} position={[0.012 * layer, 0.028 * layer, -0.012 * layer]}>
          <boxGeometry args={[0.2 - layer * 0.03, 0.028, 0.11 - layer * 0.012]} />
          <Liquid color={["#1e3a8a", "#2563eb", "#7dd3fc"][layer]} shimmer={layer} />
        </mesh>
      ))}
    </group>
  )
}

const CAP_COLORS = ["#f4f7fb", "#f7fafc", "#eef3f8", "#c5ced8", "#f3f0e8", "#f5f8fb"]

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
      new THREE.ExtrudeGeometry(roundedRect(0.48, 0.48, 0.1), {
        depth: 0.2,
        bevelEnabled: true,
        bevelThickness: 0.045,
        bevelSize: 0.04,
        bevelSegments: 5,
        curveSegments: 10,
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
      new THREE.ExtrudeGeometry(roundedRect(2.7, 1.58, 0.2), {
        depth: 0.32,
        bevelEnabled: true,
        bevelThickness: 0.07,
        bevelSize: 0.07,
        bevelSegments: 6,
        curveSegments: 12,
      }),
    [],
  )
    const plate = useMemo(() => new THREE.ExtrudeGeometry(roundedRect(2.28, 1.18, 0.08), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }), [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.033)
    if (!board.current) return
    const tiltX = 0.54 + api.current.ny * 0.05
    const tiltY = -0.34 + api.current.nx * 0.07
    board.current.rotation.x = THREE.MathUtils.damp(board.current.rotation.x, tiltX, 4, dt)
    board.current.rotation.y = THREE.MathUtils.damp(board.current.rotation.y, tiltY, 4, dt)
  })

  return (
    <group ref={board} rotation={[0.54, -0.34, 0]} scale={0.92}>
      <mesh geometry={chassis} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, 0]}>
        <meshPhysicalMaterial
          color={dark ? "#e4ebf3" : "#3c4652"}
          metalness={1}
          roughness={0.045}
          clearcoat={1}
          clearcoatRoughness={0.03}
          envMapIntensity={2.6}
        />
      </mesh>
      <mesh geometry={plate} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <meshStandardMaterial color={dark ? "#1a1e24" : "#14181d"} metalness={0.85} roughness={0.28} />
      </mesh>
      {[
        [-1.15, -0.62],
        [1.15, -0.62],
        [-1.15, 0.62],
        [1.15, 0.62],
      ].map(([sx, sz]) => (
        <mesh key={`${sx}-${sz}`} position={[sx, 0.12, sz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.02, 12]} />
          <meshStandardMaterial color="#c5ccd4" metalness={1} roughness={0.25} />
        </mesh>
      ))}
      <group position={[1.16, 0.2, -0.42]}>
        <mesh>
          <cylinderGeometry args={[0.1, 0.11, 0.08, 28]} />
          <meshPhysicalMaterial color={dark ? "#f2f5f8" : "#d5dde6"} metalness={1} roughness={0.1} clearcoat={1} clearcoatRoughness={0.04} envMapIntensity={2.4} />
        </mesh>
        {[0, 1, 2, 3].map((ring) => (
          <mesh key={ring} position={[0, -0.025 + ring * 0.016, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.108, 0.006, 8, 24]} />
            <meshPhysicalMaterial color="#c5ced8" metalness={1} roughness={0.08} clearcoat={1} clearcoatRoughness={0.04} envMapIntensity={2.3} />
          </mesh>
        ))}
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
        camera={{ position: [0.28, 1.62, 5.25], fov: 24 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
        onCreated={({ gl, camera }) => {
          gl.setClearColor(0x000000, 0)
          camera.lookAt(0, 0.02, 0)
        }}
      >
        <CameraRig />
        <Studio dark={dark} />
        <hemisphereLight args={["#ffffff", "#0b0e14", 0.22]} />
        <directionalLight position={[2.2, 6.5, 2.4]} intensity={dark ? 3.4 : 2.8} color="#ffffff" />
        <directionalLight position={[-4.5, 3.2, 1.2]} intensity={1.6} color="#e7eef8" />
        <directionalLight position={[1.2, 2.4, -4]} intensity={0.9} color="#9eb4d4" />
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

function CameraRig() {
  const { camera, size } = useThree()
  useEffect(() => {
    const narrow = size.width < 520
    camera.position.set(narrow ? 0.12 : 0.32, narrow ? 1.48 : 1.58, narrow ? 6.15 : 5.2)
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = narrow ? 26 : 24
      camera.updateProjectionMatrix()
    }
    camera.lookAt(0, 0.0, 0)
  }, [camera, size])
  return null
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
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0.05]}>
      <planeGeometry args={[3.1, 2.15]} />
      {tex && <meshBasicMaterial map={tex} transparent depthWrite={false} />}
    </mesh>
  )
}

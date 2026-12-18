"use client"

import { useEffect, useMemo, useRef, type MutableRefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useTheme } from "next-themes"
import * as THREE from "three"
import { projects } from "@/lib/projects"
import LiquidStream, { type StreamWave } from "@/components/liquid-stream"

type Origin = { x: number; y: number }

type Api = {
  nx: number
  ny: number
  hover: number | null
  pressedAt: number[]
  anchors: THREE.Vector3[]
  calm: boolean
}

const CASE_W = 3.2
const CASE_D = 2.4
const BACK_H = 0.72
const FRONT_H = 0.16
const motionState = { calm: false }

function deckY(z: number) {
  const t = THREE.MathUtils.clamp((z + CASE_D / 2) / CASE_D, 0, 1)
  return BACK_H * (1 - t) + FRONT_H * t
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
    if (!material.current || motionState.calm) return
    const wave = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 0.85 + shimmer)
    material.current.envMapIntensity = 2.3 + wave * 0.3
    material.current.roughness = 0.04 + (1 - wave) * 0.045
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
      <group position={[0, 0.5, 0]}>
        <mesh raycast={() => null}>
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
      <group position={[0, 0.5, 0]}>
        <mesh raycast={() => null}>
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
      <group position={[0, 0.5, 0]}>
        <mesh geometry={heartGeometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} raycast={() => null}>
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
      <group position={[0, 0.5, 0]}>
        <mesh position={[0, 0.01, 0]} raycast={() => null}>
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
      <group position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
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
    <group position={[0, 0.5, 0]}>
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

function useCapParts(width: number, depth: number) {
  return useMemo(() => {
    const skirt = new THREE.ExtrudeGeometry(roundedRect(width, depth, 0.1), {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.028,
      bevelSegments: 3,
      curveSegments: 8,
    })
    const tower = new THREE.ExtrudeGeometry(roundedRect(width * 0.82, depth * 0.82, 0.12), {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.05,
      bevelSegments: 5,
      curveSegments: 10,
    })
    return { skirt, tower }
  }, [width, depth])
}

function Keycap({
  index,
  api,
  onSelect,
}: {
  index: number
  api: MutableRefObject<Api>
  onSelect: (index: number, origin: Origin) => void
}) {
  const group = useRef<THREE.Group>(null)
  const emblem = useRef<THREE.Group>(null)
  const glow = useRef<THREE.MeshStandardMaterial>(null)
  const hover = useRef(false)
  useEffect(() => {
    emblem.current?.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (mesh.isMesh) mesh.raycast = () => null
    })
  }, [])
  const [x, z] = SLOTS[index]
  const { skirt, tower } = useCapParts(0.5, 0.5)
  const { gl } = useThree()

  const press = (event: { clientX: number; clientY: number; stopPropagation: () => void }) => {
    event.stopPropagation()
    const rect = gl.domElement.getBoundingClientRect()
    const origin = {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    }
    api.current.pressedAt[index] = performance.now()
    const delay = api.current.calm ? 20 : 50
    window.setTimeout(() => onSelect(index, origin), delay)
  }

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.033)
    const node = group.current
    if (!node) return
    const calm = api.current.calm
    const elapsed = (performance.now() - (api.current.pressedAt[index] || 0)) / 1000
    const idle = calm ? 0 : Math.sin(clock.elapsedTime * 1.7 + index * 0.75) * 0.012
    let target = idle + (hover.current && !calm ? 0.075 : 0)
    if (elapsed >= 0 && elapsed < 0.08) target = -0.16
    else if (elapsed < 0.2) target = calm ? 0 : 0.04
    node.position.y = THREE.MathUtils.damp(node.position.y, target, elapsed < 0.08 ? 26 : 8, dt)
    node.rotation.x = THREE.MathUtils.damp(node.rotation.x, hover.current && !calm ? -0.16 : idle * 0.6, 8, dt)
    node.rotation.z = THREE.MathUtils.damp(node.rotation.z, hover.current && !calm ? 0.05 : 0, 8, dt)
    if (glow.current) {
      glow.current.emissiveIntensity = THREE.MathUtils.damp(glow.current.emissiveIntensity, hover.current && !calm ? 2.2 : 0, 10, dt)
    }
    node.getWorldPosition(api.current.anchors[index])
  })

  return (
    <group
      position={[x, deckY(z) + 0.02, z]}
      rotation={[-0.14, 0, 0]}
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
      onClick={press}
    >
      <mesh position={[0, 0.045, 0]}>
        <boxGeometry args={[0.34, 0.07, 0.34]} />
        <meshStandardMaterial color="#12161c" metalness={0.45} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.055, 0.07, 0.07, 16]} />
        <meshStandardMaterial color="#1b2128" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.25, 24]} />
        <meshStandardMaterial ref={glow} color="#d7dee8" emissive="#f8fafc" emissiveIntensity={0} metalness={0.4} roughness={0.35} transparent opacity={0.9} />
      </mesh>
      <group ref={group}>
        <mesh geometry={skirt} position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <Liquid color={CAP_COLORS[index]} shimmer={index * 0.55} />
        </mesh>
        <mesh
          geometry={tower}
          position={[0, 0.15, 0]}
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
          onClick={press}
        >
          <Liquid color={CAP_COLORS[index]} shimmer={index * 0.55 + 0.4} />
        </mesh>
        <mesh position={[0, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.15, 0.02, 10, 28]} />
          <Liquid color={CAP_COLORS[index]} shimmer={index + 0.2} />
        </mesh>
        <group ref={emblem}>
          <Emblem index={index} />
        </group>
        <mesh
          position={[0, 0.28, 0]}
          userData={{ hit: true }}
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
          onClick={press}
        >
          <boxGeometry args={[0.5, 0.42, 0.5]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

function Macropad({
  api,
  onSelect,
  dark,
  concealed,
}: {
  api: MutableRefObject<Api>
  onSelect: (index: number, origin: Origin) => void
  dark: boolean
  concealed: boolean
}) {
  const board = useRef<THREE.Group>(null)
  const float = useRef<THREE.Group>(null)
  const led = useRef<THREE.MeshStandardMaterial>(null)
  const chassis = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(roundedRect(CASE_W, CASE_D, 0.24), {
      depth: BACK_H,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.055,
      bevelSegments: 4,
      curveSegments: 12,
    })
    geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      const z = pos.getZ(i)
      pos.setY(i, (y / BACK_H) * deckY(z))
    }
    geo.computeVertexNormals()
    return geo
  }, [])
  const plate = useMemo(
    () =>
      new THREE.ExtrudeGeometry(roundedRect(2.35, 1.55, 0.08), {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.012,
        bevelSegments: 2,
      }),
    [],
  )
  const bar = useMemo(
    () =>
      new THREE.ExtrudeGeometry(roundedRect(1.72, 0.34, 0.12), {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.035,
        bevelSegments: 3,
        curveSegments: 8,
      }),
    [],
  )

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.033)
    if (!board.current || !float.current) return
    const calm = api.current.calm
    const t = clock.elapsedTime
    const tiltX = 0.5 + (calm ? 0 : Math.sin(t * 0.65) * 0.035) + (calm ? 0 : api.current.ny * 0.13)
    const tiltY = -0.36 + (calm ? 0 : Math.sin(t * 0.42) * 0.045) + (calm ? 0 : api.current.nx * 0.16)
    const tiltZ = calm ? 0 : Math.sin(t * 0.52) * 0.028
    const bob = calm ? 0 : Math.sin(t * 0.9) * 0.04
    board.current.rotation.x = THREE.MathUtils.damp(board.current.rotation.x, tiltX, 2.6, dt)
    board.current.rotation.y = THREE.MathUtils.damp(board.current.rotation.y, tiltY, 2.6, dt)
    board.current.rotation.z = THREE.MathUtils.damp(board.current.rotation.z, tiltZ, 2.4, dt)
    float.current.position.y = THREE.MathUtils.damp(float.current.position.y, bob, 2.2, dt)
    if (led.current && !calm) led.current.emissiveIntensity = 1.1 + Math.sin(t * 2.4) * 0.45
  })

  const plateZ = -0.05
  const barZ = 0.9
  const knobZ = -0.7

  return (
    <group ref={board} rotation={[0.5, -0.36, 0]} scale={0.8} visible={!concealed}>
      <group ref={float}>
        <mesh geometry={chassis} raycast={() => null}>
          <meshPhysicalMaterial
            color={dark ? "#e7eef5" : "#3a4450"}
            metalness={1}
            roughness={0.045}
            clearcoat={1}
            clearcoatRoughness={0.03}
            envMapIntensity={2.6}
          />
        </mesh>
        <mesh geometry={plate} raycast={() => null} rotation={[-Math.PI / 2, 0, 0]} position={[0, deckY(plateZ) - 0.08, plateZ]}>
          <meshStandardMaterial color={dark ? "#14181d" : "#101418"} metalness={0.8} roughness={0.42} />
        </mesh>
        {[
          [-1.38, -0.98],
          [1.38, -0.98],
          [-1.38, 0.98],
          [1.38, 0.98],
        ].map(([sx, sz]) => (
          <mesh key={`${sx}-${sz}`} position={[sx, deckY(sz) + 0.015, sz]} rotation={[0, Math.PI / 6, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.03, 6]} />
            <meshPhysicalMaterial color="#d5dde6" metalness={1} roughness={0.18} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={2.2} />
          </mesh>
        ))}
        <group position={[1.34, deckY(knobZ) + 0.02, knobZ]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.11, 0.28, 28]} />
            <meshPhysicalMaterial color={dark ? "#f3f6fa" : "#d5dee8"} metalness={1} roughness={0.08} clearcoat={1} clearcoatRoughness={0.04} envMapIntensity={2.4} />
          </mesh>
          {Array.from({ length: 18 }, (_, i) => {
            const angle = (i / 18) * Math.PI * 2
            return (
              <mesh key={i} position={[Math.cos(angle) * 0.112, 0.01, Math.sin(angle) * 0.112]} rotation={[0, -angle, 0]}>
                <boxGeometry args={[0.016, 0.22, 0.022]} />
                <meshPhysicalMaterial color="#c5ced8" metalness={1} roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={2.2} />
              </mesh>
            )
          })}
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.05, 0.1, 0.05, 24]} />
            <meshPhysicalMaterial color={dark ? "#f7fafc" : "#e6edf4"} metalness={1} roughness={0.06} clearcoat={1} clearcoatRoughness={0.04} envMapIntensity={2.5} />
          </mesh>
        </group>
        <group position={[0, deckY(1.05) + 0.02, 1.05]}>
          <mesh>
            <boxGeometry args={[0.72, 0.025, 0.045]} />
            <meshStandardMaterial color="#0b0e12" metalness={0.6} roughness={0.4} />
          </mesh>
          {[-0.22, 0, 0.22].map((x, i) => (
            <mesh key={x} position={[x, 0.02, 0]}>
              <capsuleGeometry args={[0.028, 0.04, 4, 8]} />
              <meshStandardMaterial
                ref={i === 1 ? led : undefined}
                color={i === 1 ? "#99f6e4" : "#dbe4ee"}
                emissive={i === 1 ? "#5eead4" : "#f8fafc"}
                emissiveIntensity={i === 1 ? 1.4 : 0.35}
              />
            </mesh>
          ))}
        </group>
        <mesh geometry={bar} raycast={() => null} position={[0, deckY(barZ) + 0.02, barZ]} rotation={[-Math.PI / 2 - 0.12, 0, 0]}>
          <Liquid color={dark ? "#f4f7fb" : "#e7eef5"} shimmer={2.4} />
        </mesh>
        {SLOTS.map((_, index) => (
          <Keycap key={index} index={index} api={api} onSelect={onSelect} />
        ))}
      </group>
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

export default function KeyboardScene({
  onSelect,
  wave,
  concealKeyboard,
  onWaveMid,
  onWaveDone,
}: {
  onSelect: (index: number, origin: Origin) => void
  wave: StreamWave | null
  concealKeyboard: boolean
  onWaveMid: () => void
  onWaveDone: () => void
}) {
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  const api = useRef<Api>({
    nx: 0,
    ny: 0,
    hover: null,
    pressedAt: SLOTS.map(() => 0),
    anchors: SLOTS.map(() => new THREE.Vector3()),
    calm: false,
  })
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => {
      api.current.calm = mq.matches
      motionState.calm = mq.matches
    }
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])
  const label = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={stage}
      data-wave="idle"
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
        camera={{ position: [0.35, 1.72, 6.05], fov: 24 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
        onCreated={({ gl, camera }) => {
          gl.setClearColor(0x000000, 0)
          camera.lookAt(0, 0.08, 0)
        }}
      >
        <CameraRig />
        <Studio dark={dark} />
        <hemisphereLight args={["#ffffff", "#0b0e14", 0.22]} />
        <directionalLight position={[2.2, 6.5, 2.4]} intensity={dark ? 3.4 : 2.8} color="#ffffff" />
        <directionalLight position={[-4.5, 3.2, 1.2]} intensity={1.6} color="#e7eef8" />
        <directionalLight position={[1.2, 2.4, -4]} intensity={0.9} color="#9eb4d4" />
        <SweepLight api={api} />
        <Macropad api={api} onSelect={onSelect} dark={dark} concealed={concealKeyboard} />
        <LiquidStream wave={wave} stage={stage} onMid={onWaveMid} onDone={onWaveDone} />
        {!concealKeyboard && <ContactShadow />}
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
    camera.position.set(narrow ? 0.16 : 0.36, narrow ? 1.55 : 1.68, narrow ? 7.05 : 6.05)
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = narrow ? 26 : 24
      camera.updateProjectionMatrix()
    }
    camera.lookAt(0, 0.08, 0)
  }, [camera, size])
  return null
}

function SweepLight({ api }: { api: MutableRefObject<Api> }) {
  const light = useRef<THREE.SpotLight>(null)
  useFrame(({ clock }) => {
    if (!light.current) return
    if (api.current.calm) {
      light.current.intensity = 0
      return
    }
    const t = clock.elapsedTime
    light.current.intensity = 3.2
    light.current.position.set(Math.sin(t * 0.5) * 1.8, 2.6, 0.4 + Math.cos(t * 0.38) * 0.9)
  })
  return <spotLight ref={light} angle={0.55} penumbra={0.8} intensity={3} color="#ffffff" distance={9} />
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

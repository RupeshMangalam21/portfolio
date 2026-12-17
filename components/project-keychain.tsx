"use client"

import dynamic from "next/dynamic"
import { Component, useEffect, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, ExternalLink, Github } from "lucide-react"
import { Button } from "@/components/ui/button"
import { projects } from "@/lib/projects"
import LiquidWhirlpool from "./liquid-whirlpool"

const KeyboardScene = dynamic(() => import("./keyboard-scene"), {
  ssr: false,
  loading: () => <div className="h-80 w-full sm:h-96 md:h-[32rem]" aria-hidden />,
})

const charmColors = ["#e23b32", "#2563eb", "#e11d48", "#111827", "#115e59", "#1d4ed8"]

class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFail()
  }

  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas")
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"))
  } catch {
    return false
  }
}

function FlatCharms({ onSelect }: { onSelect: (index: number) => void }) {
  return (
    <div className="grid grid-cols-3 gap-3 py-4 sm:grid-cols-6">
      {projects.map((project, index) => (
        <button
          key={project.title}
          type="button"
          onClick={() => onSelect(index)}
          className="flex min-h-16 flex-col items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-2 py-3 text-xs font-medium text-gray-800 shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        >
          <span className="h-8 w-8 rounded-full" style={{ backgroundColor: charmColors[index] }} />
          <span className="line-clamp-2">{project.title}</span>
        </button>
      ))}
    </div>
  )
}

function Showcase({
  index,
  onChange,
  onClose,
  quick,
}: {
  index: number
  onChange: (index: number) => void
  onClose: () => void
  quick?: boolean
}) {
  const project = projects[index]
  const total = projects.length

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
      if (event.key === "ArrowRight") onChange((index + 1) % total)
      if (event.key === "ArrowLeft") onChange((index - 1 + total) % total)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, onChange, onClose, total])

  return (
    <motion.div
      key={project.title}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: quick ? 0.2 : 0.35, ease: "easeOut" }}
      className="mx-auto w-full max-w-3xl overflow-hidden rounded-lg border border-border bg-card text-left shadow-sm"
    >
      <div className="grid md:grid-cols-2">
        <img src={project.image} alt={project.title} className="aspect-[16/10] w-full object-cover md:aspect-auto md:h-full md:min-h-56" />
        <div className="p-4 sm:p-5">
          <div className="mb-2 flex items-start justify-between gap-3">
            <h3 className="font-display text-2xl text-foreground">{project.title}</h3>
            {project.status && (
              <span className="shrink-0 rounded-full border border-border px-2 py-1 text-xs text-muted-foreground">
                {project.status}
              </span>
            )}
          </div>
          <p className="mb-4 text-sm text-muted-foreground">{project.description}</p>
          <div className="mb-4 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-border px-2 py-1 text-xs text-muted-foreground"
              >
                {tech}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            {project.github && (
              <Button variant="outline" size="sm" asChild>
                <a href={project.github} target="_blank" rel="noopener noreferrer">
                  <Github className="mr-2 h-4 w-4" />
                  Code
                </a>
              </Button>
            )}
            {project.demo && (
              <Button size="sm" className="h-11" asChild>
                <a href={project.demo} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Demo
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
        <Button type="button" variant="outline" className="h-11" onClick={onClose}>
          Keyboard
        </Button>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11 w-11"
            aria-label="Previous project"
            onClick={() => onChange((index - 1 + total) % total)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-12 text-center font-note text-xl text-foreground">
            {index + 1} / {total}
          </span>
          <Button
            type="button"
            variant="outline"
            className="h-11 w-11"
            aria-label="Next project"
            onClick={() => onChange((index + 1) % total)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

type Vortex = { mode: "open" | "close"; origin: { x: number; y: number }; index: number }

export default function ProjectKeychain() {
  const [selected, setSelected] = useState<number | null>(null)
  const [graphics, setGraphics] = useState<"pending" | "webgl" | "flat">("pending")
  const [vortex, setVortex] = useState<Vortex | null>(null)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setGraphics(canUseWebGL() ? "webgl" : "flat")
    const root = document.documentElement
    const sync = () => setDark(root.classList.contains("dark"))
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(root, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [])

  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

  const openFromKey = (index: number, origin: { x: number; y: number } = { x: 0.5, y: 0.5 }) => {
    if (graphics !== "webgl" || calm()) {
      setSelected(index)
      return
    }
    setVortex({ mode: "open", origin, index })
  }

  const closeToBoard = () => {
    if (calm() || graphics !== "webgl") {
      setSelected(null)
      return
    }
    setSelected(null)
    setVortex({ mode: "close", origin: { x: 0.5, y: 0.48 }, index: selected ?? 0 })
  }

  const showBoard = selected === null || vortex?.mode === "close"

  return (
    <div className={`relative mx-auto w-full max-w-3xl ${vortex ? "min-h-80 sm:min-h-96 md:min-h-[32rem]" : ""}`}>
      <p className="sr-only">
        Press a key to open a project.
      </p>
      {graphics === "webgl" ? (
        <div className={showBoard ? undefined : "pointer-events-none absolute left-0 top-0 -z-10 w-full opacity-0"} aria-hidden={!showBoard}>
          <SceneBoundary onFail={() => setGraphics("flat")}>
            <KeyboardScene onSelect={openFromKey} />
          </SceneBoundary>
        </div>
      ) : (
        selected === null && (
          <div className={graphics === "pending" ? "h-80 sm:h-96 md:h-[32rem]" : undefined}>
            {graphics === "flat" && <FlatCharms onSelect={(index) => openFromKey(index)} />}
          </div>
        )
      )}
      {vortex && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-80 sm:h-96 md:h-[32rem]" data-whirlpool={vortex.mode}>
          <LiquidWhirlpool
            mode={vortex.mode}
            origin={vortex.origin}
            dark={dark}
            onMid={() => {
              if (vortex.mode === "open") setSelected(vortex.index)
            }}
            onDone={() => setVortex(null)}
          />
        </div>
      )}
      <AnimatePresence mode="wait">
        {selected !== null && (
          <Showcase index={selected} onChange={setSelected} onClose={closeToBoard} quick={vortex?.mode === "open"} />
        )}
      </AnimatePresence>
    </div>
  )
}

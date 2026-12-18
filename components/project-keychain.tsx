"use client"

import dynamic from "next/dynamic"
import { Component, useEffect, useRef, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, ExternalLink, Github } from "lucide-react"
import { Button } from "@/components/ui/button"
import { projects } from "@/lib/projects"
import ProjectMedia from "@/components/project-media"
import type { StreamWave } from "@/components/liquid-stream"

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
        <div className="aspect-[16/10] w-full overflow-hidden md:aspect-auto md:h-full md:min-h-56">
          <ProjectMedia
            project={project}
            className="h-full w-full object-cover"
          />
        </div>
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
                  Live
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

export default function ProjectKeychain() {
  const [selected, setSelected] = useState<number | null>(null)
  const [graphics, setGraphics] = useState<"pending" | "webgl" | "flat">("pending")
  const [wave, setWave] = useState<StreamWave | null>(null)
  const pending = useRef<number | null>(null)

  useEffect(() => {
    setGraphics(canUseWebGL() ? "webgl" : "flat")
  }, [])

  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

  const openFromKey = (index: number) => {
    if (graphics !== "webgl" || calm()) {
      setSelected(index)
      return
    }
    pending.current = index
    setWave({ mode: "open", id: performance.now(), started: performance.now() })
  }

  const closeToBoard = () => {
    if (calm() || graphics !== "webgl") {
      setSelected(null)
      return
    }
    setSelected(null)
    setWave({ mode: "close", id: performance.now(), started: performance.now() })
  }

  const showCanvas = graphics === "webgl" && (selected === null || wave !== null)

  return (
    <div className={`relative mx-auto w-full max-w-3xl ${wave ? "min-h-80 sm:min-h-96 md:min-h-[32rem]" : ""}`}>
      <p className="sr-only">
        Press a key to open a project.
      </p>
      {graphics === "webgl" ? (
        <div className={showCanvas ? (selected !== null ? "pointer-events-none absolute inset-0 z-20" : undefined) : "hidden"}>
          <SceneBoundary onFail={() => setGraphics("flat")}>
            <KeyboardScene
              onSelect={openFromKey}
              wave={wave}
              concealKeyboard={selected !== null && wave?.mode === "open"}
              onWaveMid={() => {
                if (pending.current !== null) setSelected(pending.current)
              }}
              onWaveDone={() => setWave(null)}
            />
          </SceneBoundary>
        </div>
      ) : (
        selected === null && (
          <div className={graphics === "pending" ? "h-80 sm:h-96 md:h-[32rem]" : undefined}>
            {graphics === "flat" && <FlatCharms onSelect={(index) => openFromKey(index)} />}
          </div>
        )
      )}
      <AnimatePresence mode="wait">
        {selected !== null && (
          <Showcase index={selected} onChange={setSelected} onClose={closeToBoard} quick={wave?.mode === "open"} />
        )}
      </AnimatePresence>
    </div>
  )
}

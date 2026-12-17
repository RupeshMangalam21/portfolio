"use client"

import dynamic from "next/dynamic"
import { Component, useEffect, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, ExternalLink, Github } from "lucide-react"
import { Button } from "@/components/ui/button"
import { projects } from "@/lib/projects"

const KeychainScene = dynamic(() => import("./keychain-scene"), {
  ssr: false,
  loading: () => <div className="h-64 w-full sm:h-72 md:h-80" aria-hidden />,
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
}: {
  index: number
  onChange: (index: number) => void
  onClose: () => void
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
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto w-full max-w-3xl overflow-hidden rounded-lg border border-gray-200 bg-white text-left shadow-lg dark:border-gray-700 dark:bg-gray-900"
    >
      <div className="grid md:grid-cols-2">
        <img src={project.image} alt={project.title} className="aspect-[16/10] w-full object-cover md:aspect-auto md:h-full md:min-h-56" />
        <div className="p-4 sm:p-5">
          <div className="mb-2 flex items-start justify-between gap-3">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{project.title}</h3>
            {project.status && (
              <span className="shrink-0 rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                {project.status}
              </span>
            )}
          </div>
          <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">{project.description}</p>
          <div className="mb-4 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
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
              <Button size="sm" className="bg-teal-500 hover:bg-teal-600" asChild>
                <a href={project.demo} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Demo
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 dark:border-gray-700">
        <Button type="button" variant="outline" className="h-11" onClick={onClose}>
          Keychain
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
          <span className="min-w-12 text-center text-sm font-medium tabular-nums text-gray-700 dark:text-gray-200">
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

  useEffect(() => {
    setGraphics(canUseWebGL() ? "webgl" : "flat")
  }, [])

  return (
    <div className="relative mx-auto w-full max-w-3xl">
      <p className={selected === null ? "mb-1 text-sm text-gray-500 dark:text-gray-400" : "sr-only"}>
        Click a charm to open a project.
      </p>
      {graphics === "webgl" ? (
        <div
          className={
            selected === null
              ? undefined
              : "pointer-events-none absolute left-0 top-0 -z-10 w-full opacity-0"
          }
          aria-hidden={selected !== null}
        >
          <SceneBoundary onFail={() => setGraphics("flat")}>
            <KeychainScene onSelect={setSelected} />
          </SceneBoundary>
        </div>
      ) : (
        selected === null && (
          <div className={graphics === "pending" ? "h-64 sm:h-72 md:h-80" : undefined}>
            {graphics === "flat" && <FlatCharms onSelect={setSelected} />}
          </div>
        )
      )}
      <AnimatePresence mode="wait">
        {selected !== null && (
          <Showcase index={selected} onChange={setSelected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}

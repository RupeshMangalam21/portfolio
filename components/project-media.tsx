"use client"

import { useEffect, useState } from "react"
import type { Project } from "@/lib/projects"

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  return reduced
}

export default function ProjectMedia({
  project,
  className,
}: {
  project: Project
  className?: string
}) {
  const reducedMotion = usePrefersReducedMotion()
  const poster = project.image || "/placeholder.svg"

  if (reducedMotion || !project.video) {
    return <img src={poster} alt={project.title} className={className} />
  }

  return (
    <video
      key={project.video}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster={poster}
      className={className}
      aria-label={project.title}
    >
      <source src={project.video} type="video/mp4" />
    </video>
  )
}

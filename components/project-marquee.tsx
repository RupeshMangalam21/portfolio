"use client"

import { projects } from "@/lib/projects"

export default function ProjectMarquee() {
  const cards = [...projects, ...projects]
  return (
    <div className="group relative mt-8 overflow-hidden">
      <p className="mb-3 font-note text-xl text-muted-foreground">a few things in motion</p>
      <div className="flex w-max animate-marquee gap-4 group-hover:[animation-play-state:paused]">
        {cards.map((project, index) => (
          <a
            key={`${project.title}-${index}`}
            href="#projects"
            title={project.title}
            className="w-56 shrink-0"
          >
            <div className={index % 2 === 0 ? "-rotate-2" : "rotate-2"}>
              <div className="overflow-hidden rounded-md border border-border bg-card shadow-sm">
                <img src={project.image} alt="" className="h-32 w-full object-cover" />
              </div>
              <p className="mt-2 text-center text-xs text-muted-foreground">{project.title}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

"use client"

import { ExternalLink, Github } from "lucide-react"
import { projects } from "@/lib/projects"
import ProjectMedia from "@/components/project-media"

export default function Projects() {
  return (
    <section id="projects" className="border-t border-border px-5 py-16 sm:px-8 lg:px-12">
      <div className="mb-8 flex items-end justify-between gap-4">
        <h2 className="font-display text-5xl text-foreground">Projects</h2>
        <p className="font-note text-2xl text-muted-foreground">selected builds & experiments</p>
      </div>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {projects.map((project) => (
          <article key={project.title} className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <ProjectMedia project={project} className="h-full w-full object-cover" />
            </div>
            <div className="space-y-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-2xl text-foreground">{project.title}</h3>
                {project.status && (
                  <span className="shrink-0 rounded-full border border-border px-2 py-1 text-xs text-muted-foreground">
                    {project.status}
                  </span>
                )}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{project.description}</p>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span key={tech} className="rounded-full border border-border px-2 py-1 text-xs text-muted-foreground">
                    {tech}
                  </span>
                ))}
              </div>
              {(project.github || project.demo) && (
                <div className="flex flex-wrap justify-end gap-3 pt-1 text-sm">
                  {project.github && (
                    <a
                      className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline"
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github className="h-4 w-4" /> Code
                    </a>
                  )}
                  {project.demo && (
                    <a
                      className="inline-flex min-h-11 items-center gap-2 font-medium underline-offset-4 hover:underline"
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" /> Live
                    </a>
                  )}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

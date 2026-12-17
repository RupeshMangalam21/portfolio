"use client"

import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./theme-toggle"

const navItems = [
  { name: "Home", href: "#home" },
  { name: "Projects", href: "#projects" },
  { name: "About", href: "#about" },
  { name: "Experience", href: "#experience" },
  { name: "Contact", href: "#contact" },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState("home")

  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.href.slice(1)))
      .filter((node): node is HTMLElement => Boolean(node))
    const update = () => {
      let current = sections[0]?.id ?? "home"
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= 180) current = section.id
      }
      setActive(current)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  const links = (
    <nav className="flex flex-col gap-1">
      {navItems.map((item) => {
        const id = item.href.slice(1)
        const current = active === id
        return (
          <a
            key={item.name}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex min-h-11 items-center rounded-md px-3 text-sm transition-colors",
              current
                ? "bg-foreground text-background"
                : "text-foreground/80 hover:bg-secondary",
            )}
          >
            {item.name}
          </a>
        )
      })}
    </nav>
  )

  const identity = (
    <div>
      <a href="#home" className="font-display text-3xl leading-none tracking-tight text-foreground">
        rupesh
        <br />
        mangalam
      </a>
      <p className="mt-3 text-sm text-muted-foreground">
        Software <span className="font-note text-lg text-foreground">engineer</span>
      </p>
      <p className="mt-3 max-w-[16rem] text-sm leading-relaxed text-muted-foreground">
        I build full-stack products and AI agent workflows in Chandigarh, with a quality-first habit.
      </p>
    </div>
  )

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur lg:hidden">
        <a href="#home" className="font-display text-2xl leading-none text-foreground">
          rupesh
        </a>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center"
            aria-label="Toggle menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>
      {open && (
        <div className="fixed inset-x-0 top-16 z-40 border-b border-border bg-background px-4 py-4 shadow-sm lg:hidden">
          {links}
          <div className="mt-4 flex flex-col gap-2 text-sm">
            <a className="min-h-11 flex items-center" href="mailto:rupeshmangalam.work@gmail.com">Email</a>
            <a className="min-h-11 flex items-center" href="https://www.linkedin.com/in/code404" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className="min-h-11 flex items-center" href="https://github.com/RupeshMangalam21" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a className="min-h-11 flex items-center" href="/Rupesh_Mangalam_Resume.pdf">Resume</a>
          </div>
        </div>
      )}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[280px] flex-col justify-between border-r border-border bg-background px-6 py-8 lg:flex">
        <div className="space-y-8">
          {identity}
          <div className="space-y-2 text-sm">
            <a className="block hover:text-foreground text-muted-foreground" href="mailto:rupeshmangalam.work@gmail.com">Email</a>
            <a className="block hover:text-foreground text-muted-foreground" href="https://www.linkedin.com/in/code404" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className="block hover:text-foreground text-muted-foreground" href="https://github.com/RupeshMangalam21" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a className="block hover:text-foreground text-muted-foreground" href="/Rupesh_Mangalam_Resume.pdf">Resume</a>
          </div>
          {links}
        </div>
        <ThemeToggle />
      </aside>
    </>
  )
}

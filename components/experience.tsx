"use client"

import { useState } from "react"
import { Bot, Braces, Container, Database, FlaskConical, MonitorSmartphone } from "lucide-react"

const roles = [
  {
    title: "Associate SDET",
    org: "SQE Labs | Caelius Consulting",
    date: "July 2025 – Present",
    points: [
      "Owned quality from design through execution on client projects across AI and Salesforce, automotive, retail, HRMS, and non-profit work.",
      "Worked on 360° HRMS, a workforce-management system, from architecture through development and testing. Full-stack TypeScript, Next.js, and Prisma, with third-party integrations, using Cursor and GitHub Copilot.",
      "Tested Salesforce Agentforce Studio chat and voice agents for Bennett & Porter and the Points of Light Foundation, covering intent recognition, conversation flow, response quality, and fallback.",
      "Validated REST and SOAP integrations through MuleSoft Anypoint.",
      "Ford: Playwright in Java, including parallel async runs.",
      "Dunnhumby: Java, Selenium, and TestNG regression, plus Postman API checks.",
      "An HRMS client: Playwright in Python with the page object model, aligned with CI/CD.",
    ],
  },
  {
    title: "Open Source Contributor",
    org: "OpenClimateFix / ocf-data-sampler",
    date: "",
    points: [
      "Multiple pull requests that improved preprocessing pipelines and data extraction utilities, with PyTest tests.",
    ],
  },
]

const skillGroups = [
  { label: "AI & agents", icon: Bot, items: ["Agentforce Studio", "Agent orchestration", "Real-time tasks", "Conversation-flow validation"] },
  { label: "Languages", icon: Braces, items: ["Python", "TypeScript", "JavaScript", "Java"] },
  { label: "Backend & data", icon: Database, items: ["Flask", "Django", "Node.js", "REST / SOAP", "WebSockets", "asyncio", "Redis", "PostgreSQL", "SQLite", "Firestore", "Prisma", "MuleSoft Anypoint"] },
  { label: "Frontend", icon: MonitorSmartphone, items: ["React", "Next.js", "Tailwind CSS"] },
  { label: "Testing & quality", icon: FlaskConical, items: ["Playwright", "Selenium", "TestNG", "PyTest", "Jest", "Postman", "REST Assured"] },
  { label: "DevOps & tools", icon: Container, items: ["Cursor", "GitHub Copilot", "Docker", "Git", "GitHub Actions", "CI/CD"] },
]

export default function Experience() {
  const [open, setOpen] = useState(0)

  return (
    <section id="experience" className="border-t border-border px-5 py-16 sm:px-8 lg:px-12">
      <p className="font-note text-2xl text-muted-foreground">where I&apos;ve been</p>
      <h2 className="mt-2 font-display text-5xl text-foreground">Experience</h2>

      <div className="mt-8 divide-y divide-border border-y border-border">
        {roles.map((role, index) => {
          const expanded = open === index
          return (
            <div key={role.title}>
              <button
                type="button"
                className="flex min-h-11 w-full items-start justify-between gap-4 py-4 text-left"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? -1 : index)}
              >
                <span>
                  <span className="block font-display text-2xl text-foreground">{role.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{role.org}</span>
                </span>
                <span className="shrink-0 text-sm text-muted-foreground">{role.date || "Open source"}</span>
              </button>
              {expanded && (
                <ul className="space-y-2 pb-5 text-sm leading-relaxed text-muted-foreground">
                  {role.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>

      <h3 className="mt-12 font-display text-3xl text-foreground">Skills & tools</h3>
      <div className="mt-6 space-y-5">
        {skillGroups.map((group) => {
          const Icon = group.icon
          return (
            <div key={group.label}>
              <p className="mb-2 flex items-center gap-2 text-sm text-foreground">
                <Icon className="h-4 w-4" /> {group.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span key={item} className="inline-flex min-h-9 items-center rounded-full border border-border bg-card px-3 text-xs text-muted-foreground">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        <div>
          <h3 className="font-display text-3xl text-foreground">Education</h3>
          <p className="mt-4 text-foreground">B.E. Computer Science & Engineering</p>
          <p className="text-sm text-muted-foreground">Chandigarh University, Punjab · 2021–2025</p>
          <p className="mt-3 text-sm text-muted-foreground">Class 12, Sanskar International School · 2021 · 76.4%</p>
          <p className="text-sm text-muted-foreground">Class 10, Sanskar International School · 2019 · 83.2%</p>
        </div>
        <div>
          <h3 className="font-display text-3xl text-foreground">Achievements</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>Tekathon 2.0 · led a team of 6</li>
            <li>Smart India Hackathon 2023 Regionals · top 30 of 700+</li>
            <li>Pharma-thon 1.0 · first runner-up, November 2023</li>
            <li>Tomato Grand Challenge · first runner-up, November 2023</li>
          </ul>
        </div>
      </div>
    </section>
  )
}

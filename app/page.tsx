import type { Metadata } from "next"
import Hero from "@/components/hero"
import About from "@/components/about"
import Experience from "@/components/experience"
import Projects from "@/components/projects"
import Contact from "@/components/contact"

export const metadata: Metadata = {
  title: "Rupesh Mangalam | Software Engineer",
  description: "Software engineer in Chandigarh building full-stack web products and AI agent workflows, from consumer apps and real-time systems to automated validation.",
}

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <Projects />
      <About />
      <Experience />
      <Contact />
    </main>
  )
}

"use client"

import ProjectKeychain from "./project-keychain"
import ProjectMarquee from "./project-marquee"

function Spark() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="mx-1 inline h-7 w-7 align-[-3px]">
      <path d="M12 2.2 13.9 9.1 20.8 11 13.9 12.9 12 19.8 10.1 12.9 3.2 11 10.1 9.1Z" fill="currentColor" />
    </svg>
  )
}

function Stack() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="mx-1 inline h-7 w-7 align-[-3px]">
      <rect x="3" y="4" width="18" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 20h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export default function Hero() {
  return (
    <section id="home" className="px-5 pb-16 pt-24 sm:px-8 lg:px-12 lg:pt-16">
      <p className="font-note text-2xl text-muted-foreground">hello, I&apos;m Rupesh</p>
      <h1 className="mt-3 max-w-3xl font-display text-5xl leading-[0.95] text-foreground sm:text-6xl">
        I build <Stack /> full-stack products and <Spark /> agent workflows.
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
        Product craft with a quality-first mindset, across TypeScript, Next.js, Python, and Java. From consumer apps and real-time systems to automated validation.
      </p>
      <p className="mt-6 font-note text-2xl text-muted-foreground">click a charm</p>
      <ProjectKeychain />
      <ProjectMarquee />
    </section>
  )
}

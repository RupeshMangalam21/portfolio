"use client"

const focuses = [
  { title: "Full-stack products", copy: "Consumer apps and product interfaces, from the data model through the screen." },
  { title: "AI agents & orchestration", copy: "Agent workflows, real-time systems, and conversation quality you can actually test." },
  { title: "Quality & automation", copy: "Finding edge cases before customers do, across UI, API, and agent flows." },
]

export default function About() {
  return (
    <section id="about" className="border-t border-border px-5 py-16 sm:px-8 lg:px-12">
      <p className="font-note text-2xl text-muted-foreground">a little context</p>
      <h2 className="mt-2 font-display text-5xl text-foreground">About</h2>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[220px_1fr]">
        <img src="/profile.jpeg" alt="Rupesh Mangalam" className="aspect-[4/5] w-full rounded-md border border-border object-cover" />
        <div className="max-w-2xl space-y-4 text-base leading-relaxed text-muted-foreground">
          <p className="text-foreground">
            I&apos;m a software engineer in Chandigarh with a year of client-facing work. I build full-stack web products and AI agent workflows end to end, and I use Cursor and GitHub Copilot while doing it.
          </p>
          <p>
            The work runs from consumer apps and real-time systems through automated validation, in Python, TypeScript, Next.js, and Java. I own problems across backend, frontend, and AI, and I look for edge cases before customers do.
          </p>
        </div>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {focuses.map((item) => (
          <article key={item.title} className="rounded-lg border border-border bg-card p-5">
            <h3 className="font-display text-2xl text-foreground">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.copy}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export type Project = {
  title: string
  description: string
  technologies: string[]
  github?: string
  demo?: string
  image?: string
  status?: string
}

export const projects: Project[] = [
  {
    title: "inmycity-food",
    description:
      "Discover restaurants in your city, vote with your community, and share referrals across five languages.",
    technologies: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind 4",
      "Prisma",
      "en-IN",
      "hi-IN",
      "ar-AE",
      "de-DE",
      "ja-JP",
    ],
    demo: "https://inmycity-food.vercel.app",
    image: "/inmycity-food.webp",
  },
  {
    title: "fetchmydomain",
    description:
      "Discover domains and compare prices across registrars, side by side. Now in a limited preview.",
    technologies: [
      "Next.js 16",
      "React 19",
      "Tailwind 4",
      "Prisma",
      "PostgreSQL",
      "Zod",
    ],
    demo: "https://fetchmydomain.vercel.app",
    image: "/fetchmydomain.webp",
  },
  {
    title: "Pravaha",
    description:
      "Healthcare management for patients, doctors, and clinics across India.",
    technologies: ["Next.js 16", "TypeScript", "Tailwind", "Firebase"],
    demo: "https://pravaha.app",
    image: "/pravaha.webp",
  },
  {
    title: "steer.agent",
    description:
      "Command a team of specialised AI agents and watch every move in real time.",
    technologies: ["Next.js", "Prisma", "NextAuth", "Razorpay"],
    image: "/steer-agent.webp",
    status: "In development",
  },
  {
    title: "Cue",
    description:
      "A Chrome extension that rewrites plain-language prompts into structured prompts for major AI chats.",
    technologies: ["JavaScript", "Chrome Extension", "Manifest V3"],
    image: "/cue.webp",
    status: "In development",
  },
  {
    title: "TabZen - Intelligent Tab Management",
    description:
      "Open-source browser extension for smarter tab workflows with auto-grouping, semantic analysis, and productivity tools.",
    technologies: [
      "JavaScript",
      "Chrome Extensions",
      "Manifest V3",
      "Tailwind CSS",
      "Web APIs",
    ],
    github: "https://github.com/RupeshMangalam21/tabzen",
    image: "/tabzen.png",
  },
]

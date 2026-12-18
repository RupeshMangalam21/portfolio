export type Project = {
  title: string
  description: string
  technologies: string[]
  github?: string
  demo?: string
  image?: string
  video?: string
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
    demo: "https://inmycity.food",
    image: "/demos/inmycity-food-poster.png",
    video: "/demos/inmycity-food.mp4",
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
    image: "/demos/fetchmydomain-poster.png",
    video: "/demos/fetchmydomain.mp4",
  },
  {
    title: "Pravaha",
    description:
      "Healthcare management for patients, doctors, and clinics across India.",
    technologies: ["Next.js 16", "TypeScript", "Tailwind", "Firebase"],
    demo: "https://pravaha.app",
    image: "/demos/pravaha-poster.png",
    video: "/demos/pravaha.mp4",
  },
  {
    title: "steer.agent",
    description:
      "Command a team of specialised AI agents and watch every move in real time.",
    technologies: ["Next.js", "Prisma", "NextAuth", "Razorpay"],
    demo: "https://steeragent.tech",
    image: "/demos/steer-agent-poster.png",
    video: "/demos/steer-agent.mp4",
    status: "In development",
  },
  {
    title: "Cue",
    description:
      "A Chrome extension that rewrites plain-language prompts into structured prompts for major AI chats.",
    technologies: ["JavaScript", "Chrome Extension", "Manifest V3"],
    image: "/demos/cue-poster.png",
    video: "/demos/cue.mp4",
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
    image: "/demos/tabzen-poster.png",
    video: "/demos/tabzen.mp4",
  },
]

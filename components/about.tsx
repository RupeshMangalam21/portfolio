"use client"

import { motion } from "framer-motion"
import { useInView } from "react-intersection-observer"

export default function About() {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  })

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  }

  const item = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  }

  return (
    <section id="about" className="py-20 bg-white dark:bg-gray-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-4xl font-bold text-center mb-16"
        >
          <span className="text-teal-500 dark:text-teal-400">About</span> Me
        </motion.h2>

        <div ref={ref} className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="relative w-full h-80 md:h-96 rounded-lg overflow-hidden">
              <div className="absolute inset-0 bg-teal-500 rounded-lg transform translate-x-4 translate-y-4"></div>
              <div className="absolute inset-0 bg-gray-200 dark:bg-gray-800 rounded-lg border-2 border-teal-500 dark:border-teal-400">
                <div className="w-full h-full flex items-center justify-center">
                  <img src="/profile.jpeg" alt="Rupesh Mangalam" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div variants={container} initial="hidden" animate={inView ? "visible" : "hidden"}>
            <motion.p variants={item} className="text-gray-700 dark:text-gray-300 mb-6">
              I'm a software engineer in Chandigarh with a year of client-facing experience. I build full-stack web products and AI agent workflows end to end, and I use Cursor and GitHub Copilot in that work.
            </motion.p>
            <motion.p variants={item} className="text-gray-700 dark:text-gray-300 mb-6">
              I test AI chat and voice agents on Salesforce Agentforce, and I build agent orchestration, real-time systems, and full-stack products in Python, TypeScript, Next.js, and Java.
            </motion.p>
            <motion.p variants={item} className="text-gray-700 dark:text-gray-300 mb-6">
              I own the work across backend, frontend, and AI, and I look for edge cases before customers do.
            </motion.p>
            <motion.p variants={item} className="text-gray-700 dark:text-gray-300 mb-6">
              Technologies I work with:
            </motion.p>

            <motion.ul variants={item} className="grid grid-cols-2 gap-2 text-gray-700 dark:text-gray-300">
              {[
                "Agentforce Studio",
                "AI agent orchestration",
                "Real-time task execution",
                "Conversation-flow validation",
                "Python",
                "TypeScript",
                "JavaScript",
                "Java",
                "React / Next.js",
                "Tailwind CSS",
                "Flask / Django",
                "Node.js / Prisma",
                "REST / SOAP",
                "WebSockets / asyncio",
                "Redis",
                "PostgreSQL",
                "SQLite",
                "Firebase Firestore",
                "MuleSoft Anypoint",
                "Playwright (Java / Python)",
                "Selenium / TestNG",
                "PyTest / Jest",
                "Postman / REST Assured",
                "Cursor / GitHub Copilot",
                "Docker / Git",
                "GitHub Actions / CI/CD",
              ].map((skill) => (
                <li key={skill} className="flex min-w-0 items-start">
                  <span className="mr-2 text-teal-500 dark:text-teal-400">▹</span>
                  <span className="min-w-0 break-words">{skill}</span>
                </li>
              ))}
            </motion.ul>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

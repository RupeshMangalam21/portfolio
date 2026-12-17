"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { useInView } from "react-intersection-observer"
import { cn } from "@/lib/utils"

type Education = {
  institution: string
  degree: string
  date: string
  details: string[]
}

const education: Education[] = [
  {
    institution: "Chandigarh University",
    degree: "B.E. Computer Science & Engineering",
    date: "2021 – 2025",
    details: ["Punjab"],
  },
  {
    institution: "Sanskar International School",
    degree: "Class 12th",
    date: "2021",
    details: ["Completed with 76.4%", "Focused on science and mathematics"],
  },
  {
    institution: "Sanskar International School",
    degree: "Class 10th",
    date: "2019",
    details: ["Completed with 83.2%", "Developed interest in computer science and programming"],
  },
]

type Entry = {
  title: string
  organization: string
  date?: string
  description: string[]
}

const work: Entry[] = [
  {
    title: "Associate SDET",
    organization: "SQE Labs | Caelius Consulting",
    date: "July 2025 – Present",
    description: [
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
    title: "ocf-data-sampler",
    organization: "OpenClimateFix",
    description: [
      "Open-source contributions through multiple pull requests that improved preprocessing pipelines and data extraction utilities, with PyTest tests.",
    ],
  },
]

const achievements: Entry[] = [
  {
    title: "Tekathon 2.0",
    organization: "",
    description: ["Led a team of 6."],
  },
  {
    title: "Smart India Hackathon 2023 Regionals",
    organization: "",
    date: "2023",
    description: ["Top 30 of 700+ teams."],
  },
  {
    title: "Pharma-thon 1.0",
    organization: "",
    date: "November 2023",
    description: ["First runner-up."],
  },
  {
    title: "Tomato Grand Challenge",
    organization: "",
    date: "November 2023",
    description: ["First runner-up."],
  },
]

function EntryList({ entries }: { entries: Entry[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {entries.map((entry, index) => (
        <motion.div
          key={entry.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-md"
        >
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            {entry.title}
            {entry.organization && (
              <span className="text-teal-500 dark:text-teal-400"> @ {entry.organization}</span>
            )}
          </h3>
          {entry.date && <p className="text-gray-600 dark:text-gray-400 mb-4">{entry.date}</p>}
          <ul className={entry.date ? "space-y-3" : "space-y-3 mt-4"}>
            {entry.description.map((item) => (
              <motion.li
                key={item}
                className="flex text-gray-700 dark:text-gray-300"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <span className="text-teal-500 dark:text-teal-400 mr-2">▹</span>
                <span>{item}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      ))}
    </motion.div>
  )
}

export default function Experience() {
  const [activeTab, setActiveTab] = useState(0)
  const [activeSection, setActiveSection] = useState<"work" | "education" | "achievements">("work")
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  })

  return (
    <section id="experience" className="py-20 bg-gray-50 dark:bg-gray-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-4xl font-bold text-center mb-8"
        >
          <span className="text-teal-500 dark:text-teal-400">Experience</span>
        </motion.h2>

        <div ref={ref} className="max-w-3xl mx-auto">
          <div className="flex justify-center mb-8">
            <div className="flex flex-wrap justify-center gap-4">
              {(
                [
                  ["work", "Work"],
                  ["education", "Education"],
                  ["achievements", "Achievements"],
                ] as const
              ).map(([id, label]) => (
                <motion.button
                  key={id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={cn(
                    "px-4 py-2 rounded-md transition-colors",
                    activeSection === id
                      ? "bg-teal-500 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300",
                  )}
                  onClick={() => setActiveSection(id)}
                >
                  {label}
                </motion.button>
              ))}
            </div>
          </div>

          {activeSection === "education" && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="flex flex-col md:flex-row border-b border-gray-200 dark:border-gray-700">
                {education.map((edu, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ backgroundColor: "rgba(20, 184, 166, 0.1)" }}
                    className={cn(
                      "py-3 px-4 text-left focus:outline-none transition-colors",
                      activeTab === index
                        ? "text-teal-500 dark:text-teal-400 border-b-2 border-teal-500 dark:border-teal-400 md:border-b-0 md:border-l-2"
                        : "text-gray-600 dark:text-gray-400 hover:text-teal-500 dark:hover:text-teal-400",
                    )}
                    onClick={() => setActiveTab(index)}
                  >
                    {edu.institution}
                  </motion.button>
                ))}
              </div>

              <motion.div
                className="py-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                key={activeTab}
              >
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {education[activeTab].degree}{" "}
                  <span className="text-teal-500 dark:text-teal-400">@ {education[activeTab].institution}</span>
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">{education[activeTab].date}</p>
                <ul className="space-y-3">
                  {education[activeTab].details.map((item, index) => (
                    <motion.li
                      key={index}
                      className="flex text-gray-700 dark:text-gray-300"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <span className="text-teal-500 dark:text-teal-400 mr-2">▹</span>
                      <span>{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </motion.div>
          )}

          {(activeSection === "work" || activeSection === "achievements") && (
            <EntryList entries={activeSection === "work" ? work : achievements} />
          )}
        </div>
      </div>
    </section>
  )
}

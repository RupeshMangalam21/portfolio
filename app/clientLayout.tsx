"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Caveat, Fraunces, Plus_Jakarta_Sans } from "next/font/google"
import Navbar from "@/components/navbar"
import Loading from "@/components/loading"
import { ThemeProvider } from "@/components/theme-provider"
import "./globals.css"

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" })
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" })
const note = Caveat({ subsets: ["latin"], weight: "500", variable: "--font-note" })

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulating loading time
    setTimeout(() => {
      setIsLoading(false)
    }, 400)
  }, [])

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Rupesh Mangalam | Software Engineer</title>
        <meta name="description" content="Software engineer in Chandigarh building full-stack web products and AI agent workflows, from consumer apps and real-time systems to automated validation." />
        <link rel="icon" href="/logo.png" />
      </head>
      <body className={`${display.variable} ${sans.variable} ${note.variable} font-sans bg-background text-foreground`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {isLoading ? (
            <Loading />
          ) : (
            <div className="min-h-screen overflow-x-hidden bg-[#F8F8F7] text-neutral-950 dark:bg-[#0A0A0A] dark:text-neutral-100 lg:pl-[280px]">
              <Navbar />
              {children}
            </div>
          )}
        </ThemeProvider>
      </body>
    </html>
  )
}

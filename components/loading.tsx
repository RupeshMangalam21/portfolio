"use client"

import { useEffect } from "react"
import { gsap } from "gsap"
import { motion } from "framer-motion"

export default function Loading() {
  useEffect(() => {
    // Loading octagon animation
    const octagon = document.getElementById("loading-octagon")
    if (octagon) {
      const tl = gsap.timeline({ repeat: -1 })
      tl.to(octagon, { rotation: "+=360", duration: 2, ease: "linear" })
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background text-foreground">
      <svg id="loading-octagon" className="h-24 w-24" viewBox="0 0 50 50">
        <polygon
          points="15 5 35 5 45 15 45 35 35 45 15 45 5 35 5 15"
          stroke="currentColor"
          strokeWidth="2"
          fill="transparent"
        />
      </svg>
      <motion.img
        src="/logo.png"
        alt="R"
        className="absolute w-16 h-16"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      />
    </div>
  )
}

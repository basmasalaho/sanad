"use client"

import { motion } from "framer-motion"
import { useState } from "react"
// Remove next/image import
import ellipse1 from "../imgs/Vector (1).svg"
import ellipse2 from "../imgs/Vector (2).svg"
import ellipse3 from "../imgs/Vector (3).svg"

export function LogoAnimation() {
  const [key, setKey] = useState(0)

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.3,
      },
    },
  }

  const ellipseVariants = {
    hidden: {
      opacity: 0,
      scale: 0.5,
      y: -50,
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut",
      },
    },
  }

  return (
    <div className="relative flex items-center justify-center">
      <motion.div
        key={key}
        className="relative h-[400px] w-[400px]"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          variants={ellipseVariants}
          style={{
            transform: "translate(-50%, -50%) rotate(-30deg) translateX(-60px)",
          }}
        >
          <img src={ellipse1} alt="Ellipse 1" style={{ height: 27.7, width: 27.7 }} />
        </motion.div>

        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 "
          variants={ellipseVariants}
          style={{
            transform: "translate(-50%, -50%) rotate(-30deg)",
          }}
        >
          <img src={ellipse2} alt="Ellipse 2" style={{ height: 27.7, width: 27.7 }} />
        </motion.div>

        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          variants={ellipseVariants}
          style={{
            transform: "translate(-50%, -50%) rotate(-30deg) translateX(60px)",
          }}
        >
          <img src={ellipse3} alt="Ellipse 3" style={{ height: 27.7, width: 27.7 }} />
        </motion.div>
      </motion.div>
    </div>
  )
}

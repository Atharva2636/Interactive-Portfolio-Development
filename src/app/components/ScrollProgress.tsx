import { motion, useScroll, useSpring } from "motion/react"

export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        background: "linear-gradient(90deg, #D97706 0%, #F59E0B 45%, #059669 80%, #DC2626 100%)",
      }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[10020] pointer-events-none"
    />
  )
}

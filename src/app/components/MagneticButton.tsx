import { useRef } from "react"
import { motion, useMotionValue, useSpring } from "motion/react"

export function Magnetic({ children, className = "", strength = 0.4, as: As = "div" as any }: { children: React.ReactNode; className?: string; strength?: number; as?: any }) {
  const ref = useRef<HTMLDivElement>(null!)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.6 })
  const onMove = (e: React.PointerEvent) => {
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * strength)
    y.set((e.clientY - r.top - r.height / 2) * strength)
  }
  const onLeave = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} style={{ x: sx, y: sy }} className={className}>
      {children}
    </motion.div>
  )
}

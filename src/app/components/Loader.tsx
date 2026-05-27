import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "motion/react"

export function Loader({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0)
  const [open, setOpen] = useState(true)
  useEffect(() => {
    let p = 0
    const id = setInterval(() => {
      p += Math.random() * 16 + 5
      if (p >= 100) {
        p = 100
        clearInterval(id)
        setTimeout(() => {
          setOpen(false)
          setTimeout(onDone, 700)
        }, 250)
      }
      setPct(Math.floor(p))
    }, 60)
    return () => clearInterval(id)
  }, [onDone])
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[10000] flex items-end justify-between p-8 md:p-14 bg-black text-white"
        >
          <div className="font-[Unbounded] tracking-[0.3em] text-xs">ATHARVA · 26</div>
          <div className="font-[JetBrains_Mono] tabular-nums leading-none" style={{ fontSize: "clamp(72px, 16vw, 240px)" }}>
            {String(pct).padStart(3, "0")}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

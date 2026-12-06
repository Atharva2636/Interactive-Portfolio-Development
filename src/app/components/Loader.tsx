import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "motion/react"

export function Loader({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0)
  const [open, setOpen] = useState(true)

  useEffect(() => {
    let p = 0
    const id = window.setInterval(() => {
      p += Math.random() * 28 + 20
      if (p >= 100) {
        p = 100
        window.clearInterval(id)
        window.setTimeout(() => {
          setOpen(false)
          window.setTimeout(onDone, 480)
        }, 80)
      }
      setPct(Math.floor(p))
    }, 36)
    return () => window.clearInterval(id)
  }, [onDone])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[10060] flex items-end justify-between p-6 sm:p-10 md:p-14 bg-[#0D0D10] text-[#F8F7F4]"
        >
          <div className="space-y-1">
            <div className="font-[Inter] font-semibold tracking-[0.2em] text-xs uppercase flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-[#F59E0B]" />
              <span>ATHARVA · 26</span>
            </div>
            <div className="font-[JetBrains_Mono] text-[11px] text-[#A19E95]">Mumbai · IN</div>
          </div>
          <div
            className="font-[JetBrains_Mono] tabular-nums leading-none text-[#F8F7F4]"
            style={{ fontSize: "clamp(52px, 14vw, 180px)" }}
          >
            {String(pct).padStart(3, "0")}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

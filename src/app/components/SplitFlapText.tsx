import { useEffect, useRef, useState } from "react"
import { useInView } from "motion/react"

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/&·"

export function SplitFlapText({
  text,
  className = "",
  staggerMs = 28,
}: {
  text: string
  className?: string
  staggerMs?: number
}) {
  const ref = useRef<HTMLSpanElement>(null!)
  const inView = useInView(ref, { once: true, amount: "some" })
  const [chars, setChars] = useState<string[]>(() => text.split(""))
  const hasPlayed = useRef(false)

  useEffect(() => {
    if (!inView || hasPlayed.current) return
    hasPlayed.current = true

    const target = text.split("")
    const settledAt = target.map((_, i) => 160 + i * staggerMs)
    const start = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const elapsed = now - start
      let allDone = true
      const next = target.map((ch, idx) => {
        if (ch === " " || ch === "·" || ch === "—") return ch
        if (elapsed >= settledAt[idx]) return ch
        allDone = false
        const step = Math.floor((elapsed + idx * 17) / 42)
        return GLYPHS[step % GLYPHS.length]
      })
      setChars(next)
      if (!allDone) {
        raf = requestAnimationFrame(tick)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, staggerMs, text])

  return (
    <span ref={ref} className={`inline-flex flex-wrap items-center ${className}`} aria-label={text}>
      {chars.map((ch, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={
            ch === " "
              ? "inline-block w-[0.38em]"
              : "relative inline-flex items-center justify-center px-[1px] leading-none"
          }
        >
          <span>{ch}</span>
          {ch !== " " && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 top-1/2 h-px bg-current opacity-15"
            />
          )}
        </span>
      ))}
    </span>
  )
}

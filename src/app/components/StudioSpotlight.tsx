import { useEffect } from "react"
import { useGyro } from "../lib/useGyro"
import { useInViewActive } from "../lib/useInViewActive"

/**
 * Subtle studio spotlight sweep for dark sections: tracks cursor on desktop
 * and reacts to gyroscope / scroll on mobile using strictly GPU transform3d.
 * Automatically pauses RAF when off-screen.
 */
export function StudioSpotlight({
  tint = "rgba(217, 119, 6, 0.11)",
}: {
  tint?: string
}) {
  const { ref: spotRef, active, activeRef } = useInViewActive<HTMLDivElement>("80px 0px")
  const { gyroRef } = useGyro()

  useEffect(() => {
    const el = spotRef.current
    const parent = el?.parentElement
    if (!el || !parent) return

    let x = 50
    let y = 35
    let tx = 50
    let ty = 35

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const rect = parent.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      tx = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
      ty = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))
    }

    const onScroll = () => {
      if (gyroRef.current.active) return
      const rect = parent.getBoundingClientRect()
      const prog = Math.max(0, Math.min(1, 1 - rect.top / Math.max(window.innerHeight, 600)))
      ty = 20 + prog * 55
    }

    parent.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true })

    let raf = 0
    const tick = () => {
      if (!activeRef.current) return
      if (gyroRef.current.active) {
        tx = 50 + gyroRef.current.gamma * 0.7
        ty = 45 + gyroRef.current.beta * 0.5
      }
      x += (tx - x) * 0.08
      y += (ty - y) * 0.08
      el.style.transform = `translate3d(${((x - 50) * 0.45).toFixed(2)}%, ${((y - 50) * 0.45).toFixed(2)}%, 0)`
      raf = requestAnimationFrame(tick)
    }

    if (active) {
      raf = requestAnimationFrame(tick)
    }

    return () => {
      cancelAnimationFrame(raf)
      parent.removeEventListener("pointermove", onMove)
      window.removeEventListener("scroll", onScroll)
    }
  }, [active, activeRef, gyroRef, spotRef])

  return (
    <div
      ref={spotRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-24 opacity-85"
      style={{
        background: `radial-gradient(640px circle at 50% 45%, ${tint} 0%, transparent 65%)`,
      }}
    />
  )
}

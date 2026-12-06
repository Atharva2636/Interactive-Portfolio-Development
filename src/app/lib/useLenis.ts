import { useEffect } from "react"
import Lenis from "lenis"

let lenisInstance: Lenis | null = null

export function useLenis() {
  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches
    if (isTouch) return

    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, lerp: 0.09 })
    lenisInstance = lenis
    let rafId = 0
    const raf = (t: number) => {
      lenis.raf(t)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])
}

export function scrollToSection(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset: -64, duration: 1.0 })
  } else {
    target.scrollIntoView({ behavior: "smooth", block: "start" })
  }
}

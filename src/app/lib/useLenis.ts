import { useEffect } from "react"
import Lenis from "lenis"
import { playScrollTick } from "../utils/sound"

let lenisInstance: Lenis | null = null

export function useLenis() {
  useEffect(() => {
    let lastScrollY = window.scrollY
    const onNativeScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - lastScrollY) >= 22) {
        lastScrollY = y
        playScrollTick()
      }
    }
    window.addEventListener("scroll", onNativeScroll, { passive: true })

    const isTouch = window.matchMedia("(pointer: coarse)").matches
    if (isTouch) {
      return () => {
        window.removeEventListener("scroll", onNativeScroll)
      }
    }

    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, lerp: 0.09 })
    lenisInstance = lenis
    let rafId = 0
    const raf = (t: number) => {
      lenis.raf(t)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      window.removeEventListener("scroll", onNativeScroll)
      cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])
}

export function scrollToSection(id: string, offset = -72) {
  const target = document.getElementById(id)
  if (!target) return
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset, duration: 1.0 })
  } else {
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY + offset)
    if (typeof window.scrollTo === "function") {
      window.scrollTo({ top, behavior: "smooth" })
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }
}

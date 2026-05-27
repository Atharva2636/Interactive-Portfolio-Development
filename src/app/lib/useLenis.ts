import { useEffect, useState } from "react"
import Lenis from "lenis"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

export function useLenis() {
  const [scrollY, setScrollY] = useState(0)
  const [velocity, setVelocity] = useState(0)
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.4, smoothWheel: true, lerp: 0.08 })
    lenis.on("scroll", ({ scroll, velocity }: any) => {
      setScrollY(scroll)
      setVelocity(velocity)
      ScrollTrigger.update()
    })
    const raf = (t: number) => {
      lenis.raf(t)
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)
    return () => {
      lenis.destroy()
    }
  }, [])
  return { scrollY, velocity }
}

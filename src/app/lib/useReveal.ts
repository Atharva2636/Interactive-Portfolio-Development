import { useEffect } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

export function useReveal(scope: React.RefObject<HTMLElement>) {
  useEffect(() => {
    if (!scope.current) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const mode = el.dataset.reveal || "up"
        const split = el.dataset.split === "true"
        if (split) {
          const text = el.textContent || ""
          el.innerHTML = text
            .split(" ")
            .map((w) => `<span class="inline-block overflow-hidden align-top"><span class="inline-block translate-y-full will-change-transform" data-word>${w}&nbsp;</span></span>`)
            .join("")
          gsap.to(el.querySelectorAll("[data-word]"), {
            y: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.04,
            scrollTrigger: { trigger: el, start: "top 85%" },
          })
        } else {
          gsap.from(el, {
            y: mode === "up" ? 60 : 0,
            x: mode === "left" ? 60 : mode === "right" ? -60 : 0,
            opacity: 0,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 88%" },
          })
        }
      })
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const depth = parseFloat(el.dataset.parallax || "0.2")
        gsap.to(el, {
          yPercent: -20 * depth * 5,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 },
        })
      })
    }, scope)
    return () => ctx.revert()
  }, [scope])
}

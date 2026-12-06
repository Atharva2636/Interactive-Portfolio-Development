import { useEffect, useRef, useState } from "react"

/**
 * Tracks whether a ref element is near/inside the viewport AND the tab is visible.
 * Exposes both React state and a mutable ref so requestAnimationFrame loops can
 * pause immediately when off-screen without stale closures.
 */
export function useInViewActive<T extends HTMLElement>(rootMargin = "100px 0px") {
  const ref = useRef<T>(null!)
  const activeRef = useRef(true)
  const [active, setActive] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let inView = true
    let tabVisible = document.visibilityState !== "hidden"

    const sync = () => {
      const next = inView && tabVisible
      activeRef.current = next
      setActive(next)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting
        }
        sync()
      },
      { rootMargin, threshold: 0.01 }
    )
    io.observe(el)

    const onVis = () => {
      tabVisible = document.visibilityState !== "hidden"
      sync()
    }
    document.addEventListener("visibilitychange", onVis)

    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [rootMargin])

  return { ref, active, activeRef }
}

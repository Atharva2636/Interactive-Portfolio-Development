import { useEffect, useRef, useState } from "react"

export function Cursor() {
  const ring = useRef<HTMLDivElement>(null!)
  const dot = useRef<HTMLDivElement>(null!)
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [mode, setMode] = useState<"idle" | "text" | "project" | "link" | "drag">("idle")
  const pos = useRef({ x: -200, y: -200 })
  const tgt = useRef({ x: -200, y: -200 })

  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 1024px) and (pointer: fine) and (hover: hover)")
    const mqCoarse = window.matchMedia("(pointer: coarse)")

    const sync = () => {
      const ok = window.innerWidth >= 1024 && mqDesktop.matches && !mqCoarse.matches
      setEnabled(ok)
      if (!ok) setVisible(false)
      document.documentElement.classList.toggle("has-custom-cursor", ok)
    }

    sync()
    mqDesktop.addEventListener("change", sync)
    mqCoarse.addEventListener("change", sync)
    window.addEventListener("resize", sync, { passive: true })

    return () => {
      mqDesktop.removeEventListener("change", sync)
      mqCoarse.removeEventListener("change", sync)
      window.removeEventListener("resize", sync)
      document.documentElement.classList.remove("has-custom-cursor")
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      tgt.current.x = e.clientX
      tgt.current.y = e.clientY
      if (!visible) {
        pos.current.x = e.clientX
        pos.current.y = e.clientY
        setVisible(true)
      }
      const m = (e.target as HTMLElement)?.closest?.("[data-cursor]") as HTMLElement | null
      setMode((m?.dataset?.cursor as any) || "idle")
    }
    const hide = () => setVisible(false)
    window.addEventListener("pointermove", move, { passive: true })
    document.addEventListener("mouseleave", hide)

    let raf = 0
    const loop = () => {
      pos.current.x += (tgt.current.x - pos.current.x) * 0.22
      pos.current.y += (tgt.current.y - pos.current.y) * 0.22
      if (ring.current) {
        ring.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) translate(-50%, -50%)`
      }
      if (dot.current) {
        dot.current.style.transform = `translate(${tgt.current.x}px, ${tgt.current.y}px) translate(-50%, -50%)`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      window.removeEventListener("pointermove", move)
      document.removeEventListener("mouseleave", hide)
      cancelAnimationFrame(raf)
    }
  }, [enabled, visible])

  if (!enabled || !visible) return null

  const scale = mode === "project" ? 2.2 : mode === "text" ? 1.55 : mode === "link" ? 1.25 : mode === "drag" ? 1.9 : 1
  return (
    <>
      <div
        ref={ring}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[10100] rounded-full transition-[width,height] duration-200 ease-out"
        style={{
          width: `${28 * scale}px`,
          height: `${28 * scale}px`,
          border: "1.5px solid #ffffff",
          mixBlendMode: "difference",
        }}
      />
      <div
        ref={dot}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[10100] w-1.5 h-1.5 rounded-full bg-white mix-blend-difference"
      />
    </>
  )
}

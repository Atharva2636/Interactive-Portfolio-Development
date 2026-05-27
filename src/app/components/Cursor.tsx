import { useEffect, useRef, useState } from "react"

export function Cursor() {
  const ring = useRef<HTMLDivElement>(null!)
  const dot = useRef<HTMLDivElement>(null!)
  const [mode, setMode] = useState<"idle" | "text" | "project" | "link" | "drag">("idle")
  const pos = useRef({ x: 0, y: 0 })
  const tgt = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const move = (e: PointerEvent) => {
      tgt.current.x = e.clientX
      tgt.current.y = e.clientY
      const m = (e.target as HTMLElement)?.closest?.("[data-cursor]") as HTMLElement | null
      setMode((m?.dataset?.cursor as any) || "idle")
    }
    window.addEventListener("pointermove", move)
    let raf = 0
    const loop = () => {
      pos.current.x += (tgt.current.x - pos.current.x) * 0.2
      pos.current.y += (tgt.current.y - pos.current.y) * 0.2
      if (ring.current) ring.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) translate(-50%, -50%)`
      if (dot.current) dot.current.style.transform = `translate(${tgt.current.x}px, ${tgt.current.y}px) translate(-50%, -50%)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      window.removeEventListener("pointermove", move)
      cancelAnimationFrame(raf)
    }
  }, [])
  const scale = mode === "project" ? 2.6 : mode === "text" ? 1.7 : mode === "link" ? 1.3 : mode === "drag" ? 2.2 : 1
  return (
    <>
      <div ref={ring} className="fixed top-0 left-0 pointer-events-none z-[9999] rounded-full transition-[width,height] duration-300 ease-out" style={{ width: `${32 * scale}px`, height: `${32 * scale}px`, border: "1.5px solid #fff", mixBlendMode: "difference" }} />
      <div ref={dot} className="fixed top-0 left-0 pointer-events-none z-[9999] w-1.5 h-1.5 rounded-full bg-white mix-blend-difference" />
    </>
  )
}

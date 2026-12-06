import { useEffect, useRef } from "react"
import { useInViewActive } from "../lib/useInViewActive"
import { playStringPluck } from "../utils/sound"

export function PluckableString({
  bg = "#0D0D10",
  strokeColor = "#F59E0B",
  idleColor = "rgba(245, 158, 11, 0.28)",
}: {
  bg?: string
  strokeColor?: string
  idleColor?: string
}) {
  const { ref: wrapRef, active, activeRef } = useInViewActive<HTMLDivElement>("60px 0px")
  const canvasRef = useRef<HTMLCanvasElement>(null!)

  const simRef = useRef({
    w: 1200,
    h: 44,
    amp: 0,
    vel: 0,
    pluckX: 0.5, // normalized 0..1
    phase: 0,
    hoverX: -1,
    lastY: null as number | null,
  })

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect()
      const w = Math.max(300, Math.round(rect.width))
      const h = 44
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      simRef.current.w = w
      simRef.current.h = h
    }

    syncSize()
    const ro = new ResizeObserver(syncSize)
    ro.observe(wrap)

    let raf = 0
    let lastTime = performance.now()

    const render = (now: number) => {
      if (!activeRef.current) return
      const dt = Math.max(0.4, Math.min((now - lastTime) / 16.667, 2.0))
      lastTime = now

      const sim = simRef.current
      const { w, h } = sim
      const midY = h / 2

      // Damped harmonic oscillator
      const spring = -0.22 * sim.amp
      sim.vel = (sim.vel + spring * dt) * Math.pow(0.92, dt)
      sim.amp += sim.vel * dt
      sim.phase += 0.42 * dt

      const isSettled = Math.abs(sim.amp) < 0.08 && Math.abs(sim.vel) < 0.08
      if (isSettled) {
        sim.amp = 0
        sim.vel = 0
      }

      const ctx = canvas.getContext("2d")
      if (ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, w, h)

        // End anchor pins
        ctx.fillStyle = strokeColor
        ctx.globalAlpha = 0.55
        ctx.beginPath()
        ctx.arc(8, midY, 2.5, 0, Math.PI * 2)
        ctx.arc(w - 8, midY, 2.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1

        // String path
        ctx.beginPath()
        const segments = 48
        const peakX = sim.pluckX * w
        for (let i = 0; i <= segments; i++) {
          const u = i / segments
          const x = u * w
          const envelope = Math.sin(Math.PI * u)
          // Localize initial pluck asymmetry slightly toward pluckX
          const skew = 1 - Math.abs(u - sim.pluckX) * 0.35
          const harmonic2 = Math.sin(Math.PI * 2 * u) * 0.18 * Math.cos(sim.phase * 1.7)
          const y = midY + (sim.amp * envelope * skew + sim.amp * harmonic2)
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }

        // Glow when vibrating
        if (Math.abs(sim.amp) > 0.3) {
          ctx.save()
          ctx.strokeStyle = strokeColor
          ctx.globalAlpha = Math.min(0.45, Math.abs(sim.amp) * 0.03)
          ctx.lineWidth = 5
          ctx.stroke()
          ctx.restore()
        }

        ctx.strokeStyle = Math.abs(sim.amp) > 0.25 ? strokeColor : idleColor
        ctx.lineWidth = Math.abs(sim.amp) > 0.25 ? 1.75 : 1.1
        ctx.stroke()

        // Subtle pluck point indicator on hover
        if (sim.hoverX >= 0 && sim.hoverX <= w && Math.abs(sim.amp) > 0.5) {
          ctx.fillStyle = strokeColor
          ctx.beginPath()
          ctx.arc(peakX, midY + sim.amp * 0.85, 2.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      if (!isSettled || activeRef.current) {
        raf = requestAnimationFrame(render)
      }
    }

    if (active) {
      lastTime = performance.now()
      raf = requestAnimationFrame(render)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [active, activeRef, idleColor, strokeColor])

  const pluck = (clientX: number, impulse: number) => {
    const rect = wrapRef.current.getBoundingClientRect()
    const u = Math.max(0.08, Math.min(0.92, (clientX - rect.left) / rect.width))
    simRef.current.pluckX = u
    simRef.current.hoverX = clientX - rect.left
    simRef.current.vel += impulse
    simRef.current.amp = Math.max(-16, Math.min(16, simRef.current.amp + impulse * 0.6))
    playStringPluck(Math.min(1.3, Math.abs(impulse) / 8))
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = wrapRef.current.getBoundingClientRect()
    const relY = e.clientY - rect.top
    const midY = rect.height / 2
    simRef.current.hoverX = e.clientX - rect.left

    if (simRef.current.lastY !== null) {
      const crossed =
        (simRef.current.lastY < midY && relY >= midY) ||
        (simRef.current.lastY > midY && relY <= midY)
      if (crossed) {
        const dir = relY >= midY ? 1 : -1
        const speed = Math.min(14, Math.max(5, Math.abs(relY - simRef.current.lastY)))
        pluck(e.clientX, dir * speed * 0.65)
      }
    }
    simRef.current.lastY = relY
  }

  const onPointerLeave = () => {
    simRef.current.lastY = null
    simRef.current.hoverX = -1
  }

  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    pluck(e.clientX, (Math.random() > 0.5 ? 1 : -1) * 9)
  }

  return (
    <div
      ref={wrapRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onClick={onClick}
      role="separator"
      aria-label="Interactive metallic string divider"
      data-cursor="link"
      className="relative w-full h-[44px] flex items-center cursor-pointer select-none overflow-hidden"
      style={{ backgroundColor: bg }}
    >
      <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
    </div>
  )
}

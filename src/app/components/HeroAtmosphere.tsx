import { useEffect, useRef } from "react"
import { useGyro } from "../lib/useGyro"
import { useInViewActive } from "../lib/useInViewActive"

interface FerroParticle {
  x: number
  y: number
  vx: number
  vy: number
  baseX: number
  baseY: number
  size: number
  hue: "gold" | "amber" | "crimson"
  phase: number
}

export function HeroAtmosphere() {
  const { ref: wrapRef, active, activeRef } = useInViewActive<HTMLDivElement>("100px 0px")
  const canvasRef = useRef<HTMLCanvasElement>(null!)
  const { gyroRef } = useGyro()

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    let w = 1440
    let h = 900
    const pointer = { x: 0.65, y: 0.45, tx: 0.65, ty: 0.45, active: false }
    let scrollFactor = 0
    let particles: FerroParticle[] = []

    const seedParticles = (width: number, height: number) => {
      const isMobile = width < 768
      const count = isMobile ? 70 : 140
      const next: FerroParticle[] = []
      for (let i = 0; i < count; i++) {
        // Cluster particles organically along diagonal studio stream & around portrait zone
        const u = Math.random()
        const v = Math.random()
        const bx = u * width
        const by = v * height
        const r = Math.random()
        next.push({
          x: bx,
          y: by,
          vx: 0,
          vy: 0,
          baseX: bx,
          baseY: by,
          size: isMobile ? 1.1 + r * 1.8 : 1.3 + r * 2.1,
          hue: r > 0.85 ? "crimson" : r > 0.4 ? "gold" : "amber",
          phase: Math.random() * Math.PI * 2,
        })
      }
      particles = next
    }

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect()
      w = Math.max(320, Math.round(rect.width))
      h = Math.max(480, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      seedParticles(w, h)
    }

    syncSize()
    const ro = new ResizeObserver(syncSize)
    ro.observe(wrap)

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      pointer.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
      pointer.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
      pointer.active = true
    }

    const onLeave = () => {
      pointer.active = false
    }

    const onScroll = () => {
      scrollFactor = Math.min(1.5, window.scrollY / Math.max(window.innerHeight, 600))
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerleave", onLeave)
    window.addEventListener("scroll", onScroll, { passive: true })

    let raf = 0
    const start = performance.now()
    let lastTime = start

    const render = (now: number) => {
      if (!activeRef.current) return
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      const t = (now - start) * 0.001
      const dt = Math.max(0.4, Math.min((now - lastTime) / 16.667, 2.0))
      lastTime = now

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (gyroRef.current.active) {
        pointer.tx = 0.5 + (gyroRef.current.gamma / 45) * 0.35
        pointer.ty = 0.45 + (gyroRef.current.beta / 45) * 0.25
        pointer.active = true
      }

      pointer.x += (pointer.tx - pointer.x) * 0.06
      pointer.y += (pointer.ty - pointer.y) * 0.06

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = "#0D0D10"
      ctx.fillRect(0, 0, w, h)

      const isMobile = w < 768

      // 1. Volumetric Studio Light Beams (slow-sweeping warm amber & subtle crimson cones)
      const beamSweep = Math.sin(t * 0.28) * (w * 0.08)
      const beamOriginX = w * (isMobile ? 0.85 : 0.82) + beamSweep
      const beamOriginY = -h * 0.15

      ctx.save()
      ctx.beginPath()
      ctx.moveTo(beamOriginX - w * 0.1, beamOriginY)
      ctx.lineTo(beamOriginX + w * 0.18, beamOriginY)
      ctx.lineTo(w * (isMobile ? 0.1 : 0.28), h * 1.1)
      ctx.lineTo(w * (isMobile ? -0.35 : -0.1), h * 1.1)
      ctx.closePath()
      const gBeam1 = ctx.createLinearGradient(beamOriginX, 0, w * 0.3, h)
      gBeam1.addColorStop(0, "rgba(245, 158, 11, 0.16)")
      gBeam1.addColorStop(0.55, "rgba(217, 119, 6, 0.06)")
      gBeam1.addColorStop(1, "rgba(13, 13, 16, 0)")
      ctx.fillStyle = gBeam1
      ctx.fill()

      // Subtle crimson cross-beam
      ctx.beginPath()
      const cOriginX = w * 0.15 - beamSweep * 0.6
      ctx.moveTo(cOriginX - w * 0.08, -h * 0.1)
      ctx.lineTo(cOriginX + w * 0.14, -h * 0.1)
      ctx.lineTo(w * 0.92, h * 1.1)
      ctx.lineTo(w * 0.45, h * 1.1)
      ctx.closePath()
      const gBeam2 = ctx.createLinearGradient(cOriginX, 0, w * 0.75, h)
      gBeam2.addColorStop(0, "rgba(220, 38, 38, 0.10)")
      gBeam2.addColorStop(0.6, "rgba(153, 27, 27, 0.04)")
      gBeam2.addColorStop(1, "rgba(13, 13, 16, 0)")
      ctx.fillStyle = gBeam2
      ctx.fill()
      ctx.restore()

      // 2. Warm ambient focal glow behind portrait
      const px = pointer.x * w
      const py = pointer.y * h
      const glowX = w * (isMobile ? 0.5 : 0.73) + (pointer.x - 0.5) * 40
      const glowY = h * (isMobile ? 0.42 : 0.48) + scrollFactor * 28
      const gGlow = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, Math.max(w, h) * 0.48)
      gGlow.addColorStop(0, "rgba(217, 119, 6, 0.22)")
      gGlow.addColorStop(0.5, "rgba(245, 158, 11, 0.06)")
      gGlow.addColorStop(1, "rgba(13, 13, 16, 0)")
      ctx.fillStyle = gGlow
      ctx.fillRect(0, 0, w, h)

      // 3. Ultra-fine architectural grid
      const step = isMobile ? 46 : 60
      ctx.strokeStyle = "rgba(248, 247, 244, 0.035)"
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = 0; x <= w; x += step) {
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
      }
      for (let y = 0; y <= h; y += step) {
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
      }
      ctx.stroke()

      // 4. Liquid-Gold Ferrofluid Particles (swirling & parting organically around pointer/gyro)
      const repelRadius = isMobile ? 105 : 155
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        // Organic magnetic swirl force
        const swirlAngle = Math.sin(p.baseX * 0.004 + t * 0.55) + Math.cos(p.baseY * 0.004 - t * 0.45)
        const targetX = p.baseX + Math.cos(swirlAngle + p.phase) * 18
        const targetY = p.baseY + Math.sin(swirlAngle + p.phase) * 14 + scrollFactor * 16

        // Spring back toward fluid field position
        p.vx += (targetX - p.x) * 0.015 * dt
        p.vy += (targetY - p.y) * 0.015 * dt

        // Ferrofluid parting / tangential swirl around cursor or touch/gyro point
        if (pointer.active) {
          const dx = p.x - px
          const dy = p.y - py
          const dist = Math.hypot(dx, dy)
          if (dist < repelRadius && dist > 0.5) {
            const strength = (1 - dist / repelRadius)
            // Radial part + subtle magnetic vortex swirl
            p.vx += ((dx / dist) * 1.4 - (dy / dist) * 0.85) * strength * dt
            p.vy += ((dy / dist) * 1.4 + (dx / dist) * 0.85) * strength * dt
          }
        }

        p.vx *= Math.pow(0.9, dt)
        p.vy *= Math.pow(0.9, dt)
        p.x += p.vx * dt
        p.y += p.vy * dt

        const speed = Math.hypot(p.vx, p.vy)
        const alpha = Math.min(0.92, 0.34 + speed * 0.14)

        ctx.fillStyle =
          p.hue === "crimson"
            ? `rgba(225, 29, 72, ${alpha.toFixed(2)})`
            : p.hue === "gold"
            ? `rgba(251, 191, 36, ${alpha.toFixed(2)})`
            : `rgba(217, 119, 6, ${alpha.toFixed(2)})`

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(render)
    }

    if (active) {
      lastTime = performance.now()
      raf = requestAnimationFrame(render)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("scroll", onScroll)
    }
  }, [active, activeRef, gyroRef, wrapRef])

  return (
    <div ref={wrapRef} aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div
        className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence baseFrequency='0.85' numOctaves='2'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
        }}
      />
    </div>
  )
}

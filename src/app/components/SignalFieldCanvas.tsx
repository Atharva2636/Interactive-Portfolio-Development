import { forwardRef, useEffect, useImperativeHandle, useRef } from "react"
import { useGyro } from "../lib/useGyro"

export interface SignalFieldHandle {
  triggerPulse: (clientX?: number, clientY?: number, accent?: "amber" | "crimson" | "emerald") => void
}

interface SignalPulse {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  color: string
  speed: number
}

interface MicroNode {
  nx: number
  ny: number
  size: number
  phase: number
  hue: "amber" | "gold" | "crimson" | "steel"
}

const ACCENT_RGB: Record<"amber" | "crimson" | "emerald", string> = {
  amber: "245, 158, 11",
  crimson: "220, 38, 38",
  emerald: "16, 185, 129",
}

/**
 * Full-bleed high-DPI architectural sonar & gravity node field for Contact.
 * Pauses its RAF loop automatically when off-screen via `active` / `activeRef`.
 */
export const SignalFieldCanvas = forwardRef<
  SignalFieldHandle,
  {
    active: boolean
    activeRef: React.MutableRefObject<boolean>
  }
>(function SignalFieldCanvas({ active, activeRef }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { gyroRef, requestOnGesture } = useGyro()
  const pointerRef = useRef({
    x: -9999,
    y: -9999,
    inside: false,
    smoothX: -9999,
    smoothY: -9999,
  })
  const pulsesRef = useRef<SignalPulse[]>([])
  const nodesRef = useRef<MicroNode[]>([])

  useImperativeHandle(
    ref,
    () => ({
      triggerPulse(clientX, clientY, accent = "amber") {
        const canvas = canvasRef.current
        if (!canvas) return
        const rect = canvas.getBoundingClientRect()
        const w = Math.max(1, rect.width)
        const h = Math.max(1, rect.height)
        const isDesktop = w >= 768
        const defaultX = isDesktop ? w * 0.76 : w * 0.74
        const defaultY = isDesktop ? h * 0.42 : h * 0.24
        const x = typeof clientX === "number" ? clientX - rect.left : defaultX
        const y = typeof clientY === "number" ? clientY - rect.top : defaultY

        pulsesRef.current.push({
          x,
          y,
          radius: 8,
          maxRadius: Math.max(w, h) * 0.72,
          alpha: 0.9,
          color: ACCENT_RGB[accent],
          speed: isDesktop ? 5.6 : 4.2,
        })
        if (pulsesRef.current.length > 8) {
          pulsesRef.current.shift()
        }
      },
    }),
    []
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    let cw = 0
    let ch = 0
    let dpr = 1

    const seedNodes = (width: number) => {
      const mobile = width < 768
      const cols = mobile ? 9 : 14
      const rows = mobile ? 7 : 8
      const nodes: MicroNode[] = []
      const hues: MicroNode["hue"][] = ["amber", "gold", "crimson", "steel"]
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const jitterX = Math.sin(r * 13.7 + c * 7.3) * 0.025
          const jitterY = Math.cos(c * 11.1 + r * 5.9) * 0.025
          nodes.push({
            nx: (c + 0.5) / cols + jitterX,
            ny: (r + 0.5) / rows + jitterY,
            size: ((r + c) % 3 === 0 ? 2.1 : 1.4),
            phase: (r * 0.65 + c * 0.42) % (Math.PI * 2),
            hue: hues[(r * cols + c) % hues.length],
          })
        }
      }
      nodesRef.current = nodes
    }

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      cw = Math.max(1, Math.floor(rect.width))
      ch = Math.max(1, Math.floor(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(cw * dpr)
      canvas.height = Math.floor(ch * dpr)
      canvas.style.width = `${cw}px`
      canvas.style.height = `${ch}px`
      seedNodes(cw)
    }

    resize()
    const ro = new ResizeObserver(resize)
    if (canvas.parentElement) ro.observe(canvas.parentElement)

    const parent = canvas.parentElement
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointerRef.current.x = e.clientX - rect.left
      pointerRef.current.y = e.clientY - rect.top
      pointerRef.current.inside = true
      if (pointerRef.current.smoothX < -5000) {
        pointerRef.current.smoothX = pointerRef.current.x
        pointerRef.current.smoothY = pointerRef.current.y
      }
    }

    const onPointerLeave = () => {
      pointerRef.current.inside = false
    }

    const onPointerDown = (e: PointerEvent) => {
      requestOnGesture()
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      pointerRef.current.x = x
      pointerRef.current.y = y
      pointerRef.current.smoothX = x
      pointerRef.current.smoothY = y
      pointerRef.current.inside = true
      pulsesRef.current.push({
        x,
        y,
        radius: 6,
        maxRadius: Math.max(cw, ch) * 0.68,
        alpha: 0.85,
        color: ACCENT_RGB.amber,
        speed: cw >= 768 ? 5.2 : 4.0,
      })
      if (pulsesRef.current.length > 8) {
        pulsesRef.current.shift()
      }
    }

    parent?.addEventListener("pointermove", onPointerMove, { passive: true })
    parent?.addEventListener("pointerleave", onPointerLeave, { passive: true })
    parent?.addEventListener("pointerdown", onPointerDown, { passive: true })

    let raf = 0
    const startTime = performance.now()
    let lastTime = startTime
    let nextAmbientPulse = 1.6

    const render = (now: number) => {
      if (!activeRef.current) return
      const dt = Math.max(0.5, Math.min((now - lastTime) / 16.667, 2.0))
      lastTime = now
      const t = (now - startTime) * 0.001

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw, ch)

      const isDesktop = cw >= 768
      const gyro = gyroRef.current
      const gyroShiftX = gyro.active ? gyro.gamma * 1.4 : 0
      const gyroShiftY = gyro.active ? gyro.beta * 0.8 : 0

      // Smooth pointer tracking
      const ptr = pointerRef.current
      if (ptr.inside) {
        ptr.smoothX += (ptr.x - ptr.smoothX) * 0.14 * dt
        ptr.smoothY += (ptr.y - ptr.smoothY) * 0.14 * dt
      } else {
        const restX = (isDesktop ? cw * 0.77 : cw * 0.76) + Math.cos(t * 0.45) * 28 + gyroShiftX
        const restY = (isDesktop ? ch * 0.36 : ch * 0.2) + Math.sin(t * 0.55) * 22 + gyroShiftY
        if (ptr.smoothX < -5000) {
          ptr.smoothX = restX
          ptr.smoothY = restY
        } else {
          ptr.smoothX += (restX - ptr.smoothX) * 0.04 * dt
          ptr.smoothY += (restY - ptr.smoothY) * 0.04 * dt
        }
      }

      // Beacon origin anchored visually on the right half so text on left reads crisply
      const beaconX = (isDesktop ? cw * 0.77 : cw * 0.78) + gyroShiftX * 0.5
      const beaconY = (isDesktop ? ch * 0.37 : ch * 0.2) + gyroShiftY * 0.4
      const pullX = ptr.inside ? (ptr.smoothX - beaconX) * 0.08 : 0
      const pullY = ptr.inside ? (ptr.smoothY - beaconY) * 0.08 : 0
      const cx = beaconX + pullX
      const cy = beaconY + pullY

      // Soft obsidian volumetric sonar backdrop behind beacon
      const maxRingR = isDesktop ? Math.min(cw * 0.34, 420) : Math.min(cw * 0.55, 220)
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxRingR * 1.15)
      glow.addColorStop(0, "rgba(245, 158, 11, 0.20)")
      glow.addColorStop(0.42, "rgba(220, 38, 38, 0.09)")
      glow.addColorStop(1, "rgba(13, 13, 16, 0)")
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, cw, ch)

      // Ambient automatic sonar ping every ~2.8s
      if (t > nextAmbientPulse) {
        nextAmbientPulse = t + 2.8
        pulsesRef.current.push({
          x: cx,
          y: cy,
          radius: 10,
          maxRadius: maxRingR * 1.45,
          alpha: 0.48,
          color: Math.floor(t) % 2 === 0 ? ACCENT_RGB.amber : ACCENT_RGB.crimson,
          speed: isDesktop ? 2.6 : 1.9,
        })
        if (pulsesRef.current.length > 8) pulsesRef.current.shift()
      }

      // Concentric architectural sonar rings + subtle calibrated crosshairs
      const ringCount = isDesktop ? 5 : 4
      for (let i = 1; i <= ringCount; i++) {
        const baseR = (maxRingR / ringCount) * i
        const breathe = Math.sin(t * 1.15 - i * 0.75) * 4.5
        const r = Math.max(12, baseR + breathe)
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        const isOuter = i === ringCount
        ctx.strokeStyle =
          i % 2 === 1
            ? `rgba(245, 158, 11, ${isOuter ? 0.14 : 0.22 - i * 0.02})`
            : `rgba(220, 38, 38, ${0.18 - i * 0.02})`
        ctx.lineWidth = i === 2 ? 1.4 : 1
        if (i % 2 === 0) {
          ctx.setLineDash([4, 8])
        } else {
          ctx.setLineDash([])
        }
        ctx.stroke()
      }
      ctx.setLineDash([])

      // Slowly rotating radar sweep wedge
      const sweepAngle = t * 0.55
      const sweepSpan = 0.72
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, maxRingR, sweepAngle - sweepSpan, sweepAngle)
      ctx.closePath()
      const sweepGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxRingR)
      sweepGrad.addColorStop(0, "rgba(245, 158, 11, 0.22)")
      sweepGrad.addColorStop(0.6, "rgba(245, 158, 11, 0.07)")
      sweepGrad.addColorStop(1, "rgba(245, 158, 11, 0)")
      ctx.fillStyle = sweepGrad
      ctx.fill()

      // Fine crosshair axes centered on sonar core
      ctx.strokeStyle = "rgba(248, 247, 244, 0.08)"
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(cx - maxRingR * 0.92, cy)
      ctx.lineTo(cx + maxRingR * 0.92, cy)
      ctx.moveTo(cx, cy - maxRingR * 0.92)
      ctx.lineTo(cx, cy + maxRingR * 0.92)
      ctx.stroke()

      // Luminous core dot
      ctx.beginPath()
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2)
      ctx.fillStyle = "#F59E0B"
      ctx.fill()

      // Gravity-reactive metallic micro-nodes + crisp field lines near cursor/beacon
      const nodes = nodesRef.current
      const attractRadius = isDesktop ? 210 : 150
      const gx = ptr.smoothX
      const gy = ptr.smoothY

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const baseX = n.nx * cw
        const baseY = n.ny * ch
        const dx = gx - baseX
        const dy = gy - baseY
        const dist = Math.hypot(dx, dy)

        let px = baseX + Math.sin(t * 0.8 + n.phase) * 3.5
        let py = baseY + Math.cos(t * 0.7 + n.phase) * 3.5
        let boost = 0

        if (dist > 1 && dist < attractRadius) {
          const factor = (1 - dist / attractRadius) * (ptr.inside ? 22 : 11)
          px += (dx / dist) * factor
          py += (dy / dist) * factor
          boost = (1 - dist / attractRadius) * 0.45
        }

        // Momentary pulse excitation as shockwaves pass over micro-nodes
        for (let pIdx = 0; pIdx < pulsesRef.current.length; pIdx++) {
          const pulse = pulsesRef.current[pIdx]
          const pd = Math.hypot(px - pulse.x, py - pulse.y)
          const ringDist = Math.abs(pd - pulse.radius)
          if (ringDist < 36) {
            const wave = (1 - ringDist / 36) * pulse.alpha
            boost = Math.max(boost, wave * 0.7)
            if (pd > 1) {
              px += ((px - pulse.x) / pd) * wave * 7
              py += ((py - pulse.y) / pd) * wave * 7
            }
          }
        }

        const baseAlpha = 0.22 + 0.14 * Math.sin(t * 1.5 + n.phase) + boost
        if (boost > 0.22 && dist < attractRadius) {
          ctx.beginPath()
          ctx.moveTo(px, py)
          ctx.lineTo(gx, gy)
          ctx.strokeStyle = `rgba(245, 158, 11, ${(boost * 0.22).toFixed(3)})`
          ctx.lineWidth = 0.8
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(px, py, n.size + boost * 1.4, 0, Math.PI * 2)
        if (n.hue === "amber") {
          ctx.fillStyle = `rgba(245, 158, 11, ${Math.min(0.95, baseAlpha).toFixed(3)})`
        } else if (n.hue === "gold") {
          ctx.fillStyle = `rgba(253, 230, 138, ${Math.min(0.92, baseAlpha).toFixed(3)})`
        } else if (n.hue === "crimson") {
          ctx.fillStyle = `rgba(248, 113, 113, ${Math.min(0.88, baseAlpha).toFixed(3)})`
        } else {
          ctx.fillStyle = `rgba(226, 232, 240, ${Math.min(0.85, baseAlpha * 0.85).toFixed(3)})`
        }
        ctx.fill()
      }

      // Update & draw expanding shockwave rings
      for (let i = pulsesRef.current.length - 1; i >= 0; i--) {
        const pulse = pulsesRef.current[i]
        pulse.radius += pulse.speed * dt
        pulse.alpha *= Math.pow(0.968, dt)
        if (pulse.radius >= pulse.maxRadius || pulse.alpha <= 0.025) {
          pulsesRef.current.splice(i, 1)
          continue
        }
        ctx.beginPath()
        ctx.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(${pulse.color}, ${pulse.alpha.toFixed(3)})`
        ctx.lineWidth = 1.6
        ctx.stroke()

        if (pulse.radius > 16) {
          ctx.beginPath()
          ctx.arc(pulse.x, pulse.y, pulse.radius - 10, 0, Math.PI * 2)
          ctx.strokeStyle = `rgba(${pulse.color}, ${(pulse.alpha * 0.35).toFixed(3)})`
          ctx.lineWidth = 0.9
          ctx.stroke()
        }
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
      parent?.removeEventListener("pointermove", onPointerMove)
      parent?.removeEventListener("pointerleave", onPointerLeave)
      parent?.removeEventListener("pointerdown", onPointerDown)
    }
  }, [active, activeRef, gyroRef, requestOnGesture])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] w-full h-full"
    />
  )
})

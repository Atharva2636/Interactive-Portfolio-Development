import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import QRCode from "qrcode"
import { RotateCcw, Smartphone, Wind } from "lucide-react"
import { IDENTITY } from "../../data/portfolio"
import { useGyro } from "../../lib/useGyro"
import { useInViewActive } from "../../lib/useInViewActive"
import { ScrollHeaderParallax, WordReveal } from "../Reveal"
import { playClick, playIdPull, playMetalClink } from "../../utils/sound"
import { SplitFlapText } from "../SplitFlapText"
import { StudioSpotlight } from "../StudioSpotlight"

interface RopeNode {
  x: number
  y: number
  ox: number
  oy: number
}

const SEGMENTS = 9

function buildQrSvgData(url: string) {
  const qr = QRCode.create(url, { errorCorrectionLevel: "M" })
  const size = qr.modules.size
  const data = qr.modules.data
  const paths: string[] = []
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) {
        paths.push(`M${c},${r}h1v1h-1z`)
      }
    }
  }
  return { size, pathD: paths.join("") }
}

export function LanyardBadge() {
  const { ref: sectionRef, active, activeRef } = useInViewActive<HTMLElement>("100px 0px")
  const stageRef = useRef<HTMLDivElement>(null!)
  const canvasRef = useRef<HTMLCanvasElement>(null!)
  const cardRef = useRef<HTMLDivElement>(null!)
  const sheenRef = useRef<HTMLDivElement>(null!)
  const [dragging, setDragging] = useState(false)
  const { gyroRef, gyroActive, requestOnGesture } = useGyro()

  const qrSvg = useMemo(() => buildQrSvgData(IDENTITY.linkedin), [])

  const simRef = useRef({
    w: 560,
    h: 460,
    anchorX: 280,
    anchorY: 18,
    segLen: 18,
    nodes: [] as RopeNode[],
    drag: {
      active: false,
      pointerId: -1,
      startX: 0,
      startY: 0,
      moved: false,
      targetX: 280,
      targetY: 220,
      prevX: 280,
      prevY: 220,
      vx: 0,
      vy: 0,
    },
    angle: 0,
    angVel: 0,
    tiltX: 0,
    tiltY: 0,
  })

  const initRope = useCallback((w: number, h: number) => {
    const sim = simRef.current
    sim.w = w
    sim.h = h
    sim.anchorX = w / 2
    sim.anchorY = 18
    sim.segLen = w < 440 ? 13 : 18

    const nodes: RopeNode[] = []
    for (let i = 0; i < SEGMENTS; i++) {
      const x = sim.anchorX + i * 1.5
      const y = sim.anchorY + i * sim.segLen
      nodes.push({ x, y, ox: x - 0.6, oy: y })
    }
    sim.nodes = nodes
    sim.angle = 0.03
    sim.angVel = 0
  }, [])

  const flickBadge = useCallback((dir = 1) => {
    const sim = simRef.current
    const last = sim.nodes[sim.nodes.length - 1]
    const prev = sim.nodes[sim.nodes.length - 2]
    if (!last || !prev) return
    const impulse = (sim.w < 440 ? 14 : 20) * dir
    last.ox = last.x - impulse
    last.oy = last.y + 3
    prev.ox = prev.x - impulse * 0.6
    sim.angVel += 0.11 * dir
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return

    const syncSize = () => {
      const rect = stage.getBoundingClientRect()
      const w = Math.max(280, Math.round(rect.width))
      const h = Math.max(410, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`

      if (simRef.current.nodes.length === 0) {
        initRope(w, h)
        flickBadge(1)
      } else {
        simRef.current.w = w
        simRef.current.h = h
        simRef.current.anchorX = w / 2
      }
    }

    syncSize()
    const ro = new ResizeObserver(syncSize)
    ro.observe(stage)

    let raf = 0
    const start = performance.now()
    let lastTime = start

    const step = (now: number) => {
      if (!activeRef.current) return
      const sim = simRef.current
      const gyro = gyroRef.current
      const t = (now - start) * 0.001
      const dt = Math.max(0.4, Math.min((now - lastTime) / 16.667, 2.0))
      lastTime = now

      const { nodes, anchorX, anchorY, segLen, drag, w, h } = sim

      if (nodes.length > 0) {
        const damping = Math.pow(0.988, dt)
        const gravY = 0.36 * dt * dt
        const gyroGravX = gyro.active ? Math.sin((gyro.gamma * Math.PI) / 180) * 0.48 * dt * dt : 0

        for (let i = 1; i < nodes.length; i++) {
          const n = nodes[i]
          const vx = (n.x - n.ox) * damping
          const vy = (n.y - n.oy) * damping
          n.ox = n.x
          n.oy = n.y
          const breeze = gyro.active ? 0 : Math.sin(t * 1.15 + i * 0.22) * 0.024 * dt * dt
          n.x += vx + breeze + gyroGravX
          n.y += vy + gravY
        }

        const last = nodes[nodes.length - 1]
        if (drag.active) {
          const clampedX = Math.max(105, Math.min(w - 105, drag.targetX))
          const clampedY = Math.max(70, Math.min(h - 150, drag.targetY))
          last.x += (clampedX - last.x) * 0.45
          last.y += (clampedY - last.y) * 0.45
          last.ox = last.x - drag.vx * 0.35
          last.oy = last.y - drag.vy * 0.35
        }

        for (let iter = 0; iter < 14; iter++) {
          nodes[0].x = anchorX
          nodes[0].y = anchorY

          for (let i = 0; i < nodes.length - 1; i++) {
            const a = nodes[i]
            const b = nodes[i + 1]
            const dx = b.x - a.x
            const dy = b.y - a.y
            const dist = Math.hypot(dx, dy) || 0.0001
            const diff = (dist - segLen) / dist
            if (i === 0) {
              b.x -= dx * diff
              b.y -= dy * diff
            } else {
              a.x += dx * diff * 0.5
              a.y += dy * diff * 0.5
              b.x -= dx * diff * 0.5
              b.y -= dy * diff * 0.5
            }
          }
        }

        const neck = nodes[nodes.length - 2]
        const tip = nodes[nodes.length - 1]
        const cordAngle = Math.atan2(tip.x - neck.x, Math.max(12, tip.y - neck.y))
        const tipVx = (tip.x - tip.ox) / dt
        const tipVy = (tip.y - tip.oy) / dt

        const gyroAngleOffset = gyro.active ? -(gyro.gamma * Math.PI) / 180 * 0.25 : 0
        const targetAngle = Math.max(-0.52, Math.min(0.52, -cordAngle * 0.8 - tipVx * 0.012 + gyroAngleOffset))
        const springK = 0.11 * dt
        const angDamp = Math.pow(0.88, dt)
        sim.angVel = (sim.angVel + (targetAngle - sim.angle) * springK) * angDamp
        sim.angle += sim.angVel * dt

        const gyroTiltY = gyro.active ? gyro.gamma * 0.4 : 0
        const gyroTiltX = gyro.active ? -gyro.beta * 0.25 : 0
        const targetTiltY = Math.max(-22, Math.min(22, tipVx * 1.25 + gyroTiltY))
        const targetTiltX = Math.max(-16, Math.min(16, -tipVy * 0.9 + gyroTiltX))
        sim.tiltY += (targetTiltY - sim.tiltY) * 0.14 * dt
        sim.tiltX += (targetTiltX - sim.tiltX) * 0.14 * dt

        const ctx = canvas.getContext("2d")
        if (ctx) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2)
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          ctx.clearRect(0, 0, w, h)

          ctx.fillStyle = "#1E1D1B"
          ctx.strokeStyle = "rgba(248, 247, 244, 0.2)"
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.roundRect(anchorX - 26, 4, 52, 16, 8)
          ctx.fill()
          ctx.stroke()

          ctx.fillStyle = "#F59E0B"
          ctx.beginPath()
          ctx.arc(anchorX, 12, 3.2, 0, Math.PI * 2)
          ctx.fill()

          ctx.save()
          ctx.beginPath()
          ctx.moveTo(nodes[0].x, nodes[0].y)
          for (let i = 1; i < nodes.length - 1; i++) {
            const xc = (nodes[i].x + nodes[i + 1].x) * 0.5
            const yc = (nodes[i].y + nodes[i + 1].y) * 0.5
            ctx.quadraticCurveTo(nodes[i].x, nodes[i].y, xc, yc)
          }
          ctx.lineTo(tip.x, tip.y)
          ctx.strokeStyle = "rgba(0, 0, 0, 0.48)"
          ctx.lineWidth = 17
          ctx.lineCap = "round"
          ctx.stroke()
          ctx.restore()

          ctx.save()
          ctx.beginPath()
          ctx.moveTo(nodes[0].x, nodes[0].y)
          for (let i = 1; i < nodes.length - 1; i++) {
            const xc = (nodes[i].x + nodes[i + 1].x) * 0.5
            const yc = (nodes[i].y + nodes[i + 1].y) * 0.5
            ctx.quadraticCurveTo(nodes[i].x, nodes[i].y, xc, yc)
          }
          ctx.lineTo(tip.x, tip.y)
          ctx.strokeStyle = "#242220"
          ctx.lineWidth = 14
          ctx.lineCap = "round"
          ctx.stroke()

          ctx.setLineDash([7, 6])
          ctx.strokeStyle = "#F59E0B"
          ctx.lineWidth = 2.2
          ctx.stroke()
          ctx.restore()

          ctx.save()
          ctx.translate(tip.x, tip.y)
          ctx.rotate(sim.angle)
          ctx.fillStyle = "#D6D3CD"
          ctx.strokeStyle = "#57534E"
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.roundRect(-8, -6, 16, 17, 5)
          ctx.fill()
          ctx.stroke()
          ctx.fillStyle = "#0D0D10"
          ctx.beginPath()
          ctx.arc(0, 1, 2.4, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }

        if (cardRef.current) {
          cardRef.current.style.transform = `translate3d(${tip.x.toFixed(1)}px, ${(tip.y + 8).toFixed(1)}px, 0) translate(-50%, 0) perspective(1100px) rotateZ(${sim.angle.toFixed(4)}rad) rotateY(${sim.tiltY.toFixed(2)}deg) rotateX(${sim.tiltX.toFixed(2)}deg)`
        }

        if (sheenRef.current) {
          const deg = Math.round(115 + sim.angle * 95 + sim.tiltY * 1.8)
          const posPct = Math.round(50 + sim.tiltY * 1.6)
          sheenRef.current.style.background = `linear-gradient(${deg}deg, transparent ${posPct - 28}%, rgba(245, 158, 11, 0.18) ${posPct - 10}%, rgba(255, 255, 255, 0.22) ${posPct}%, rgba(220, 38, 38, 0.14) ${posPct + 10}%, transparent ${posPct + 28}%)`
        }
      }

      raf = requestAnimationFrame(step)
    }

    if (active) {
      lastTime = performance.now()
      raf = requestAnimationFrame(step)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [active, activeRef, flickBadge, gyroRef, initRope])

  const onCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    requestOnGesture()
    playIdPull()
    const stageRect = stageRef.current.getBoundingClientRect()
    e.currentTarget.setPointerCapture(e.pointerId)
    const x = e.clientX - stageRect.left
    const y = e.clientY - stageRect.top - 90
    simRef.current.drag = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      targetX: x,
      targetY: y,
      prevX: x,
      prevY: y,
      vx: 0,
      vy: 0,
    }
    setDragging(true)
  }

  const onCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = simRef.current.drag
    if (!drag.active || drag.pointerId !== e.pointerId) return
    if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 6) {
      drag.moved = true
    }
    const stageRect = stageRef.current.getBoundingClientRect()
    const x = e.clientX - stageRect.left
    const y = e.clientY - stageRect.top - 90
    drag.vx = Math.max(-32, Math.min(32, x - drag.prevX))
    drag.vy = Math.max(-32, Math.min(32, y - drag.prevY))
    drag.prevX = x
    drag.prevY = y
    drag.targetX = x
    drag.targetY = y
  }

  const onCardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = simRef.current.drag
    if (!drag.active) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {}
    const wasTap = !drag.moved
    drag.active = false
    setDragging(false)

    if (wasTap) {
      playMetalClink()
      const cardRect = e.currentTarget.getBoundingClientRect()
      const hitLeft = e.clientX < cardRect.left + cardRect.width / 2
      flickBadge(hitLeft ? 1 : -1)
    } else if (Math.hypot(drag.vx, drag.vy) > 6) {
      playIdPull()
    }
  }

  return (
    <section
      id="badge"
      ref={sectionRef}
      aria-label="Interactive Engineer Access Pass"
      className="relative bg-[#0D0D10] text-[#F8F7F4] py-12 md:py-16 overflow-hidden scroll-mt-[72px]"
    >
      <span id="pass" aria-hidden="true" className="absolute top-0 left-0 scroll-mt-[72px]" />
      <StudioSpotlight tint="rgba(217, 119, 6, 0.09)" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-5">
            <ScrollHeaderParallax>
              <div className="inline-flex items-center gap-2 font-[JetBrains_Mono] text-[11px] tracking-[0.18em] uppercase text-[#F59E0B]">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                <SplitFlapText text="INTERACTIVE PASS · VERLET" />
              </div>
            </ScrollHeaderParallax>

            <WordReveal
              text="Grab, tap, or tilt the pass."
              className="font-[Unbounded] leading-[0.96] tracking-[-0.03em] text-[#F8F7F4]"
              style={{ fontSize: "clamp(26px, 3.6vw, 48px)", fontWeight: 700 }}
            />

            <p className="text-[#A19E95] leading-relaxed text-sm sm:text-base max-w-md">
              Clamped-delta 60fps Verlet cord physics paired with a brushed-titanium credential pass. Drag, flick, or tap to impart momentum — and tilt your phone to swing it with live gyroscope input.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  requestOnGesture()
                  playMetalClink()
                  flickBadge(Math.random() > 0.5 ? 1 : -1)
                }}
                data-cursor="link"
                className="group relative overflow-hidden min-h-[44px] px-5 py-2.5 rounded-full bg-[#D97706] text-[#0D0D10] hover:bg-[#F59E0B] text-xs font-bold tracking-[0.06em] uppercase inline-flex items-center gap-2 transition-colors"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                />
                <Wind className="relative w-3.5 h-3.5" />
                <span className="relative">Flick Pass</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick()
                  initRope(simRef.current.w, simRef.current.h)
                  flickBadge(0.6)
                }}
                data-cursor="link"
                className="min-h-[44px] px-4 py-2.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#F59E0B]/60 text-xs font-medium tracking-[0.06em] uppercase inline-flex items-center gap-2 text-[#F8F7F4] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#A19E95]" />
                <span>Reset</span>
              </button>
              {gyroActive && (
                <span className="min-h-[44px] px-3 py-2 rounded-full border border-[#059669]/40 bg-[#059669]/15 font-[JetBrains_Mono] text-[10px] uppercase text-[#6EE7B7] inline-flex items-center gap-1.5">
                  <Smartphone className="w-3 h-3" />
                  Gyro Active
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div
              ref={stageRef}
              className="relative h-[430px] sm:h-[470px] rounded-[24px] border border-white/12 bg-[#151519] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.45)]"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 50% 0%, rgba(217, 119, 6, 0.16) 0%, transparent 58%), radial-gradient(circle at 80% 85%, rgba(220, 38, 38, 0.1) 0%, transparent 50%)",
              }}
            >
              <div className="pointer-events-none absolute bottom-3 left-4 font-[JetBrains_Mono] text-[10px] tracking-[0.14em] uppercase text-[#A19E95]">
                Drag or tap pass · Scan QR for LinkedIn
              </div>

              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none"
              />

              <div
                ref={cardRef}
                onPointerDown={onCardPointerDown}
                onPointerMove={onCardPointerMove}
                onPointerUp={onCardPointerUp}
                onPointerCancel={onCardPointerUp}
                data-cursor="drag"
                style={{ transformOrigin: "50% 0%", touchAction: "none" }}
                className={`absolute top-0 left-0 w-[244px] sm:w-[272px] rounded-[20px] border border-white/20 overflow-hidden select-none shadow-[0_28px_60px_rgba(0,0,0,0.65)] ${
                  dragging ? "cursor-grabbing" : "cursor-grab"
                }`}
              >
                <div
                  className="relative p-4 sm:p-5 text-[#F8F7F4]"
                  style={{
                    background:
                      "linear-gradient(155deg, #242321 0%, #17171B 55%, #101013 100%)",
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.06]"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 3px)",
                    }}
                  />

                  <div
                    ref={sheenRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 mix-blend-screen"
                  />

                  <div className="relative z-10 mx-auto w-11 h-2.5 rounded-full bg-[#0D0D10] border border-white/25 mb-3.5" />

                  <div className="relative z-10 pb-3.5 border-b border-white/12 space-y-1">
                    <div className="font-[Inter] text-base sm:text-lg font-bold tracking-tight leading-tight text-[#F8F7F4]">
                      {IDENTITY.name.toUpperCase()}
                    </div>
                    <div className="font-[Inter] text-xs font-medium text-[#F59E0B]">
                      {IDENTITY.title}
                    </div>
                  </div>

                  <div className="relative z-10 pt-3.5 flex items-end justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="font-[Inter] text-[11px] font-medium leading-snug text-[#F8F7F4]">
                        SFIT (9.24 CGPA)
                      </div>
                      <div className="font-[Inter] text-[11px] font-medium leading-snug text-[#A19E95]">
                        IIT Madras BS (7.00)
                      </div>
                      <div className="font-[JetBrains_Mono] text-[10px] text-[#A19E95] pt-1">
                        {IDENTITY.location}
                      </div>
                    </div>

                    <a
                      href={IDENTITY.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      onPointerDown={(e) => e.stopPropagation()}
                      title="Open Atharva Somwanshi on LinkedIn"
                      className="p-1.5 rounded-lg bg-white shrink-0 block"
                    >
                      <svg
                        viewBox={`0 0 ${qrSvg.size} ${qrSvg.size}`}
                        className="w-12 h-12 sm:w-14 sm:h-14 text-[#111114]"
                        shapeRendering="crispEdges"
                        aria-label="Scannable QR code linking to Atharva Somwanshi LinkedIn"
                      >
                        <path d={qrSvg.pathD} fill="currentColor" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

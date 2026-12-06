import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import profile from "../../imports/nobg.png"
import { PROJECTS, ProjectCategory, ProjectItem } from "../data/portfolio"
import { useGyro } from "../lib/useGyro"
import { useInViewActive } from "../lib/useInViewActive"
import { playClick, playHover, playWhoosh } from "../utils/sound"
import { ImageWithFallback } from "./figma/ImageWithFallback"

export type OrbitFilter = "ALL" | ProjectCategory

const FILTER_OPTIONS: { id: OrbitFilter; label: string; accent: string }[] = [
  { id: "ALL", label: "ALL WORK", accent: "#F59E0B" },
  { id: "Security", label: "SECURITY", accent: "#EF4444" },
  { id: "Full-Stack", label: "FULL-STACK", accent: "#10B981" },
  { id: "Desktop", label: "DESKTOP", accent: "#F59E0B" },
]

const SHORT_TITLES: Record<string, string> = {
  athutorsoc: "AthutorSOC",
  travello: "Travello",
  karyasetu: "Karyasetu Web",
  "amigos-web": "Amigos Foundation",
  "product-management": "ProdManager",
  "online-quiz": "Quiz Platform",
  clickme: "ClickMe",
}

const CATEGORY_DOT: Record<ProjectCategory, string> = {
  Security: "#EF4444",
  "Full-Stack": "#10B981",
  Desktop: "#F59E0B",
}

interface CardBody {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  rotY: number
  rotX: number
  dragging: boolean
  pointerId: number
  startClientX: number
  startClientY: number
  lastClientX: number
  lastClientY: number
  moved: boolean
}

export function OrbitShowcase({
  zeroGravity,
  onSelectProject,
}: {
  zeroGravity: boolean
  onSelectProject: (project: ProjectItem) => void
}) {
  const { ref: stageRef, active, activeRef } = useInViewActive<HTMLDivElement>("100px 0px")
  const { gyroRef, requestOnGesture } = useGyro()

  const [filter, setFilter] = useState<OrbitFilter>("ALL")
  const filterRef = useRef<OrbitFilter>("ALL")
  filterRef.current = filter

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const hoveredRef = useRef<number | null>(null)
  hoveredRef.current = hoveredIdx

  const zeroGravRef = useRef(zeroGravity)
  zeroGravRef.current = zeroGravity

  const cardsRef = useRef<(HTMLButtonElement | null)[]>([])
  const outerRingRef = useRef<HTMLDivElement>(null)
  const innerRingRef = useRef<HTMLDivElement>(null)
  const portraitWrapRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef({ nx: 0, ny: 0, inside: false })

  const items = useMemo(
    () =>
      PROJECTS.map((project) => ({
        project,
        shortTitle: SHORT_TITLES[project.id] ?? project.title,
      })),
    []
  )

  const bodiesRef = useRef<CardBody[]>(
    items.map((_, i) => ({
      x: Math.cos((i / items.length) * Math.PI * 2) * 200,
      y: Math.sin((i / items.length) * Math.PI * 2) * 80,
      z: 0,
      vx: 0,
      vy: 0,
      rotY: 0,
      rotX: 0,
      dragging: false,
      pointerId: -1,
      startClientX: 0,
      startClientY: 0,
      lastClientX: 0,
      lastClientY: 0,
      moved: false,
    }))
  )

  // Track Zero Gravity toggles to inject realistic weightless scatter impulse
  const prevZeroGravRef = useRef(zeroGravity)
  useEffect(() => {
    const prev = prevZeroGravRef.current
    prevZeroGravRef.current = zeroGravity
    if (zeroGravity && !prev) {
      bodiesRef.current.forEach((b, i) => {
        const angle = (i / items.length) * Math.PI * 2 + 0.35
        b.vx = Math.cos(angle) * (2.4 + (i % 3) * 0.7)
        b.vy = Math.sin(angle) * (1.9 + (i % 2) * 0.8) - 0.6
      })
    }
  }, [zeroGravity, items.length])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    let orbitPhase = 0.25
    let raf = 0
    let lastTime = performance.now()
    let sw = stage.clientWidth || 900
    let sh = stage.clientHeight || 520

    const syncStage = () => {
      sw = stage.clientWidth || 900
      sh = stage.clientHeight || 520
    }
    syncStage()
    const ro = new ResizeObserver(syncStage)
    ro.observe(stage)

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const rect = stage.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      cursorRef.current.nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5))
      cursorRef.current.ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5))
      cursorRef.current.inside = true
    }

    const onPointerLeave = () => {
      cursorRef.current.inside = false
    }

    stage.addEventListener("pointermove", onPointerMove, { passive: true })
    stage.addEventListener("pointerleave", onPointerLeave, { passive: true })

    const PORTRAIT_Z = 25

    const tick = (now: number) => {
      if (!activeRef.current) return
      const dt = Math.max(0.4, Math.min((now - lastTime) / 16.667, 2.0))
      lastTime = now

      const isMobile = sw < 768
      const cardW = isMobile ? 118 : 198
      const cardH = isMobile ? 54 : 90
      const halfStageX = Math.max(96, sw * 0.5 - cardW * 0.5 - 4)
      const halfStageY = Math.max(88, sh * 0.5 - cardH * 0.5 - 6)

      // True sleek horizontal 3D perspective ellipse (wider X, compact Y)
      const rx = isMobile ? halfStageX : Math.min(halfStageX * 0.94, sw * 0.37, 405)
      const ry = isMobile ? Math.min(halfStageY * 0.88, sh * 0.3, 102) : Math.min(halfStageY * 0.72, sh * 0.27, 118)
      const rz = isMobile ? 96 : 210

      if (outerRingRef.current) {
        outerRingRef.current.style.width = `${Math.round(rx * 2)}px`
        outerRingRef.current.style.height = `${Math.round(ry * 2)}px`
      }
      if (innerRingRef.current) {
        innerRingRef.current.style.width = `${Math.round(rx * 1.44)}px`
        innerRingRef.current.style.height = `${Math.round(ry * 1.44)}px`
      }

      const hovered = hoveredRef.current
      const isPaused = hovered !== null || zeroGravRef.current
      if (!isPaused) {
        orbitPhase += 0.0046 * dt
      }

      const gyro = gyroRef.current
      const tiltInputX = gyro.active
        ? Math.max(-0.5, Math.min(0.5, gyro.gamma / 45))
        : cursorRef.current.inside
        ? cursorRef.current.nx
        : 0
      const tiltInputY = gyro.active
        ? Math.max(-0.5, Math.min(0.5, (gyro.beta - 35) / 45))
        : cursorRef.current.inside
        ? cursorRef.current.ny
        : 0

      if (portraitWrapRef.current) {
        const px = (-tiltInputX * (isMobile ? 8 : 16)).toFixed(1)
        const py = (-tiltInputY * (isMobile ? 6 : 12)).toFixed(1)
        portraitWrapRef.current.style.transform = `translate3d(${px}px, ${py}px, 0px)`
      }

      const count = items.length
      const activeFilter = filterRef.current

      // Compute true 3D elliptical orbital coordinates aligned cleanly with background rings
      const targets: { tx: number; ty: number; tz: number; depthSin: number; angle: number }[] = []
      if (!zeroGravRef.current) {
        for (let i = 0; i < count; i++) {
          const item = items[i]
          const matchesFilter = activeFilter === "ALL" || item.project.category === activeFilter
          const angle = orbitPhase + (i / count) * Math.PI * 2
          const depthSin = Math.sin(angle)
          const tx = Math.cos(angle) * rx
          const ty = depthSin * ry + Math.cos(angle * 2 + now * 0.0005) * (isMobile ? 2.5 : 5)
          let tz = depthSin * rz
          if (hovered === i) {
            tz = Math.max(tz, rz * 0.78) + 45
          } else if (activeFilter !== "ALL" && matchesFilter) {
            tz += 55
          }
          targets.push({ tx, ty, tz, depthSin, angle })
        }

        if (isMobile) {
          // Gentle same-hemisphere separation so front/back cards stay readable while hugging the ellipse
          const pad = 7
          for (let pass = 0; pass < 3; pass++) {
            for (let i = 0; i < count; i++) {
              for (let j = i + 1; j < count; j++) {
                if (targets[i].depthSin * targets[j].depthSin < -0.1) continue
                const dx = targets[j].tx - targets[i].tx
                const dy = targets[j].ty - targets[i].ty
                const overlapX = cardW + pad - Math.abs(dx)
                const overlapY = cardH + pad - Math.abs(dy)
                if (overlapX > 0 && overlapY > 0) {
                  if (overlapX < overlapY) {
                    const dir = dx >= 0 ? 1 : -1
                    targets[i].tx -= dir * overlapX * 0.4
                    targets[j].tx += dir * overlapX * 0.4
                  } else {
                    const dir = dy >= 0 ? 1 : -1
                    targets[i].ty -= dir * overlapY * 0.4
                    targets[j].ty += dir * overlapY * 0.4
                  }
                }
              }
              targets[i].tx = Math.max(-halfStageX, Math.min(halfStageX, targets[i].tx))
              targets[i].ty = Math.max(-halfStageY, Math.min(halfStageY, targets[i].ty))
            }
          }
        }
      }

      for (let i = 0; i < count; i++) {
        const b = bodiesRef.current[i]
        const el = cardsRef.current[i]
        if (!b || !el) continue

        const item = items[i]
        const matchesFilter =
          activeFilter === "ALL" || item.project.category === activeFilter

        if (zeroGravRef.current) {
          if (!b.dragging) {
            // Smooth ambient drift + damping + elastic wall bounds
            b.vx += Math.sin(now * 0.0008 + i * 1.3) * 0.012 * dt
            b.vy += Math.cos(now * 0.0007 + i * 1.7) * 0.012 * dt
            b.vx *= Math.pow(0.992, dt)
            b.vy *= Math.pow(0.992, dt)
            b.x += b.vx * dt
            b.y += b.vy * dt

            if (b.x < -halfStageX) {
              b.x = -halfStageX
              b.vx = Math.abs(b.vx) * 0.86
            } else if (b.x > halfStageX) {
              b.x = halfStageX
              b.vx = -Math.abs(b.vx) * 0.86
            }
            if (b.y < -halfStageY) {
              b.y = -halfStageY
              b.vy = Math.abs(b.vy) * 0.86
            } else if (b.y > halfStageY) {
              b.y = halfStageY
              b.vy = -Math.abs(b.vy) * 0.86
            }
          }

          b.z += ((hovered === i ? 95 : 48) - b.z) * 0.14 * dt
          b.rotY += (Math.max(-14, Math.min(14, b.vx * 1.8 - tiltInputX * 14)) - b.rotY) * 0.12 * dt
          b.rotX += (Math.max(-10, Math.min(10, -b.vy * 1.6 + tiltInputY * 10)) - b.rotX) * 0.12 * dt

          el.style.transform = `translate3d(calc(-50% + ${b.x.toFixed(1)}px), calc(-50% + ${b.y.toFixed(1)}px), ${b.z.toFixed(1)}px) rotateY(${b.rotY.toFixed(2)}deg) rotateX(${b.rotX.toFixed(2)}deg)`
          el.style.zIndex = hovered === i || b.dragging ? "70" : String(34 + i)
          el.style.opacity = matchesFilter ? "1" : "0.34"
        } else {
          // Orbital 3D formation (smoothly lerps back from Zero Gravity too)
          const tData = targets[i]
          const targetRotY = -Math.cos(tData.angle) * (isMobile ? 10 : 14) + tiltInputX * (isMobile ? 8 : 16)
          const targetRotX = tData.depthSin * (isMobile ? 5 : 6) - tiltInputY * (isMobile ? 5 : 10)

          b.x += (tData.tx - b.x) * 0.16 * dt
          b.y += (tData.ty - b.y) * 0.16 * dt
          b.z += (tData.tz - b.z) * 0.16 * dt
          b.rotY += (targetRotY - b.rotY) * 0.16 * dt
          b.rotX += (targetRotX - b.rotX) * 0.16 * dt

          el.style.transform = `translate3d(calc(-50% + ${b.x.toFixed(1)}px), calc(-50% + ${b.y.toFixed(1)}px), ${b.z.toFixed(1)}px) rotateY(${b.rotY.toFixed(2)}deg) rotateX(${b.rotX.toFixed(2)}deg)`

          // True 3D Z-sorting on both mobile & desktop: front arc floats in front of portrait, back arc tucks behind
          const depthRank = Math.round(b.z)
          const zLayer =
            hovered === i
              ? 70
              : depthRank >= -8
              ? PORTRAIT_Z + 8 + Math.max(0, Math.round((b.z + 16) / 10))
              : Math.max(4, PORTRAIT_Z - 6 + Math.round(b.z / 16))
          el.style.zIndex = String(zLayer)

          const depthOpacity =
            hovered === i
              ? 1
              : matchesFilter
              ? Math.max(0.68, Math.min(1, 0.85 + (b.z / Math.max(1, rz)) * 0.17))
              : 0.28
          el.style.opacity = depthOpacity.toFixed(2)
        }
      }

      raf = requestAnimationFrame(tick)
    }

    if (active) {
      lastTime = performance.now()
      raf = requestAnimationFrame(tick)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      stage.removeEventListener("pointermove", onPointerMove)
      stage.removeEventListener("pointerleave", onPointerLeave)
    }
  }, [active, activeRef, gyroRef, items, stageRef])

  const onCardPointerDown = (idx: number, e: React.PointerEvent<HTMLButtonElement>) => {
    requestOnGesture()
    const b = bodiesRef.current[idx]
    if (!b) return
    b.startClientX = e.clientX
    b.startClientY = e.clientY
    b.lastClientX = e.clientX
    b.lastClientY = e.clientY
    b.moved = false

    // Freeze orbit immediately on press so fast taps never miss the moving card
    setHoveredIdx(idx)

    if (zeroGravRef.current) {
      e.currentTarget.setPointerCapture(e.pointerId)
      b.dragging = true
      b.pointerId = e.pointerId
      b.vx = 0
      b.vy = 0
    }
  }

  const onCardPointerMove = (idx: number, e: React.PointerEvent<HTMLButtonElement>) => {
    const b = bodiesRef.current[idx]
    const stage = stageRef.current
    if (!b || !stage) return
    if (Math.hypot(e.clientX - b.startClientX, e.clientY - b.startClientY) > 12) {
      b.moved = true
    }
    if (!b.dragging || b.pointerId !== e.pointerId) return
    const dx = e.clientX - b.lastClientX
    const dy = e.clientY - b.lastClientY
    b.lastClientX = e.clientX
    b.lastClientY = e.clientY

    const sw = stage.clientWidth || 900
    const sh = stage.clientHeight || 520
    const isMobile = sw < 768
    const halfStageX = Math.max(110, sw * 0.5 - (isMobile ? 74 : 98))
    const halfStageY = Math.max(100, sh * 0.5 - (isMobile ? 42 : 52))

    b.x = Math.max(-halfStageX, Math.min(halfStageX, b.x + dx))
    b.y = Math.max(-halfStageY, Math.min(halfStageY, b.y + dy))
    b.vx = Math.max(-18, Math.min(18, dx * 0.9))
    b.vy = Math.max(-18, Math.min(18, dy * 0.9))
  }

  const onCardPointerCancel = (idx: number, e: React.PointerEvent<HTMLButtonElement>) => {
    const b = bodiesRef.current[idx]
    setHoveredIdx((prev) => (prev === idx ? null : prev))
    if (!b) return
    b.moved = true
    if (b.dragging) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch {}
      b.dragging = false
    }
  }

  const onCardPointerUp = (idx: number, e: React.PointerEvent<HTMLButtonElement>) => {
    const b = bodiesRef.current[idx]
    if (e.pointerType === "touch") {
      setHoveredIdx((prev) => (prev === idx ? null : prev))
    }
    if (!b) return
    if (b.dragging) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch {}
      b.dragging = false
    }
    const dist = Math.hypot(e.clientX - b.startClientX, e.clientY - b.startClientY)
    if (!b.moved && dist <= 12) {
      playClick()
      playWhoosh()
      onSelectProject(items[idx].project)
    }
  }

  return (
    <div className="relative w-full grid lg:grid-cols-12 gap-1.5 sm:gap-3 items-center">
      {/* 3D Perspective Orbit Stage */}
      <div
        ref={stageRef}
        id="orbit-stage"
        className="lg:col-span-10 relative w-full h-[305px] sm:h-[360px] md:h-[385px] overflow-hidden select-none"
        style={{
          perspective: "1150px",
          transformStyle: "preserve-3d",
          touchAction: zeroGravity ? "none" : "pan-y",
        }}
      >
        {/* Subtle Architectural Orbit Rings aligned to exact 2*rx x 2*ry elliptical path */}
        <div
          ref={outerRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/12"
        />
        <div
          ref={innerRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#F59E0B]/24"
        />

        {/* Central Anchor Portrait (Larger on mobile, ZERO blur box behind it) */}
        <div
          style={{ zIndex: 25 }}
          className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
        >
          <div ref={portraitWrapRef} className="flex items-center justify-center">
            <ImageWithFallback
              src={profile}
              alt="Atharva Somwanshi portrait"
              className="h-[218px] sm:h-[275px] md:h-[335px] w-auto max-w-[235px] sm:max-w-[310px] md:max-w-[360px] object-contain object-center drop-shadow-[0_24px_48px_rgba(0,0,0,0.72)]"
              style={{
                maskImage: "linear-gradient(to bottom, black 88%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to bottom, black 88%, transparent 100%)",
              }}
            />
          </div>
        </div>

        {/* 7 True-3D Orbiting Project Cards */}
        {items.map(({ project, shortTitle }, idx) => {
          const isHovered = hoveredIdx === idx
          const isMatched = filter === "ALL" || project.category === filter
          return (
            <button
              key={project.id}
              ref={(el) => {
                cardsRef.current[idx] = el
              }}
              type="button"
              data-cursor={zeroGravity ? "drag" : "link"}
              onPointerEnter={(e) => {
                if (e.pointerType !== "touch") {
                  setHoveredIdx(idx)
                  playHover()
                }
              }}
              onPointerLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
              onPointerDown={(e) => onCardPointerDown(idx, e)}
              onPointerMove={(e) => onCardPointerMove(idx, e)}
              onPointerUp={(e) => onCardPointerUp(idx, e)}
              onPointerCancel={(e) => onCardPointerCancel(idx, e)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  playClick()
                  playWhoosh()
                  onSelectProject(project)
                }
              }}
              aria-label={`Inspect ${project.title} (${project.category})`}
              style={{
                touchAction: zeroGravity ? "none" : "pan-y",
                backfaceVisibility: "hidden",
              }}
              className={`orbit-card absolute left-1/2 top-1/2 w-[118px] sm:w-[172px] md:w-[198px] min-h-[54px] sm:min-h-[82px] text-left rounded-xl border px-3 py-2 sm:px-3.5 sm:py-3 transition-colors shadow-[0_14px_34px_rgba(0,0,0,0.58)] ${
                isHovered
                  ? "bg-[#18181D] border-[#F59E0B] shadow-[0_18px_42px_rgba(245,158,11,0.22)]"
                  : filter !== "ALL" && isMatched
                  ? "bg-[#141418] border-[#F59E0B]/70"
                  : "bg-[#141418] border-white/15 hover:border-[#F59E0B]"
              } ${zeroGravity ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"}`}
            >
              <div className="flex items-center justify-between gap-1 sm:mb-1">
                <span className="inline-flex items-center gap-1.5 font-[JetBrains_Mono] text-[9.5px] sm:text-[10px] font-semibold tracking-[0.1em] uppercase text-[#A19E95]">
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: CATEGORY_DOT[project.category] }}
                  />
                  <span>{project.n}</span>
                </span>
                <ArrowUpRight
                  className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-colors ${
                    isHovered ? "text-[#F59E0B]" : "text-white/40"
                  }`}
                />
              </div>

              <div className="font-[Inter] text-[12px] sm:text-sm font-bold tracking-tight text-[#F8F7F4] leading-tight mt-0.5">
                {shortTitle}
              </div>

              <div className="mt-0.5 sm:mt-1 font-[JetBrains_Mono] text-[8.5px] sm:text-[10px] uppercase tracking-[0.08em] text-[#A19E95]">
                {project.category === "Desktop" ? "Desktop App" : project.category}
              </div>
            </button>
          )
        })}
      </div>

      {/* Right-Side Minimalist Category Index */}
      <div
        aria-label="Orbit category filter"
        className="lg:col-span-2 flex flex-wrap lg:flex-col items-stretch lg:items-end justify-center gap-2 z-30"
      >
        <div className="hidden lg:block font-[JetBrains_Mono] text-[10px] tracking-[0.18em] uppercase text-[#A19E95] mb-1">
          Index · Orbit
        </div>
        {FILTER_OPTIONS.map((opt) => {
          const isCurrent = filter === opt.id
          const count =
            opt.id === "ALL"
              ? PROJECTS.length
              : PROJECTS.filter((p) => p.category === opt.id).length
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                playClick()
                setFilter(opt.id)
              }}
              onPointerEnter={(e) => {
                if (e.pointerType !== "touch") playHover()
              }}
              data-cursor="link"
              aria-pressed={isCurrent}
              className={`min-h-[44px] px-3.5 py-2 rounded-full lg:rounded-xl border font-[JetBrains_Mono] text-[10.5px] tracking-[0.12em] uppercase inline-flex items-center justify-between gap-2.5 transition-colors ${
                isCurrent
                  ? "bg-[#F59E0B] border-[#F59E0B] text-[#0D0D10] font-bold"
                  : "bg-[#141418] border-white/15 text-[#D6D3CD] hover:border-[#F59E0B]/70 hover:text-[#F8F7F4]"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: isCurrent ? "#0D0D10" : opt.accent }}
                />
                <span>{opt.label}</span>
              </span>
              <span className={isCurrent ? "text-[#0D0D10]/80" : "text-[#A19E95]"}>
                0{count}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

import { useEffect, useRef } from "react"
import { motion, useScroll, useSpring, useTransform } from "motion/react"
import { ArrowDown, Copy, Search } from "lucide-react"
import { IDENTITY, ProjectItem } from "../../data/portfolio"
import { useInViewActive } from "../../lib/useInViewActive"
import { scrollToSection } from "../../lib/useLenis"
import { playClick, playHover, playWhoosh } from "../../utils/sound"
import { HeroAtmosphere } from "../HeroAtmosphere"
import { Magnetic } from "../MagneticButton"
import { OrbitShowcase } from "../OrbitShowcase"
import { SplitFlapText } from "../SplitFlapText"
import { StudioSpotlight } from "../StudioSpotlight"
import { useToast } from "../ToastProvider"
import { ZeroGravityToggle } from "../ZeroGravityToggle"

const HERO_CHIPS = [
  {
    label: "9.24 · SFIT B.Tech",
    cls: "border-white/15 bg-white/[0.06] text-[#F8F7F4]",
  },
  {
    label: "7.00 · IIT-M BS",
    cls: "border-[#F59E0B]/40 bg-[#D97706]/18 text-[#FCD34D] font-medium",
  },
  {
    label: IDENTITY.availability,
    cls: "border-[#059669]/45 bg-[#059669]/18 text-[#6EE7B7] font-medium",
  },
]

interface ChipPhysics {
  dx: number
  dy: number
  vx: number
  vy: number
  dragging: boolean
  pointerId: number
  lastX: number
  lastY: number
}

function FloatingHeroChips({ zeroGravity }: { zeroGravity: boolean }) {
  const { ref: bayRef, active, activeRef } = useInViewActive<HTMLDivElement>("60px 0px")
  const chipRefs = useRef<(HTMLSpanElement | null)[]>([])
  const physRef = useRef<ChipPhysics[]>(
    HERO_CHIPS.map(() => ({
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
      dragging: false,
      pointerId: -1,
      lastX: 0,
      lastY: 0,
    }))
  )
  const zeroRef = useRef(zeroGravity)
  zeroRef.current = zeroGravity

  const prevZero = useRef(zeroGravity)
  useEffect(() => {
    const prev = prevZero.current
    prevZero.current = zeroGravity
    if (zeroGravity && !prev) {
      physRef.current.forEach((p, idx) => {
        p.vx = (idx - 1) * 1.6 + (idx % 2 === 0 ? 0.9 : -0.9)
        p.vy = -1.8 - idx * 0.45
      })
    }
  }, [zeroGravity])

  useEffect(() => {
    let raf = 0
    let lastTime = performance.now()

    const step = (now: number) => {
      if (!activeRef.current) return
      const dt = Math.max(0.4, Math.min((now - lastTime) / 16.667, 2.0))
      lastTime = now

      for (let i = 0; i < physRef.current.length; i++) {
        const p = physRef.current[i]
        const el = chipRefs.current[i]
        if (!el) continue

        if (zeroRef.current) {
          if (!p.dragging) {
            p.vx += Math.sin(now * 0.0011 + i * 2.1) * 0.015 * dt
            p.vy += Math.cos(now * 0.0009 + i * 1.4) * 0.015 * dt
            p.vx *= Math.pow(0.99, dt)
            p.vy *= Math.pow(0.99, dt)
            p.dx += p.vx * dt
            p.dy += p.vy * dt

            // Bounce softly within hero lower band
            if (p.dx < -90) {
              p.dx = -90
              p.vx = Math.abs(p.vx) * 0.85
            } else if (p.dx > 90) {
              p.dx = 90
              p.vx = -Math.abs(p.vx) * 0.85
            }
            if (p.dy < -130) {
              p.dy = -130
              p.vy = Math.abs(p.vy) * 0.85
            } else if (p.dy > 24) {
              p.dy = 24
              p.vy = -Math.abs(p.vy) * 0.85
            }
          }
          el.style.transform = `translate3d(${p.dx.toFixed(1)}px, ${p.dy.toFixed(1)}px, 0)`
        } else {
          p.dx += (0 - p.dx) * 0.16 * dt
          p.dy += (0 - p.dy) * 0.16 * dt
          if (Math.abs(p.dx) < 0.2 && Math.abs(p.dy) < 0.2) {
            p.dx = 0
            p.dy = 0
            p.vx = 0
            p.vy = 0
            el.style.transform = "translate3d(0px, 0px, 0)"
          } else {
            el.style.transform = `translate3d(${p.dx.toFixed(1)}px, ${p.dy.toFixed(1)}px, 0)`
          }
        }
      }

      raf = requestAnimationFrame(step)
    }

    if (active) {
      lastTime = performance.now()
      raf = requestAnimationFrame(step)
    }

    return () => cancelAnimationFrame(raf)
  }, [active, activeRef])

  const onChipDown = (i: number, e: React.PointerEvent<HTMLSpanElement>) => {
    if (!zeroRef.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = physRef.current[i]
    p.dragging = true
    p.pointerId = e.pointerId
    p.lastX = e.clientX
    p.lastY = e.clientY
    p.vx = 0
    p.vy = 0
    playClick()
  }

  const onChipMove = (i: number, e: React.PointerEvent<HTMLSpanElement>) => {
    const p = physRef.current[i]
    if (!p.dragging || p.pointerId !== e.pointerId) return
    const dx = e.clientX - p.lastX
    const dy = e.clientY - p.lastY
    p.lastX = e.clientX
    p.lastY = e.clientY
    p.dx = Math.max(-140, Math.min(140, p.dx + dx))
    p.dy = Math.max(-180, Math.min(36, p.dy + dy))
    p.vx = Math.max(-14, Math.min(14, dx * 0.9))
    p.vy = Math.max(-14, Math.min(14, dy * 0.9))
  }

  const onChipUp = (i: number, e: React.PointerEvent<HTMLSpanElement>) => {
    const p = physRef.current[i]
    if (!p.dragging) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {}
    p.dragging = false
  }

  return (
    <div
      ref={bayRef}
      className="md:col-span-6 lg:pr-52 flex flex-wrap gap-2 justify-start md:justify-end text-[11px] tracking-[0.06em] uppercase font-[JetBrains_Mono]"
    >
      {HERO_CHIPS.map((chip, idx) => (
        <span
          key={chip.label}
          ref={(el) => {
            chipRefs.current[idx] = el
          }}
          onPointerDown={(e) => onChipDown(idx, e)}
          onPointerMove={(e) => onChipMove(idx, e)}
          onPointerUp={(e) => onChipUp(idx, e)}
          onPointerCancel={(e) => onChipUp(idx, e)}
          data-cursor={zeroGravity ? "drag" : undefined}
          style={{ touchAction: zeroGravity ? "none" : "pan-y" }}
          className={`min-h-[40px] px-3.5 py-2 inline-flex items-center rounded-full border select-none ${chip.cls} ${
            zeroGravity ? "cursor-grab active:cursor-grabbing shadow-lg" : ""
          }`}
        >
          {chip.label}
        </span>
      ))}
    </div>
  )
}

export function Hero({
  onOpenCommand,
  onSelectProject,
  zeroGravity,
  onToggleZeroGravity,
}: {
  onOpenCommand: () => void
  onSelectProject: (project: ProjectItem) => void
  zeroGravity: boolean
  onToggleZeroGravity: () => void
}) {
  const root = useRef<HTMLElement>(null!)
  const { copyText } = useToast()

  const { scrollYProgress } = useScroll({
    target: root,
    offset: ["start start", "end start"],
  })
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 150, damping: 24 })
  const titleScrollY = useTransform(smoothScroll, [0, 1], [0, 42])

  return (
    <section
      id="hero"
      ref={root}
      className="relative overflow-hidden text-[#F8F7F4] bg-[#0D0D10] pt-15 sm:pt-18 md:pt-20 pb-15 sm:pb-14 md:pb-8 flex flex-col justify-between gap-0.5 sm:gap-1"
      style={{ touchAction: zeroGravity ? "auto" : "pan-y" }}
    >
      <HeroAtmosphere />
      <StudioSpotlight tint="rgba(245, 158, 11, 0.12)" />
      <ZeroGravityToggle active={zeroGravity} onToggle={onToggleZeroGravity} />

      {/* Top Editorial Eyebrow + Headline */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="inline-flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.06em] uppercase font-[JetBrains_Mono] text-[#A19E95] mb-1.5 sm:mb-2">
          <span className="inline-block w-2 h-2 rounded-full bg-[#F59E0B]" />
          <SplitFlapText text={IDENTITY.title.toUpperCase()} className="text-[#F8F7F4]" />
          <span className="text-white/25">·</span>
          <span>{IDENTITY.location}</span>
        </div>

        <motion.h1
          style={{ y: titleScrollY }}
          className="font-[Unbounded] leading-[0.88] tracking-[-0.04em] max-w-full"
          data-cursor="text"
        >
          <span className="block overflow-hidden pb-1">
            <motion.span
              initial={{ y: "105%" }}
              animate={{ y: "0%" }}
              transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.04 }}
              className="block whitespace-nowrap text-[#F8F7F4]"
              style={{ fontSize: "clamp(36px, 9.8vw, 152px)", fontWeight: 800 }}
            >
              {IDENTITY.firstName}
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-1 -mt-1 sm:-mt-2">
            <motion.span
              initial={{ y: "105%" }}
              animate={{ y: "0%" }}
              transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.12 }}
              className="block italic whitespace-nowrap text-[#F59E0B]"
              style={{
                fontSize: "clamp(26px, 8vw, 128px)",
                fontWeight: 700,
              }}
            >
              {IDENTITY.lastName}
            </motion.span>
          </span>
        </motion.h1>
      </div>

      {/* 6G Studio-Inspired Centered Spatial Stage + 3D Orbiting Projects + Right Category Index */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-12 lg:px-16 -mt-2 sm:-mt-4">
        <OrbitShowcase zeroGravity={zeroGravity} onSelectProject={onSelectProject} />
      </div>

      {/* Bottom Summary, Actions & Zero-Gravity Interactive Chips */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-12 lg:px-16 pt-2 sm:pt-1">
        <div className="grid md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-6 space-y-3.5">
            <p
              className="leading-relaxed text-[#E7E5E0] max-w-xl text-[14.5px] sm:text-base"
              data-cursor="text"
            >
              {IDENTITY.summary}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <Magnetic strength={0.25}>
                <button
                  type="button"
                  onClick={() => {
                    playClick()
                    scrollToSection("work")
                  }}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "touch") playHover()
                  }}
                  data-cursor="link"
                  className="group relative overflow-hidden min-h-[44px] px-5 py-2.5 rounded-full bg-[#D97706] text-[#0D0D10] hover:bg-[#F59E0B] text-xs font-bold tracking-[0.06em] uppercase inline-flex items-center gap-2 transition-colors"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                  />
                  <span className="relative">Explore Work</span>
                  <ArrowDown className="relative w-3.5 h-3.5" />
                </button>
              </Magnetic>

              <button
                type="button"
                onClick={() => {
                  playClick()
                  copyText(IDENTITY.email, "Email")
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") playHover()
                }}
                data-cursor="link"
                className="min-h-[44px] px-4 py-2.5 rounded-full border border-white/15 bg-white/[0.05] hover:border-[#F59E0B]/70 text-xs font-[JetBrains_Mono] text-[#F8F7F4] inline-flex items-center gap-2 transition-colors"
              >
                <Copy className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span className="truncate max-w-[200px] sm:max-w-none">{IDENTITY.email}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick()
                  playWhoosh()
                  onOpenCommand()
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") playHover()
                }}
                data-cursor="link"
                className="min-h-[44px] px-4 py-2.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#4F46E5] text-xs font-[JetBrains_Mono] text-[#A19E95] hover:text-[#F8F7F4] hidden sm:inline-flex items-center gap-2 transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-[#818CF8]" />
                <span>Cmd+K</span>
              </button>
            </div>
          </div>

          <FloatingHeroChips zeroGravity={zeroGravity} />
        </div>
      </div>
    </section>
  )
}

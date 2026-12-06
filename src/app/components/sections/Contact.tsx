import { useRef, useState } from "react"
import { motion, useSpring } from "motion/react"
import { ArrowUpRight, Copy, Mail, Phone } from "lucide-react"
import { IDENTITY } from "../../data/portfolio"
import { useInViewActive } from "../../lib/useInViewActive"
import { Magnetic } from "../MagneticButton"
import { MumbaiClock } from "../MumbaiClock"
import { ScrollHeaderParallax } from "../Reveal"
import { playClick, playHover } from "../../utils/sound"
import { SignalFieldCanvas, type SignalFieldHandle } from "../SignalFieldCanvas"
import { SplitFlapText } from "../SplitFlapText"
import { StudioSpotlight } from "../StudioSpotlight"
import { useToast } from "../ToastProvider"

function KineticChar({
  ch,
  index,
  cursor,
}: {
  ch: string
  index: number
  cursor: { x: number; y: number; active: boolean }
}) {
  const charRef = useRef<HTMLSpanElement>(null)
  const y = useSpring(0, { stiffness: 320, damping: 20, mass: 0.45 })
  const rot = useSpring(0, { stiffness: 300, damping: 20, mass: 0.45 })

  if (cursor.active && charRef.current) {
    const rect = charRef.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = cx - cursor.x
    const dy = cy - cursor.y
    const dist = Math.hypot(dx, dy)
    const radius = 150
    if (dist < radius) {
      const strength = 1 - dist / radius
      y.set((dy >= 0 ? 1 : -1) * strength * 10 - strength * 5)
      rot.set(Math.max(-9, Math.min(9, (dx / radius) * 14 * strength)))
    } else {
      y.set(0)
      rot.set(0)
    }
  } else {
    y.set(0)
    rot.set(0)
  }

  return (
    <span className="inline-block overflow-hidden align-baseline py-1">
      <motion.span
        ref={charRef}
        initial={{ y: "108%", opacity: 0.05 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{
          type: "spring",
          stiffness: 230,
          damping: 22,
          delay: index * 0.032,
        }}
        style={{ y, rotateZ: rot }}
        className="inline-block"
      >
        {ch}
      </motion.span>
    </span>
  )
}

function KineticBuildHeadline() {
  const [cursor, setCursor] = useState({ x: 0, y: 0, active: false })
  const words = ["Let's", "build."]
  let globalIdx = 0

  return (
    <div
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return
        setCursor({ x: e.clientX, y: e.clientY, active: true })
      }}
      onPointerLeave={() => setCursor((c) => ({ ...c, active: false }))}
      className="relative w-fit max-w-full select-none"
    >
      <h2
        aria-label="Let's build."
        className="relative font-[Unbounded] leading-[0.94] tracking-[-0.04em] text-[#F8F7F4] flex flex-wrap gap-x-[0.26em]"
        style={{ fontSize: "clamp(38px, 6.8vw, 108px)", fontWeight: 800 }}
      >
        {words.map((word) => (
          <span key={word} className="inline-flex whitespace-nowrap">
            {word.split("").map((ch) => {
              const idx = globalIdx++
              return <KineticChar key={`${word}-${idx}`} ch={ch} index={idx} cursor={cursor} />
            })}
          </span>
        ))}
      </h2>

      {/* Subtle sweeping burnished-gold light sheen underline accent */}
      <div
        aria-hidden="true"
        className="relative mt-2.5 h-[2px] w-full max-w-[340px] overflow-hidden rounded-full bg-white/10"
      >
        <motion.div
          animate={{ x: ["-100%", "220%"] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.2 }}
          className="h-full w-1/2 rounded-full"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, #F59E0B 45%, #FDE68A 60%, transparent 100%)",
          }}
        />
      </div>
    </div>
  )
}

function SpecularAction({
  children,
  glowColor,
  onHoverPulse,
  className = "",
  as = "button",
  href,
  onClick,
}: {
  children: React.ReactNode
  glowColor: string
  onHoverPulse?: (e: React.PointerEvent<HTMLElement>) => void
  className?: string
  as?: "a" | "button"
  href?: string
  onClick?: (e: React.MouseEvent<HTMLElement>) => void
}) {
  const [spot, setSpot] = useState({ x: 50, y: 50, hovered: false })

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100
    setSpot({ x, y, hovered: true })
  }

  const handleEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "touch") {
      setSpot((s) => ({ ...s, hovered: true }))
      onHoverPulse?.(e)
    }
  }

  const handleLeave = () => {
    setSpot((s) => ({ ...s, hovered: false }))
  }

  const inner = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[1px] rounded-full transition-opacity duration-200"
        style={{
          opacity: spot.hovered ? 1 : 0,
          background: `radial-gradient(120px circle at ${spot.x}% ${spot.y}%, ${glowColor}, transparent 70%)`,
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  )

  if (as === "a") {
    return (
      <motion.a
        href={href}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 360, damping: 24 }}
        onPointerEnter={handleEnter}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={onClick}
        data-cursor="link"
        className={`relative overflow-hidden rounded-full ${className}`}
      >
        {inner}
      </motion.a>
    )
  }

  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={onClick}
      data-cursor="link"
      className={`relative overflow-hidden rounded-full ${className}`}
    >
      {inner}
    </motion.button>
  )
}

export function Contact() {
  const { copyText } = useToast()
  const { ref: sectionRef, active, activeRef } = useInViewActive<HTMLElement>("120px 0px")
  const signalRef = useRef<SignalFieldHandle>(null)

  const firePulseFromEvent = (
    e: { clientX?: number; clientY?: number },
    accent: "amber" | "crimson" | "emerald" = "amber"
  ) => {
    signalRef.current?.triggerPulse(e.clientX, e.clientY, accent)
  }

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative bg-[#0D0D10] text-[#F8F7F4] py-12 md:py-18 overflow-hidden"
    >
      <SignalFieldCanvas ref={signalRef} active={active} activeRef={activeRef} />
      <StudioSpotlight tint="rgba(220, 38, 38, 0.09)" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-10">
        <div className="grid lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-5">
            <ScrollHeaderParallax>
              <div className="text-[11px] font-[JetBrains_Mono] tracking-[0.2em] uppercase text-[#F59E0B] font-semibold">
                <SplitFlapText text="§ 05 — SIGNAL" />
              </div>
            </ScrollHeaderParallax>

            <KineticBuildHeadline />

            <p className="max-w-xl text-[#D6D3CD] leading-relaxed text-base sm:text-lg" data-cursor="text">
              Open to software engineering, AI automation, and full-stack product internships for 2026. Reach out directly or tap anywhere on the field to send a signal pulse.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Magnetic strength={0.25}>
                <SpecularAction
                  as="a"
                  href={`mailto:${IDENTITY.email}`}
                  glowColor="rgba(255, 255, 255, 0.72)"
                  onHoverPulse={(e) => {
                    playHover()
                    firePulseFromEvent(e, "amber")
                  }}
                  onClick={(e) => {
                    playClick()
                    firePulseFromEvent(e, "amber")
                  }}
                  className="group min-h-[48px] inline-flex items-center px-6 py-3 bg-[#D97706] text-[#0D0D10] hover:bg-[#F59E0B] text-xs sm:text-sm font-bold tracking-[0.06em] uppercase transition-colors shadow-[0_12px_30px_rgba(217,119,6,0.28)]"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send Email</span>
                  <ArrowUpRight className="w-4 h-4" />
                </SpecularAction>
              </Magnetic>

              <Magnetic strength={0.18}>
                <SpecularAction
                  glowColor="rgba(245, 158, 11, 0.55)"
                  onHoverPulse={(e) => {
                    playHover()
                    firePulseFromEvent(e, "crimson")
                  }}
                  onClick={(e) => {
                    playClick()
                    firePulseFromEvent(e, "amber")
                    copyText(IDENTITY.email, "Email")
                  }}
                  className="min-h-[48px] inline-flex items-center px-5 py-3 border border-white/20 bg-[#18181D] hover:border-[#F59E0B] text-xs font-[JetBrains_Mono] text-[#F8F7F4] transition-colors"
                >
                  <Copy className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Copy Email</span>
                </SpecularAction>
              </Magnetic>

              <Magnetic strength={0.18}>
                <SpecularAction
                  glowColor="rgba(16, 185, 129, 0.55)"
                  onHoverPulse={(e) => {
                    playHover()
                    firePulseFromEvent(e, "emerald")
                  }}
                  onClick={(e) => {
                    playClick()
                    firePulseFromEvent(e, "emerald")
                    copyText(IDENTITY.phone, "Phone")
                  }}
                  className="min-h-[48px] inline-flex items-center px-5 py-3 border border-white/20 bg-[#18181D] hover:border-[#10B981] text-xs font-[JetBrains_Mono] text-[#F8F7F4] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Copy Phone</span>
                </SpecularAction>
              </Magnetic>
            </div>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <button
              type="button"
              onClick={(e) => firePulseFromEvent(e, "amber")}
              data-cursor="link"
              className="min-h-[44px] inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-[#F59E0B]/35 bg-[#0D0D10]/70 hover:border-[#F59E0B] text-[11px] font-[JetBrains_Mono] uppercase tracking-[0.14em] text-[#FDE68A] transition-colors"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F59E0B] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F59E0B]" />
              </span>
              <span>Emit Signal Pulse</span>
            </button>
          </div>
        </div>

        <footer className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 items-start pt-8 border-t border-white/12">
          <div className="space-y-2.5">
            <div className="font-[JetBrains_Mono] text-[10px] tracking-[0.2em] uppercase text-[#A19E95]">
              Direct Contact
            </div>
            <button
              type="button"
              onClick={() => copyText(IDENTITY.email, "Email")}
              data-cursor="link"
              className="min-h-[44px] flex items-center gap-2 text-left font-[Inter] font-semibold text-sm sm:text-base border-b border-white/20 pb-1.5 hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors break-all"
            >
              <span>{IDENTITY.email}</span>
              <Copy className="w-3.5 h-3.5 shrink-0 opacity-70" />
            </button>
            <button
              type="button"
              onClick={() => copyText(IDENTITY.phone, "Phone")}
              data-cursor="link"
              className="min-h-[44px] flex items-center gap-2 text-left font-[JetBrains_Mono] text-sm border-b border-white/20 pb-1.5 hover:border-[#10B981] hover:text-[#10B981] transition-colors"
            >
              <span>{IDENTITY.phone}</span>
              <Copy className="w-3.5 h-3.5 shrink-0 opacity-70" />
            </button>
          </div>

          <div className="space-y-2.5">
            <div className="font-[JetBrains_Mono] text-[10px] tracking-[0.2em] uppercase text-[#A19E95]">
              Channels
            </div>
            <div className="flex flex-col gap-1 text-sm">
              <a
                href={IDENTITY.github}
                target="_blank"
                rel="noreferrer"
                data-cursor="link"
                className="min-h-[44px] inline-flex items-center gap-2 border-b border-white/15 w-fit hover:text-[#F59E0B] hover:border-[#F59E0B] transition-colors"
              >
                <span>GitHub (@Atharva2636)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={IDENTITY.linkedin}
                target="_blank"
                rel="noreferrer"
                data-cursor="link"
                className="min-h-[44px] inline-flex items-center gap-2 border-b border-white/15 w-fit hover:text-[#10B981] hover:border-[#10B981] transition-colors"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={IDENTITY.livePortfolio}
                target="_blank"
                rel="noreferrer"
                data-cursor="link"
                className="min-h-[44px] inline-flex items-center gap-2 border-b border-white/15 w-fit hover:text-[#818CF8] hover:border-[#4F46E5] transition-colors"
              >
                <span>Live Portfolio</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <div className="font-[JetBrains_Mono] text-[10px] tracking-[0.2em] uppercase text-[#A19E95]">
              Local Time &amp; Status
            </div>
            <MumbaiClock />
            <div className="font-[JetBrains_Mono] text-[11px] tracking-[0.12em] uppercase text-[#A19E95] space-y-1 pt-1">
              <div>{IDENTITY.name} · 2026</div>
              <div>{IDENTITY.location}</div>
            </div>
          </div>
        </footer>
      </div>
    </section>
  )
}

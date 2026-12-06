import { useEffect, useRef, useState } from "react"
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react"
import { ArrowDown, Copy, Search } from "lucide-react"
import profile from "../../../imports/nobg.png"
import { ImageWithFallback } from "../figma/ImageWithFallback"
import { HeroAtmosphere } from "../HeroAtmosphere"
import { Magnetic } from "../MagneticButton"
import { SplitFlapText } from "../SplitFlapText"
import { StudioSpotlight } from "../StudioSpotlight"
import { IDENTITY } from "../../data/portfolio"
import { useToast } from "../ToastProvider"
import { scrollToSection } from "../../lib/useLenis"

export function Hero({ onOpenCommand }: { onOpenCommand: () => void }) {
  const root = useRef<HTMLElement>(null!)
  const { copyText } = useToast()
  const [finePointer, setFinePointer] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine) and (hover: hover)")
    const sync = () => setFinePointer(window.innerWidth >= 1024 && mq.matches)
    sync()
    mq.addEventListener("change", sync)
    window.addEventListener("resize", sync, { passive: true })
    return () => {
      mq.removeEventListener("change", sync)
      window.removeEventListener("resize", sync)
    }
  }, [])

  const { scrollYProgress } = useScroll({
    target: root,
    offset: ["start start", "end start"],
  })
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 150, damping: 24 })
  const titleScrollY = useTransform(smoothScroll, [0, 1], [0, 64])
  const titleScrollX = useTransform(smoothScroll, [0, 1], [0, -22])
  const portraitScrollY = useTransform(smoothScroll, [0, 1], [0, 86])

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 20, mass: 1 })
  const sy = useSpring(my, { stiffness: 120, damping: 20, mass: 1 })
  const tx = useTransform(sx, [-0.5, 0.5], [-14, 14])
  const ty = useTransform(sy, [-0.5, 0.5], [-8, 8])
  const headX = useTransform(sx, [-0.5, 0.5], [8, -8])

  const onMove = (e: React.PointerEvent) => {
    if (!finePointer || e.pointerType === "touch") return
    const r = root.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  const onLeave = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <section
      id="hero"
      ref={root}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative overflow-hidden text-[#F8F7F4] bg-[#0D0D10] pt-18 sm:pt-24 md:pt-26 pb-7 md:pb-12 md:min-h-[92svh] flex flex-col justify-between"
    >
      <HeroAtmosphere />
      <StudioSpotlight tint="rgba(245, 158, 11, 0.12)" />

      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="inline-flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.06em] uppercase font-[JetBrains_Mono] text-[#A19E95] mb-2.5 sm:mb-5">
          <span className="inline-block w-2 h-2 rounded-full bg-[#F59E0B]" />
          <SplitFlapText text={IDENTITY.title.toUpperCase()} className="text-[#F8F7F4]" />
          <span className="text-white/25">·</span>
          <span>{IDENTITY.location}</span>
        </div>

        <motion.h1
          style={
            finePointer
              ? { x: headX, y: titleScrollY }
              : { y: titleScrollY, x: titleScrollX }
          }
          className="font-[Unbounded] leading-[0.88] tracking-[-0.04em] max-w-full"
          data-cursor="text"
        >
          <span className="block overflow-hidden pb-1">
            <motion.span
              initial={{ y: "105%" }}
              animate={{ y: "0%" }}
              transition={{ type: "spring", stiffness: 220, damping: 26, delay: 0.04 }}
              className="block whitespace-nowrap text-[#F8F7F4]"
              style={{ fontSize: "clamp(36px, 11vw, 184px)", fontWeight: 800 }}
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
                fontSize: "clamp(26px, 9vw, 158px)",
                fontWeight: 700,
              }}
            >
              {IDENTITY.lastName}
            </motion.span>
          </span>
        </motion.h1>
      </div>

      {/* Clean cutout portrait (NO blur box behind it) */}
      <motion.div
        style={
          finePointer
            ? { x: tx, y: portraitScrollY }
            : { y: portraitScrollY }
        }
        className="relative mx-auto mt-1 mb-1 w-[78vw] max-w-[300px] sm:w-[54vw] sm:max-w-[330px] md:my-0 md:mx-0 md:absolute md:right-[4%] lg:right-[6%] md:top-[16%] md:w-[30vw] md:max-w-[430px] md:aspect-[4/5] z-20 pointer-events-none"
      >
        <motion.div style={finePointer ? { y: ty } : undefined} className="w-full h-full">
          <ImageWithFallback
            src={profile}
            alt="Atharva Somwanshi portrait"
            className="w-full h-full object-contain object-bottom drop-shadow-[0_24px_48px_rgba(0,0,0,0.6)]"
            style={{
              maskImage: "linear-gradient(to bottom, black 88%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, black 88%, transparent 100%)",
            }}
          />
        </motion.div>
      </motion.div>

      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-12 lg:px-16 mt-1 md:mt-14">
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
                  onClick={() => scrollToSection("work")}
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
                onClick={() => copyText(IDENTITY.email, "Email")}
                data-cursor="link"
                className="min-h-[44px] px-4 py-2.5 rounded-full border border-white/15 bg-white/[0.05] hover:border-[#F59E0B]/70 text-xs font-[JetBrains_Mono] text-[#F8F7F4] inline-flex items-center gap-2 transition-colors"
              >
                <Copy className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span className="truncate max-w-[200px] sm:max-w-none">{IDENTITY.email}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCommand}
                data-cursor="link"
                className="min-h-[44px] px-4 py-2.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#4F46E5] text-xs font-[JetBrains_Mono] text-[#A19E95] hover:text-[#F8F7F4] hidden sm:inline-flex items-center gap-2 transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-[#818CF8]" />
                <span>Cmd+K</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-6 flex flex-wrap gap-2 justify-start md:justify-end text-[11px] tracking-[0.06em] uppercase font-[JetBrains_Mono]">
            <span className="min-h-[40px] px-3.5 py-2 inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] text-[#F8F7F4]">
              9.24 · SFIT B.Tech
            </span>
            <span className="min-h-[40px] px-3.5 py-2 inline-flex items-center rounded-full border border-[#F59E0B]/35 bg-[#D97706]/15 text-[#FCD34D] font-medium">
              7.00 · IIT-M BS
            </span>
            <span className="min-h-[40px] px-3.5 py-2 inline-flex items-center rounded-full border border-[#059669]/40 bg-[#059669]/15 text-[#6EE7B7] font-medium">
              {IDENTITY.availability}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

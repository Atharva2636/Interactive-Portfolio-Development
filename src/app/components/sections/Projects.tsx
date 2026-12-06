import { useMemo, useRef, useState } from "react"
import { motion, useScroll, useTransform } from "motion/react"
import { ArrowUpRight, Github, Layers, Monitor, ShieldCheck } from "lucide-react"
import { PROJECTS, ProjectCategory, ProjectItem } from "../../data/portfolio"
import { playClick, playHover } from "../../utils/sound"
import { ScrollHeaderParallax, WordReveal } from "../Reveal"
import { SplitFlapText } from "../SplitFlapText"
import { StudioSpotlight } from "../StudioSpotlight"

type FilterOption = "All" | ProjectCategory

const FILTERS: FilterOption[] = ["All", "Security", "Full-Stack", "Desktop"]

function getProjectStyle(p: ProjectItem) {
  if (p.category === "Security") {
    return {
      accent: "#E11D48",
      pillClass: "border-rose-500/40 bg-rose-500/15 text-rose-300",
      btnStyle: { backgroundColor: "#E11D48", color: "#FFFFFF" },
      dotColor: "#E11D48",
    }
  }
  if (p.category === "Full-Stack") {
    if (p.id === "travello") {
      return {
        accent: "#10B981",
        pillClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
        btnStyle: { backgroundColor: "#059669", color: "#FFFFFF" },
        dotColor: "#10B981",
      }
    }
    return {
      accent: "#6366F1",
      pillClass: "border-indigo-400/40 bg-indigo-500/15 text-indigo-300",
      btnStyle: { backgroundColor: "#4F46E5", color: "#FFFFFF" },
      dotColor: "#6366F1",
    }
  }
  return {
    accent: "#F59E0B",
    pillClass: "border-amber-500/40 bg-amber-500/15 text-amber-300",
    btnStyle: { backgroundColor: "#D97706", color: "#0D0D10" },
    dotColor: "#F59E0B",
  }
}

function StickyProjectCard({
  p,
  index,
  total,
  onSelect,
}: {
  p: ProjectItem
  index: number
  total: number
  onSelect: (project: ProjectItem) => void
}) {
  const cardRef = useRef<HTMLDivElement>(null!)
  const pointerGuardRef = useRef({
    down: false,
    x: 0,
    y: 0,
    moved: false,
    handledByPointerUp: false,
  })
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start start", "end start"],
  })

  const targetScale = total > 1 && index < total - 1 ? 0.972 : 1
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale])
  const yShift = useTransform(scrollYProgress, [0, 1], [0, -8])
  const st = getProjectStyle(p)

  return (
    <div
      ref={cardRef}
      className="sticky"
      style={{
        top: `calc(68px + ${Math.min(index, 5) * 14}px)`,
        zIndex: index + 1,
      }}
    >
      <motion.article
        style={{ scale, y: yShift, touchAction: "pan-y" }}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") playHover()
        }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("a, button")) return
          pointerGuardRef.current = {
            down: true,
            x: e.clientX,
            y: e.clientY,
            moved: false,
            handledByPointerUp: false,
          }
        }}
        onPointerMove={(e) => {
          const g = pointerGuardRef.current
          if (!g.down) return
          if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 12) {
            g.moved = true
          }
        }}
        onPointerCancel={() => {
          pointerGuardRef.current.down = false
          pointerGuardRef.current.moved = true
        }}
        onPointerUp={(e) => {
          const g = pointerGuardRef.current
          if (!g.down) return
          g.down = false
          const dist = Math.hypot(e.clientX - g.x, e.clientY - g.y)
          if (!g.moved && dist <= 12) {
            g.handledByPointerUp = true
            playClick()
            onSelect(p)
          }
        }}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a, button")) return
          const g = pointerGuardRef.current
          if (g.handledByPointerUp) {
            g.handledByPointerUp = false
            return
          }
          if (!g.moved) {
            playClick()
            onSelect(p)
          }
          g.moved = false
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            playClick()
            onSelect(p)
          }
        }}
        data-cursor="project"
        className="group relative rounded-2xl overflow-hidden border border-white/12 bg-[#151519] p-5 sm:p-8 flex flex-col justify-between gap-6 cursor-pointer shadow-[0_22px_54px_rgba(0,0,0,0.5)] hover:border-white/30 transition-colors"
      >
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-15 pointer-events-none group-hover:opacity-25 transition-opacity"
          style={{ backgroundColor: st.accent }}
        />

        <div className="relative z-10 grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span
                className={`font-[JetBrains_Mono] text-[11px] tracking-[0.08em] uppercase px-3 py-1 rounded-full border font-semibold ${st.pillClass}`}
              >
                {p.category === "Desktop" ? "Desktop App" : p.category}
              </span>
              <span className="font-[JetBrains_Mono] text-[11px] tracking-[0.08em] uppercase text-[#A19E95]">
                {p.subtitle}
              </span>
              <span className="font-[JetBrains_Mono] text-[11px] text-[#A19E95] ml-auto lg:hidden">
                {p.n} / 07
              </span>
            </div>

            <h3 className="font-[Inter] text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-[#F8F7F4] group-hover:text-[#F59E0B] transition-colors">
              {p.title}
            </h3>

            <p className="text-[#D6D3CD] leading-relaxed text-sm sm:text-base max-w-2xl">
              {p.summary}
            </p>
          </div>

          <div className="lg:col-span-5 space-y-3 lg:pl-5 lg:border-l lg:border-white/10">
            <div className="hidden lg:flex items-center justify-between font-[JetBrains_Mono] text-xs text-[#A19E95]">
              <span>KEY HIGHLIGHTS</span>
              <span>{p.n} / 07</span>
            </div>
            <ul className="space-y-2">
              {p.highlights.map((h) => (
                <li
                  key={h}
                  className="flex items-center gap-2.5 font-[Inter] text-xs sm:text-sm text-[#E7E5E0]"
                >
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: st.dotColor }}
                  />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
          <div className="flex flex-wrap gap-1.5">
            {p.stack.map((t) => (
              <span
                key={t}
                className="font-[JetBrains_Mono] text-[11px] px-2.5 py-1 rounded-full border border-white/12 bg-white/[0.04] text-[#E7E5E0]"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {p.liveUrl ? (
              <a
                href={p.liveUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                data-cursor="link"
                style={st.btnStyle}
                className="min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold tracking-[0.06em] uppercase inline-flex items-center gap-1.5 hover:brightness-110 transition-all"
              >
                <span>Live</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ) : p.category === "Desktop" ? (
              <span className="min-h-[44px] px-3.5 py-2 rounded-full border border-amber-500/30 bg-amber-500/10 font-[JetBrains_Mono] text-[11px] uppercase inline-flex items-center gap-1.5 text-amber-300">
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop App</span>
              </span>
            ) : (
              <span className="min-h-[44px] px-3.5 py-2 rounded-full border border-rose-500/35 bg-rose-500/15 font-[JetBrains_Mono] text-[11px] uppercase inline-flex items-center gap-1.5 text-rose-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>DAST Engine</span>
              </span>
            )}

            <a
              href={p.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              data-cursor="link"
              aria-label={`${p.title} on GitHub`}
              className="min-h-[44px] px-3.5 py-2 rounded-full border border-white/15 bg-white/[0.04] hover:bg-[#F8F7F4] hover:text-[#0D0D10] font-[JetBrains_Mono] text-[11px] uppercase inline-flex items-center gap-1.5 text-[#F8F7F4] transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>

            <span className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.04em] uppercase text-[#A19E95] group-hover:text-[#F8F7F4]">
              <Layers className="w-3.5 h-3.5" style={{ color: st.accent }} />
              <span>Deep-Dive →</span>
            </span>
          </div>
        </div>
      </motion.article>
    </div>
  )
}

export function Projects({ onSelectProject }: { onSelectProject: (p: ProjectItem) => void }) {
  const [filter, setFilter] = useState<FilterOption>("All")

  const counts = useMemo(() => {
    return {
      All: PROJECTS.length,
      Security: PROJECTS.filter((p) => p.category === "Security").length,
      "Full-Stack": PROJECTS.filter((p) => p.category === "Full-Stack").length,
      Desktop: PROJECTS.filter((p) => p.category === "Desktop").length,
    }
  }, [])

  const visible = useMemo(() => {
    if (filter === "All") return PROJECTS
    return PROJECTS.filter((p) => p.category === filter)
  }, [filter])

  return (
    <section
      id="work"
      className="relative bg-[#0D0D10] text-[#F8F7F4] py-12 md:py-16 overflow-x-clip"
    >
      <StudioSpotlight tint="rgba(217, 119, 6, 0.09)" />
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8 md:mb-10">
          <div className="space-y-2.5">
            <ScrollHeaderParallax>
              <div className="text-[11px] font-[JetBrains_Mono] tracking-[0.2em] uppercase text-[#F59E0B] font-semibold">
                <SplitFlapText text="§ 03 — SYSTEMS & WORK" />
              </div>
            </ScrollHeaderParallax>
            <WordReveal
              text="Selected work."
              className="font-[Unbounded] leading-[0.94] tracking-[-0.035em] text-[#F8F7F4]"
              style={{ fontSize: "clamp(30px, 4.6vw, 66px)", fontWeight: 700 }}
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl border border-white/12 bg-[#151519] w-fit max-w-full"
          >
            {FILTERS.map((tab) => {
              const active = filter === tab
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playClick()
                    setFilter(tab)
                  }}
                  data-cursor="link"
                  className={`relative min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl font-[Inter] text-xs font-semibold tracking-[0.04em] uppercase transition-colors ${
                    active ? "text-[#0D0D10]" : "text-[#A19E95] hover:text-[#F8F7F4]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-project-filter"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-[#F59E0B]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{tab}</span>
                    <span className="font-[JetBrains_Mono] text-[11px] opacity-80">
                      {counts[tab]}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div key={filter} className="space-y-6 pb-8">
          {visible.map((p, idx) => (
            <StickyProjectCard
              key={p.id}
              p={p}
              index={idx}
              total={visible.length}
              onSelect={onSelectProject}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

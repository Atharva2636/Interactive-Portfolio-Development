import { useState } from "react"
import { motion } from "motion/react"
import { LEADERSHIP } from "../data/portfolio"
import { playClick, playHover } from "../utils/sound"

interface StripStyle {
  pillBg: string
  pillBorder: string
  pillText: string
  sweep: string
  rail: string
}

const STRIP_STYLES: StripStyle[] = [
  {
    pillBg: "linear-gradient(135deg, #FDE68A 0%, #F59E0B 55%, #D97706 100%)",
    pillBorder: "#B45309",
    pillText: "#0D0D10",
    sweep: "linear-gradient(90deg, rgba(245,158,11,0.12) 0%, rgba(16,185,129,0.08) 65%, transparent 100%)",
    rail: "#D97706",
  },
  {
    pillBg: "linear-gradient(135deg, #27272A 0%, #141417 65%, #3F3F46 100%)",
    pillBorder: "#52525B",
    pillText: "#F8F7F4",
    sweep: "linear-gradient(90deg, rgba(16,185,129,0.12) 0%, rgba(245,158,11,0.08) 65%, transparent 100%)",
    rail: "#059669",
  },
  {
    pillBg: "linear-gradient(135deg, #F1F5F9 0%, #CBD5E1 55%, #D6D3D1 100%)",
    pillBorder: "#94A3B8",
    pillText: "#0F172A",
    sweep: "linear-gradient(90deg, rgba(245,158,11,0.12) 0%, rgba(16,185,129,0.08) 65%, transparent 100%)",
    rail: "#D97706",
  },
  {
    pillBg: "linear-gradient(135deg, #6EE7B7 0%, #10B981 55%, #047857 100%)",
    pillBorder: "#065F46",
    pillText: "#042F2E",
    sweep: "linear-gradient(90deg, rgba(16,185,129,0.13) 0%, rgba(245,158,11,0.08) 65%, transparent 100%)",
    rail: "#059669",
  },
]

export function LeadershipStrips() {
  const [activeIdx, setActiveIdx] = useState<number>(0)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  return (
    <div className="rounded-2xl border border-[#E4DFD7] bg-white overflow-hidden shadow-sm divide-y divide-[#E4DFD7]">
      {LEADERSHIP.map((item, idx) => {
        const st = STRIP_STYLES[idx % STRIP_STYLES.length]
        const isLit = hoveredIdx === idx || activeIdx === idx

        return (
          <button
            key={item.title}
            type="button"
            onClick={() => {
              playClick()
              setActiveIdx(idx)
            }}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") {
                playHover()
                setHoveredIdx(idx)
              }
            }}
            onPointerLeave={() => setHoveredIdx(null)}
            data-cursor="link"
            aria-pressed={activeIdx === idx}
            className="group relative w-full min-h-[48px] text-left px-5 sm:px-8 py-6 sm:py-7 overflow-hidden transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
          >
            {/* Smooth horizontal amber/emerald illumination sweep on hover or tap */}
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{
                opacity: isLit ? 1 : 0,
                x: isLit ? "0%" : "-8%",
              }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0"
              style={{ background: st.sweep }}
            />

            {/* Left accent bar indicator */}
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{
                scaleY: isLit ? 1 : 0.2,
                opacity: isLit ? 1 : 0.25,
              }}
              transition={{ duration: 0.22 }}
              className="pointer-events-none absolute left-0 top-3 bottom-3 w-1 rounded-r-full origin-center"
              style={{ backgroundColor: st.rail }}
            />

            <div className="relative z-10 grid md:grid-cols-12 gap-3 md:gap-6 items-start md:items-center">
              <div className="md:col-span-6 flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-[JetBrains_Mono] text-xs font-bold tracking-[0.14em] text-[#57534E]">
                    0{idx + 1}
                  </span>
                  <span
                    className="inline-flex items-center px-3 py-1 rounded-full border font-[JetBrains_Mono] text-[11px] font-bold uppercase tracking-[0.12em] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
                    style={{
                      background: st.pillBg,
                      borderColor: st.pillBorder,
                      color: st.pillText,
                    }}
                  >
                    {item.tag}
                  </span>
                </div>

                <h3
                  className={`font-[Unbounded] text-lg sm:text-2xl font-bold tracking-[-0.02em] leading-snug transition-colors ${
                    isLit ? "text-[#0D0D10]" : "text-[#111114]"
                  }`}
                >
                  {item.title}
                </h3>
              </div>

              <div className="md:col-span-6 flex items-center justify-between gap-4">
                <p className="font-[Inter] text-sm sm:text-base leading-relaxed text-[#3F3F46]">
                  {item.detail}
                </p>
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}

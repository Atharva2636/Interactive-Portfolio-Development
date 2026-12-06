import { useCallback, useEffect, useRef, useState } from "react"
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react"
import { Award, RotateCcw, Sparkles } from "lucide-react"
import { PROJECTS, SKILL_GROUPS } from "../../data/portfolio"
import { useInViewActive } from "../../lib/useInViewActive"
import { LeadershipStrips } from "../LeadershipStrips"
import { playClick, playKeycapBounce, playKeycapThock } from "../../utils/sound"
import { RotaryCertDial } from "../RotaryCertDial"
import { ScrollHeaderParallax, ScrollLift, WordReveal } from "../Reveal"

const ALL_SKILLS_TICKER = SKILL_GROUPS.flatMap((g) => g.items)
const DOT_COLORS = ["#F59E0B", "#059669", "#DC2626", "#4F46E5"]

function VelocityTicker({
  items,
  baseVelocity = -6,
}: {
  items: string[]
  baseVelocity?: number
}) {
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 350 })
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false })

  const dirRef = useRef(1)
  useAnimationFrame((_, delta) => {
    const dt = Math.min(delta, 50) / 1000
    const vf = velocityFactor.get()
    if (vf < 0) dirRef.current = -1
    else if (vf > 0) dirRef.current = 1

    let moveBy = dirRef.current * baseVelocity * dt
    moveBy += dirRef.current * moveBy * Math.min(Math.abs(vf), 4)

    let next = baseX.get() + moveBy
    if (next <= -50) next += 50
    if (next >= 0) next -= 50
    baseX.set(next)
  })

  const x = useTransform(baseX, (v) => `${v}%`)

  return (
    <div className="overflow-hidden w-full border-b border-[#E4DFD7] bg-[#0D0D10] text-[#F8F7F4] py-3.5 select-none">
      <motion.div style={{ x }} className="flex w-max items-center whitespace-nowrap">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-6 pr-6">
            {items.map((skill, idx) => (
              <span key={`${dup}-${skill}-${idx}`} className="inline-flex items-center gap-6">
                <span className="font-[Inter] font-semibold text-xs sm:text-sm tracking-[0.08em] uppercase text-[#F8F7F4]">
                  {skill}
                </span>
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: DOT_COLORS[idx % DOT_COLORS.length] }}
                />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  )
}

interface KeycapBody {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  dragging: boolean
  pointerId: number
  startX: number
  startY: number
  lastX: number
  lastY: number
  moved: boolean
}

const KEYCAP_STYLES = [
  {
    bg: "linear-gradient(180deg, #F59E0B 0%, #D97706 100%)",
    lip: "#92400E",
    text: "#0D0D10",
    border: "#B45309",
  },
  {
    bg: "linear-gradient(180deg, #27272A 0%, #141417 100%)",
    lip: "#000000",
    text: "#F8F7F4",
    border: "#3F3F46",
  },
  {
    bg: "linear-gradient(180deg, #10B981 0%, #059669 100%)",
    lip: "#064E3B",
    text: "#FFFFFF",
    border: "#047857",
  },
  {
    bg: "linear-gradient(180deg, #FFFFFF 0%, #F1EFEA 100%)",
    lip: "#D6D1C7",
    text: "#111114",
    border: "#DDD7CD",
  },
]

function MechanicalKeycapTray({
  category,
  items,
  resetSignal,
}: {
  category: string
  items: string[]
  resetSignal: number
}) {
  const { ref: boardRef, active, activeRef } = useInViewActive<HTMLDivElement>("80px 0px")
  const capRefs = useRef<(HTMLButtonElement | null)[]>([])
  const bodiesRef = useRef<KeycapBody[]>([])
  const [pressedIdx, setPressedIdx] = useState<number | null>(null)

  const initBodies = useCallback(() => {
    const el = boardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const bw = Math.max(280, rect.width)
    const bh = Math.max(220, rect.height)
    const pad = 12
    const cols = bw < 500 ? 2 : Math.min(4, Math.max(2, Math.floor(bw / 155)))

    bodiesRef.current = items.map((label, i) => {
      const capEl = capRefs.current[i]
      const w = capEl ? Math.max(66, capEl.offsetWidth) : Math.max(72, label.length * 9 + 34)
      const h = capEl ? Math.max(42, capEl.offsetHeight) : 44
      const col = i % cols
      const row = Math.floor(i / cols)
      const cellW = (bw - pad * 2) / cols
      const x = Math.max(pad, Math.min(bw - w - pad, pad + col * cellW + (cellW - w) * 0.5))
      const y = Math.max(pad, Math.min(bh - h - pad, pad + 12 + row * 66))
      return {
        x,
        y,
        vx: (i % 2 === 0 ? 1 : -1) * 0.35,
        vy: 0.2,
        w,
        h,
        dragging: false,
        pointerId: -1,
        startX: 0,
        startY: 0,
        lastX: 0,
        lastY: 0,
        moved: false,
      }
    })
  }, [boardRef, items])

  useEffect(() => {
    // Re-initialize after layout settles so offsetWidth matches actual keycap DOM size
    const id = window.setTimeout(initBodies, 30)
    const ro = new ResizeObserver(initBodies)
    if (boardRef.current) ro.observe(boardRef.current)
    return () => {
      window.clearTimeout(id)
      ro.disconnect()
    }
  }, [boardRef, initBodies, resetSignal])

  useEffect(() => {
    let raf = 0
    let lastTime = performance.now()

    const step = (now: number) => {
      if (!activeRef.current) return
      const el = boardRef.current
      if (el && bodiesRef.current.length === items.length) {
        const dt = Math.max(0.4, Math.min((now - lastTime) / 16.667, 2.0))
        lastTime = now
        const bw = el.clientWidth
        const bh = el.clientHeight
        const pad = 10
        const bodies = bodiesRef.current

        // Integrate velocities & wall collisions
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i]
          if (b.dragging) continue

          // Gentle cushioned float + slight downward settle
          b.vy += 0.045 * dt
          b.vx *= Math.pow(0.985, dt)
          b.vy *= Math.pow(0.985, dt)
          b.x += b.vx * dt
          b.y += b.vy * dt

          if (b.x < pad) {
            b.x = pad
            if (Math.abs(b.vx) > 2.2) playKeycapBounce()
            b.vx = Math.abs(b.vx) * 0.78
          } else if (b.x + b.w > bw - pad) {
            b.x = Math.max(pad, bw - pad - b.w)
            if (Math.abs(b.vx) > 2.2) playKeycapBounce()
            b.vx = -Math.abs(b.vx) * 0.78
          }

          if (b.y < pad) {
            b.y = pad
            if (Math.abs(b.vy) > 2.2) playKeycapBounce()
            b.vy = Math.abs(b.vy) * 0.72
          } else if (b.y + b.h > bh - pad) {
            b.y = Math.max(pad, bh - pad - b.h)
            if (Math.abs(b.vy) > 2.4) playKeycapBounce()
            b.vy = -Math.abs(b.vy) * 0.55
            if (Math.abs(b.vy) < 0.25) b.vy = 0
          }
        }

        // Elastic AABB separation between keycaps
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i]
            const b = bodies[j]
            const cxA = a.x + a.w * 0.5
            const cyA = a.y + a.h * 0.5
            const cxB = b.x + b.w * 0.5
            const cyB = b.y + b.h * 0.5
            const dx = cxB - cxA
            const dy = cyB - cyA
            const overlapX = (a.w + b.w) * 0.5 + 8 - Math.abs(dx)
            const overlapY = (a.h + b.h) * 0.5 + 8 - Math.abs(dy)

            if (overlapX > 0 && overlapY > 0) {
              if (overlapX < overlapY) {
                const dir = dx >= 0 ? 1 : -1
                const push = overlapX * 0.5
                if (!a.dragging) a.x -= dir * push
                if (!b.dragging) b.x += dir * push
                const avgV = (a.vx - b.vx) * 0.45
                if (!a.dragging) a.vx -= dir * Math.abs(avgV)
                if (!b.dragging) b.vx += dir * Math.abs(avgV)
              } else {
                const dir = dy >= 0 ? 1 : -1
                const push = overlapY * 0.5
                if (!a.dragging) a.y -= dir * push
                if (!b.dragging) b.y += dir * push
                const avgV = (a.vy - b.vy) * 0.45
                if (!a.dragging) a.vy -= dir * Math.abs(avgV)
                if (!b.dragging) b.vy += dir * Math.abs(avgV)
              }
            }
          }
        }

        // Apply strictly GPU translate3d (no scale on text!)
        for (let i = 0; i < bodies.length; i++) {
          const cap = capRefs.current[i]
          const b = bodies[i]
          if (cap) {
            cap.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`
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
  }, [active, activeRef, boardRef, items.length])

  const onCapDown = (i: number, e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setPressedIdx(i)
    playKeycapThock()
    const b = bodiesRef.current[i]
    if (!b) return
    b.dragging = true
    b.pointerId = e.pointerId
    b.startX = e.clientX
    b.startY = e.clientY
    b.lastX = e.clientX
    b.lastY = e.clientY
    b.moved = false
    b.vx = 0
    b.vy = 0
  }

  const onCapMove = (i: number, e: React.PointerEvent<HTMLButtonElement>) => {
    const b = bodiesRef.current[i]
    const el = boardRef.current
    if (!b || !el || !b.dragging || b.pointerId !== e.pointerId) return
    const dx = e.clientX - b.lastX
    const dy = e.clientY - b.lastY
    if (Math.hypot(e.clientX - b.startX, e.clientY - b.startY) > 5) {
      b.moved = true
    }
    b.lastX = e.clientX
    b.lastY = e.clientY
    b.x = Math.max(8, Math.min(el.clientWidth - b.w - 8, b.x + dx))
    b.y = Math.max(8, Math.min(el.clientHeight - b.h - 8, b.y + dy))
    b.vx = Math.max(-16, Math.min(16, dx * 0.9))
    b.vy = Math.max(-16, Math.min(16, dy * 0.9))
  }

  const onCapUp = (i: number, e: React.PointerEvent<HTMLButtonElement>) => {
    setPressedIdx((prev) => (prev === i ? null : prev))
    const b = bodiesRef.current[i]
    if (!b || !b.dragging) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {}
    b.dragging = false
    if (!b.moved) {
      // Tactile keycap hop on quick click/tap
      playKeycapBounce()
      b.vy = -5.2
      b.vx = (i % 2 === 0 ? 1 : -1) * 2.4
    } else if (Math.hypot(b.vx, b.vy) > 3.5) {
      playKeycapBounce()
    }
  }

  return (
    <div className="rounded-2xl border border-[#E4DFD7] overflow-hidden shadow-sm bg-white">
      <div className="px-4 sm:px-5 py-2.5 border-b border-[#E4DFD7] bg-[#FAF8F4] flex items-center justify-between gap-2">
        <span className="font-[JetBrains_Mono] text-[11px] tracking-[0.12em] uppercase text-[#57534E]">
          Press, drag &amp; bounce keycaps · <strong className="text-[#111114]">{category}</strong>
        </span>
        <span className="font-[JetBrains_Mono] text-[11px] text-[#57534E]">
          {items.length} keys
        </span>
      </div>

      <div
        ref={boardRef}
        className="relative h-[265px] sm:h-[295px] overflow-hidden select-none"
        style={{
          background:
            "repeating-linear-gradient(0deg, transparent 0 31px, rgba(17,17,20,0.035) 31px 32px), repeating-linear-gradient(90deg, transparent 0 31px, rgba(17,17,20,0.035) 31px 32px), #FFFFFF",
        }}
      >
        {items.map((skill, idx) => {
          const st = KEYCAP_STYLES[idx % KEYCAP_STYLES.length]
          const isPressed = pressedIdx === idx
          return (
            <button
              key={`${category}-${skill}`}
              ref={(el) => {
                capRefs.current[idx] = el
              }}
              type="button"
              onPointerDown={(e) => onCapDown(idx, e)}
              onPointerMove={(e) => onCapMove(idx, e)}
              onPointerUp={(e) => onCapUp(idx, e)}
              onPointerCancel={(e) => onCapUp(idx, e)}
              data-cursor="drag"
              className="absolute top-0 left-0 rounded-xl border px-3.5 sm:px-4 py-2.5 font-[Inter] text-xs sm:text-sm font-bold tracking-[-0.01em] cursor-grab active:cursor-grabbing whitespace-nowrap"
              style={{
                touchAction: "none",
                background: st.bg,
                color: st.text,
                borderColor: st.border,
                marginTop: isPressed ? "3px" : "0px",
                boxShadow: isPressed
                  ? `inset 0 1px 0 rgba(255,255,255,0.4), 0 1px 0 ${st.lip}, 0 3px 6px rgba(17,17,20,0.16)`
                  : `inset 0 1px 0 rgba(255,255,255,0.45), 0 5px 0 ${st.lip}, 0 10px 18px rgba(17,17,20,0.14)`,
              }}
            >
              {skill}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function Skills() {
  // Physics Tray is FIRST tab and DEFAULT active view
  const [mode, setMode] = useState<"playground" | "grouped">("playground")
  const [activeGroupId, setActiveGroupId] = useState<string>(SKILL_GROUPS[0].id)
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)

  const activeGroup = SKILL_GROUPS.find((g) => g.id === activeGroupId) ?? SKILL_GROUPS[0]

  const matchingProjects = selectedSkill
    ? PROJECTS.filter((p) =>
        p.stack.some(
          (s) =>
            s.toLowerCase().includes(selectedSkill.toLowerCase()) ||
            selectedSkill.toLowerCase().includes(s.toLowerCase())
        )
      )
    : []

  return (
    <section
      id="skills"
      className="relative bg-[#F7F5F0] text-[#111114] pt-0 pb-12 md:pb-16"
    >
      <VelocityTicker items={ALL_SKILLS_TICKER} baseVelocity={-6.5} />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16 pt-12 md:pt-14 space-y-12 md:space-y-14">
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <ScrollHeaderParallax>
                <div className="text-[11px] font-[JetBrains_Mono] tracking-[0.2em] uppercase text-[#D97706] font-semibold">
                  § 04 — Toolbelt &amp; Credentials
                </div>
              </ScrollHeaderParallax>
              <WordReveal
                text="Technical stack."
                className="font-[Unbounded] leading-[0.94] tracking-[-0.035em] text-[#111114]"
                style={{ fontSize: "clamp(28px, 4.4vw, 60px)", fontWeight: 700 }}
              />
            </div>

            <div className="flex items-center gap-1.5 p-1.5 rounded-2xl border border-[#E4DFD7] bg-white w-fit shadow-sm">
              {(
                [
                  { id: "playground", label: "Physics Tray" },
                  { id: "grouped", label: "Grouped" },
                ] as const
              ).map((tab) => {
                const active = mode === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playClick()
                      setMode(tab.id)
                    }}
                    data-cursor="link"
                    className={`relative min-h-[44px] px-4 py-2 rounded-xl font-[Inter] text-xs font-semibold tracking-[0.04em] uppercase transition-colors ${
                      active ? "text-[#0D0D10]" : "text-[#57534E] hover:text-[#111114]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="skills-mode-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-xl bg-[#F59E0B]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {mode === "playground" ? (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap gap-2">
                  {SKILL_GROUPS.map((g) => {
                    const active = g.id === activeGroup.id
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          playClick()
                          setActiveGroupId(g.id)
                        }}
                        className={`min-h-[44px] px-4 py-2 rounded-full border font-[Inter] text-xs font-semibold transition-colors ${
                          active
                            ? "bg-[#111114] text-white border-[#111114]"
                            : "bg-white text-[#57534E] border-[#E4DFD7] hover:border-[#111114]/40 hover:text-[#111114]"
                        }`}
                      >
                        {g.category}
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playKeycapBounce()
                    setResetKey((k) => k + 1)
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-full border border-[#E4DFD7] bg-white hover:border-[#D97706] hover:text-[#D97706] font-[JetBrains_Mono] text-xs uppercase inline-flex items-center gap-2 text-[#111114] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <MechanicalKeycapTray
                category={activeGroup.category}
                items={activeGroup.items}
                resetSignal={resetKey}
              />
            </div>
          ) : (
            <div className="space-y-4">
              {selectedSkill && (
                <div className="rounded-2xl border border-[#E4DFD7] bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-[JetBrains_Mono]">
                    <span className="text-[#57534E]">Skill filter: </span>
                    <span className="font-semibold text-[#D97706]">{selectedSkill}</span>
                    <span className="text-[#57534E]">
                      {matchingProjects.length > 0
                        ? ` — used in ${matchingProjects.map((p) => p.title).join(", ")}`
                        : " — core engineering toolkit"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedSkill(null)}
                    className="min-h-[36px] px-3 rounded-full border border-[#E4DFD7] text-[11px] font-[JetBrains_Mono] uppercase hover:bg-[#111114] hover:text-white transition-colors"
                  >
                    Clear
                  </button>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                {SKILL_GROUPS.map((group, gIdx) => (
                  <ScrollLift key={group.id}>
                    <div className="h-full rounded-2xl border border-[#E4DFD7] bg-white p-5 sm:p-6 shadow-sm space-y-4">
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E4DFD7]">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="inline-block w-2 h-2 rounded-full"
                            style={{ backgroundColor: DOT_COLORS[gIdx % DOT_COLORS.length] }}
                          />
                          <h3 className="font-[Inter] text-sm sm:text-base font-bold tracking-tight text-[#111114]">
                            {group.category}
                          </h3>
                        </div>
                        <span className="font-[JetBrains_Mono] text-[11px] text-[#57534E]">
                          {group.items.length}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {group.items.map((skill) => {
                          const isSelected = selectedSkill === skill
                          return (
                            <button
                              key={skill}
                              type="button"
                              onClick={() =>
                                setSelectedSkill((prev) => (prev === skill ? null : skill))
                              }
                              data-cursor="link"
                              className={`min-h-[44px] px-4 py-2 rounded-full border font-[Inter] text-xs font-semibold transition-colors ${
                                isSelected
                                  ? "bg-[#D97706] text-white border-[#D97706]"
                                  : "bg-[#FAF8F4] text-[#111114] border-[#E4DFD7] hover:border-[#D97706] hover:bg-[#FFFBEB]"
                              }`}
                            >
                              {skill}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </ScrollLift>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Certifications & Programs (Full Width) stacked cleanly above Leadership & Activities */}
        <div className="space-y-12 pt-8 border-t border-[#E4DFD7]">
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-[JetBrains_Mono] text-xs tracking-[0.18em] uppercase text-[#047857] font-bold">
              <Award className="w-4 h-4" />
              <span>Certifications &amp; Programs · Rotary Bezel</span>
            </div>
            <RotaryCertDial />
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 font-[JetBrains_Mono] text-xs tracking-[0.18em] uppercase text-[#B91C1C] font-bold">
              <Sparkles className="w-4 h-4" />
              <span>Leadership &amp; Activities</span>
            </div>
            <LeadershipStrips />
          </div>
        </div>
      </div>
    </section>
  )
}

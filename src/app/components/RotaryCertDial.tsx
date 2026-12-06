import { useRef, useState } from "react"
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { CERTIFICATIONS } from "../data/portfolio"
import { playTick } from "../utils/sound"

const STEP_DEG = 360 / CERTIFICATIONS.length

export function RotaryCertDial() {
  const bezelRef = useRef<HTMLDivElement>(null!)
  const [activeIndex, setActiveIndex] = useState(0)
  const rawAngle = useMotionValue(0)
  const smoothAngle = useSpring(rawAngle, { stiffness: 260, damping: 24, mass: 0.7 })

  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startPointerAngle: 0,
    startValue: 0,
    moved: false,
  })

  const selectIndex = (nextIdx: number) => {
    const normalized = ((nextIdx % CERTIFICATIONS.length) + CERTIFICATIONS.length) % CERTIFICATIONS.length
    if (normalized !== activeIndex) playTick()
    setActiveIndex(normalized)
    // Snap cleanly via shortest rotational path
    const cur = rawAngle.get()
    const target = -normalized * STEP_DEG
    const delta = ((((target - cur) % 360) + 540) % 360) - 180
    rawAngle.set(cur + delta)
  }

  const getPointerAngle = (clientX: number, clientY: number) => {
    const rect = bezelRef.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startPointerAngle: getPointerAngle(e.clientX, e.clientY),
      startValue: rawAngle.get(),
      moved: false,
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d.active || d.pointerId !== e.pointerId) return
    const curAngle = getPointerAngle(e.clientX, e.clientY)
    let diff = curAngle - d.startPointerAngle
    if (diff > 180) diff -= 360
    if (diff < -180) diff += 360
    if (Math.abs(diff) > 3) d.moved = true

    const nextAngle = d.startValue + diff
    rawAngle.set(nextAngle)

    const snappedIdx =
      ((Math.round(-nextAngle / STEP_DEG) % CERTIFICATIONS.length) + CERTIFICATIONS.length) %
      CERTIFICATIONS.length
    if (snappedIdx !== activeIndex) {
      playTick()
      setActiveIndex(snappedIdx)
    }
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d.active) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {}
    d.active = false
    const snappedIdx =
      ((Math.round(-rawAngle.get() / STEP_DEG) % CERTIFICATIONS.length) + CERTIFICATIONS.length) %
      CERTIFICATIONS.length
    selectIndex(snappedIdx)
  }

  const activeCert = CERTIFICATIONS[activeIndex]

  return (
    <div className="rounded-2xl border border-[#E4DFD7] bg-white p-5 sm:p-7 lg:p-8 shadow-sm">
      <div className="grid lg:grid-cols-12 gap-7 lg:gap-9 items-center">
        {/* Machined Watch Bezel Dial — Left on Desktop, Top on Mobile */}
        <div className="lg:col-span-4 flex flex-col items-center gap-4">
          <div className="relative w-[240px] h-[240px] sm:w-[264px] sm:h-[264px] flex items-center justify-center">
            {/* Static top index marker */}
            <div
              aria-hidden="true"
              className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[7px] border-r-[7px] border-t-[10px] border-l-transparent border-r-transparent border-t-[#D97706]"
            />

            {/* Rotatable Machined Outer Ring */}
            <motion.div
              ref={bezelRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              style={{ rotate: smoothAngle, touchAction: "none" }}
              data-cursor="drag"
              aria-label="Rotatable certification dial"
              className="relative w-full h-full rounded-full cursor-grab active:cursor-grabbing select-none shadow-[inset_0_2px_6px_rgba(255,255,255,0.22),0_14px_30px_rgba(17,17,20,0.2)]"
            >
              <div
                className="w-full h-full rounded-full border-2 border-[#2A2926]"
                style={{
                  background:
                    "conic-gradient(from 0deg, #1E1D1B, #2E2C29, #17171A, #2B2926, #1E1D1B)",
                }}
              >
                {/* 28 knurled perimeter ticks */}
                {Array.from({ length: 28 }).map((_, i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    className="absolute left-1/2 top-1.5 -translate-x-1/2 origin-[50%_114px] sm:origin-[50%_126px] w-[1.5px] h-2 bg-white/25"
                    style={{ transform: `rotate(${(i * 360) / 28}deg)` }}
                  />
                ))}

                {/* 7 clickable certification detent notches */}
                {CERTIFICATIONS.map((cert, i) => {
                  const isCurrent = i === activeIndex
                  const deg = i * STEP_DEG
                  return (
                    <button
                      key={cert.title}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => selectIndex(i)}
                      aria-label={`Select certification ${i + 1}: ${cert.title}`}
                      className="absolute left-1/2 top-3 -translate-x-1/2 origin-[50%_108px] sm:origin-[50%_120px] w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-[JetBrains_Mono] font-bold transition-colors"
                      style={{ transform: `rotate(${deg}deg)` }}
                    >
                      <span
                        className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-colors ${
                          isCurrent
                            ? "bg-[#F59E0B] text-[#0D0D10]"
                            : "bg-white/12 text-[#F8F7F4]/85 hover:bg-white/25"
                        }`}
                        style={{ transform: `rotate(${-deg}deg)` }}
                      >
                        {i + 1}
                      </span>
                    </button>
                  )
                })}
              </div>
            </motion.div>

            {/* Fixed Inner Watch Face */}
            <div className="pointer-events-none absolute w-[132px] h-[132px] sm:w-[144px] sm:h-[144px] rounded-full bg-[#0D0D10] border border-white/15 flex flex-col items-center justify-center text-center p-3 shadow-[inset_0_4px_12px_rgba(0,0,0,0.6)]">
              <span className="font-[JetBrains_Mono] text-[10px] tracking-[0.16em] uppercase text-[#A19E95]">
                CREDENTIAL
              </span>
              <span className="font-[Inter] text-2xl sm:text-3xl font-bold tabular-nums text-[#F8F7F4] leading-tight">
                0{activeIndex + 1}
                <span className="text-xs text-[#A19E95] font-normal"> / 0{CERTIFICATIONS.length}</span>
              </span>
              <span className="font-[JetBrains_Mono] text-[10px] tracking-[0.12em] uppercase text-[#F59E0B] mt-0.5">
                SPIN OR TAP
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => selectIndex(activeIndex - 1)}
              aria-label="Previous certification"
              data-cursor="link"
              className="min-h-[44px] min-w-[44px] rounded-full border border-[#E4DFD7] bg-[#FAF8F4] hover:border-[#D97706] hover:text-[#D97706] inline-flex items-center justify-center text-[#111114] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 px-2">
              {CERTIFICATIONS.map((c, i) => (
                <button
                  key={c.title}
                  type="button"
                  onClick={() => selectIndex(i)}
                  aria-label={`Jump to certification ${i + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    i === activeIndex ? "w-6 bg-[#D97706]" : "w-2.5 bg-[#E4DFD7] hover:bg-[#A19E95]"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => selectIndex(activeIndex + 1)}
              aria-label="Next certification"
              data-cursor="link"
              className="min-h-[44px] min-w-[44px] rounded-full border border-[#E4DFD7] bg-[#FAF8F4] hover:border-[#D97706] hover:text-[#D97706] inline-flex items-center justify-center text-[#111114] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Full-Width High-Contrast Credential Readout + Uncut 7-Item List */}
        <div className="lg:col-span-8 space-y-5">
          <div className="min-h-[152px] rounded-2xl border border-[#E4DFD7] bg-[#FAF8F4] p-5 sm:p-6 flex flex-col justify-between gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCert.title}
                initial={{ opacity: 0.2, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0.2, y: -6 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-[JetBrains_Mono] text-xs tracking-[0.14em] uppercase text-[#B45309] font-bold">
                    {activeCert.issuer}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {activeCert.badge && (
                      <span className="font-[JetBrains_Mono] text-xs uppercase px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-[#047857] font-bold">
                        {activeCert.badge}
                      </span>
                    )}
                    {activeCert.date && (
                      <span className="font-[JetBrains_Mono] text-xs font-medium text-[#3F3F46]">
                        {activeCert.date}
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="font-[Inter] text-xl sm:text-2xl font-bold leading-snug text-[#111114]">
                  {activeCert.title}
                </h3>
              </motion.div>
            </AnimatePresence>

            <div className="pt-3 border-t border-[#E4DFD7] flex items-center justify-between text-xs font-[JetBrains_Mono] text-[#3F3F46]">
              <span>VERIFIED CERTIFICATION</span>
              <span className="font-semibold text-[#111114]">
                0{activeIndex + 1} / 0{CERTIFICATIONS.length}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2" role="listbox" aria-label="Certifications list">
            {CERTIFICATIONS.map((c, idx) => {
              const isSelected = idx === activeIndex
              return (
                <button
                  key={c.title}
                  type="button"
                  onClick={() => selectIndex(idx)}
                  className={`cert-list-item w-full min-h-[48px] text-left px-4 py-3 rounded-xl border font-[Inter] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-4 transition-colors ${
                    isSelected
                      ? "bg-[#111114] border-[#111114] text-[#F8F7F4]"
                      : "bg-white border-[#E4DFD7] text-[#111114] hover:border-[#D97706] hover:bg-[#FAF8F4]"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`font-[JetBrains_Mono] text-xs font-semibold pt-0.5 shrink-0 ${
                        isSelected ? "text-[#F59E0B]" : "text-[#71717A]"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="text-sm sm:text-[15px] font-semibold leading-snug">
                      {c.title}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pl-6 sm:pl-0 shrink-0">
                    {c.badge && (
                      <span
                        className={`font-[JetBrains_Mono] text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          isSelected
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                            : "bg-emerald-50 text-[#047857] border border-emerald-200"
                        }`}
                      >
                        {c.badge}
                      </span>
                    )}
                    <span
                      className={`font-[JetBrains_Mono] text-xs font-medium ${
                        isSelected ? "text-[#E5E2DC]" : "text-[#3F3F46]"
                      }`}
                    >
                      {c.issuer}
                      {c.date ? ` · ${c.date}` : ""}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

import { useRef } from "react"
import { motion } from "motion/react"

const SKILLS = [
  { l: "Python", t: "12%", x: "8%", c: "#ff5b3a", r: -6 },
  { l: "Java", t: "28%", x: "32%", c: "#0a0a0d", r: 4 },
  { l: "React", t: "8%", x: "58%", c: "#3a5bff", r: -3 },
  { l: "Node.js", t: "44%", x: "10%", c: "#0a0a0d", r: 6 },
  { l: "SQL", t: "62%", x: "30%", c: "#ff5b3a", r: -8 },
  { l: "Machine Learning", t: "30%", x: "62%", c: "#0a0a0d", r: 2 },
  { l: "Git", t: "52%", x: "70%", c: "#3a5bff", r: 8 },
  { l: "TypeScript", t: "70%", x: "55%", c: "#0a0a0d", r: -4 },
  { l: "Tailwind", t: "20%", x: "80%", c: "#ff5b3a", r: 5 },
  { l: "Figma", t: "75%", x: "82%", c: "#3a5bff", r: -6 },
]

export function Skills() {
  const ref = useRef<HTMLDivElement>(null!)
  return (
    <section className="relative px-6 md:px-12 lg:px-16 py-20 bg-[#f3f1ec] text-[#0a0a0d]">
      <div className="grid md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4 space-y-3">
          <div data-reveal className="text-[11px] tracking-[0.35em] uppercase opacity-60">§ 04 — Toolbelt</div>
          <h2 data-reveal data-split="true" className="font-[Unbounded] leading-[0.9] tracking-[-0.04em]" style={{ fontSize: "clamp(30px, 4.4vw, 68px)", fontWeight: 700 }}>
            Drag me around.
          </h2>
          <p data-reveal className="opacity-70 leading-relaxed max-w-sm" data-cursor="text">
            Tactile, physics-driven inventory of the kit I reach for daily. Grab any chip — they remember where you leave them.
          </p>
        </div>
        <div ref={ref} className="md:col-span-8 relative h-[440px] md:h-[520px] rounded-[28px] border-2 border-black overflow-hidden" style={{ background: "repeating-linear-gradient(0deg, transparent 0 39px, rgba(0,0,0,0.06) 39px 40px), repeating-linear-gradient(90deg, transparent 0 39px, rgba(0,0,0,0.06) 39px 40px), #fff" }}>
          {SKILLS.map((s) => (
            <motion.div
              key={s.l}
              drag
              dragConstraints={ref}
              dragElastic={0.35}
              dragMomentum
              dragTransition={{ bounceStiffness: 280, bounceDamping: 16, power: 0.4 }}
              whileDrag={{ scale: 1.08, zIndex: 50 }}
              initial={{ rotate: s.r, opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 18, delay: Math.random() * 0.3 }}
              viewport={{ once: true }}
              data-cursor="drag"
              className="absolute font-[Unbounded] px-5 py-3 rounded-full border-2 border-black cursor-grab active:cursor-grabbing select-none shadow-[6px_6px_0_0_rgba(0,0,0,1)] hover:shadow-[10px_10px_0_0_rgba(0,0,0,1)] transition-shadow"
              style={{ top: s.t, left: s.x, background: s.c, color: s.c === "#0a0a0d" ? "#fff" : "#0a0a0d", fontWeight: 700, letterSpacing: "0.04em" }}
            >
              {s.l}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

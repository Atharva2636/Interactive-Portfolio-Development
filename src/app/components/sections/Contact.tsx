import { motion } from "motion/react"
import resume from "../../../imports/Atharva_Somwanshi_Resume__1_.pdf"
import { Magnetic } from "../MagneticButton"

export function Contact() {
  return (
    <section className="relative px-6 md:px-12 lg:px-16 py-20 min-h-[80svh] flex flex-col justify-between gap-10 bg-[#0a0a0d] text-white overflow-hidden">
      <div className="absolute -top-32 -right-32 w-[60vw] h-[60vw] rounded-full blur-3xl opacity-25" style={{ background: "radial-gradient(circle, #ff5b3a, transparent 70%)" }} />
      <div className="absolute -bottom-40 -left-40 w-[50vw] h-[50vw] rounded-full blur-3xl opacity-20" style={{ background: "radial-gradient(circle, #3a5bff, transparent 70%)" }} />

      <div className="relative space-y-6">
        <div data-reveal className="text-[11px] tracking-[0.35em] uppercase opacity-60">§ 05 — Signal</div>
        <h2 data-reveal data-split="true" className="font-[Unbounded] leading-[0.88] tracking-[-0.05em]" style={{ fontSize: "clamp(36px, 7.4vw, 132px)", fontWeight: 800 }}>
          Let's collaborate.
        </h2>
        <p data-reveal className="max-w-xl opacity-75 leading-relaxed text-lg" data-cursor="text">
          Open to internships, collaborations, and ambitious product builds where engineering, data, and motion converge.
        </p>
        <Magnetic strength={0.5}>
          <motion.a
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            href="mailto:atharva@example.com"
            className="inline-flex items-center gap-3 mt-6 px-7 py-4 rounded-full bg-[#ff5b3a] text-black font-[Unbounded] tracking-[0.2em] uppercase text-sm shadow-[8px_8px_0_0_rgba(255,255,255,0.15)]"
            data-cursor="link"
          >
            Start a project <span>→</span>
          </motion.a>
        </Magnetic>
      </div>

      <div className="relative grid md:grid-cols-3 gap-10 items-end pt-10 border-t border-white/15">
        <div data-reveal className="space-y-2">
          <div className="text-[10px] tracking-[0.3em] uppercase opacity-60">Direct</div>
          <a href="mailto:atharva@example.com" className="block font-[Unbounded] text-xl md:text-2xl border-b border-white/30 pb-2" data-cursor="link">atharva@example.com</a>
        </div>
        <div data-reveal className="space-y-2">
          <div className="text-[10px] tracking-[0.3em] uppercase opacity-60">Channels</div>
          <div className="flex flex-col gap-1.5">
            <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" className="border-b border-white/30 pb-1 w-fit" data-cursor="link">LinkedIn ↗</a>
            <a href="https://github.com/" target="_blank" rel="noreferrer" className="border-b border-white/30 pb-1 w-fit" data-cursor="link">GitHub ↗</a>
            <a href={resume} target="_blank" rel="noreferrer" className="border-b border-white/30 pb-1 w-fit" data-cursor="link">Résumé ↗</a>
          </div>
        </div>
        <div data-reveal className="space-y-2 text-[10px] tracking-[0.25em] uppercase opacity-60">
          <div>Atharva Somwanshi · 2026</div>
          <div>Built · React · Motion · GSAP · Lenis</div>
          <div>© All vectors reserved</div>
        </div>
      </div>
    </section>
  )
}

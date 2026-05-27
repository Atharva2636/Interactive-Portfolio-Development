import { useRef } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "motion/react"
import profile from "../../../imports/nobg.png"
import { ImageWithFallback } from "../figma/ImageWithFallback"
import { Magnetic } from "../MagneticButton"

export function Hero() {
  const root = useRef<HTMLElement>(null!)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 18, mass: 1 })
  const sy = useSpring(my, { stiffness: 120, damping: 18, mass: 1 })
  const rotY = useTransform(sx, [-0.5, 0.5], [-22, 22])
  const rotX = useTransform(sy, [-0.5, 0.5], [16, -16])
  const tx = useTransform(sx, [-0.5, 0.5], [-30, 30])
  const ty = useTransform(sy, [-0.5, 0.5], [-20, 20])
  const headX = useTransform(sx, [-0.5, 0.5], [22, -22])

  const onMove = (e: React.PointerEvent) => {
    const r = root.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  return (
    <section ref={root} onPointerMove={onMove} className="relative min-h-[100svh] overflow-hidden text-white" style={{ background: "#0a0a0d" }}>
      <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle at 25% 30%, #ff5b3a 0%, transparent 40%), radial-gradient(circle at 75% 70%, #3a5bff 0%, transparent 45%)" }} />
      <div className="absolute inset-0 opacity-[0.04] mix-blend-overlay" style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")" }} />

      <nav className="relative z-30 flex justify-between items-center px-6 md:px-12 lg:px-16 py-5 text-[11px] tracking-[0.3em] uppercase">
        <Magnetic strength={0.5}><div className="font-[Unbounded] flex items-center gap-2" data-cursor="link"><span className="inline-block w-2 h-2 rounded-full bg-[#ff5b3a]" />AS<span className="opacity-50">/26</span></div></Magnetic>
        <div className="hidden md:flex gap-7 opacity-80">
          {["Work", "About", "Experience", "Contact"].map((t) => (
            <Magnetic key={t}><span data-cursor="link">{t}</span></Magnetic>
          ))}
        </div>
      </nav>

      <div className="relative z-10 px-6 md:px-12 lg:px-16 pt-8 md:pt-14">
        <motion.h1 style={{ x: headX }} className="font-[Unbounded] leading-[0.82] tracking-[-0.05em] whitespace-nowrap" data-cursor="text">
          <span className="block" style={{ fontSize: "clamp(44px, 12.4vw, 220px)", fontWeight: 800 }}>ATHARVA</span>
          <span className="block italic -mt-1 md:-mt-2" style={{ fontSize: "clamp(36px, 10.4vw, 188px)", fontWeight: 700, color: "#ff5b3a" }}>SOMWANSHI</span>
        </motion.h1>
      </div>

      <motion.div
        style={{ rotateX: rotX, rotateY: rotY, x: tx, y: ty, transformPerspective: 1400 }}
        className="absolute right-[2%] md:right-[4%] top-[20%] md:top-[16%] w-[46vw] md:w-[32vw] max-w-[480px] aspect-[4/5] z-20 pointer-events-none"
      >
        <ImageWithFallback src={profile} alt="Atharva" className="w-full h-full object-contain drop-shadow-[0_30px_60px_rgba(255,91,58,0.35)]" />
      </motion.div>

      <div className="absolute bottom-0 left-0 right-0 px-6 md:px-12 lg:px-16 pb-6 z-20">
        <div className="grid md:grid-cols-12 gap-4 items-end">
          <p className="md:col-span-5 leading-relaxed opacity-80 max-w-md text-sm" data-cursor="text">
            Computer Engineering @ SFIT × BS Data Science @ IIT Madras. I architect living interfaces at the seam of code, data, and motion.
          </p>
          <div className="md:col-span-4 md:col-start-9 flex flex-wrap gap-2 justify-start md:justify-end text-[10px] tracking-[0.3em] uppercase">
            <Magnetic><span data-cursor="link" className="px-4 py-2 rounded-full border border-white/25 backdrop-blur-md bg-white/5">9.41 · SFIT</span></Magnetic>
            <Magnetic><span data-cursor="link" className="px-4 py-2 rounded-full border border-white/25 backdrop-blur-md bg-white/5">7.00 · IIT-M</span></Magnetic>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between text-[10px] tracking-[0.3em] uppercase opacity-60">
          <span>Scroll · drag · explore</span>
          <motion.span animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>↓</motion.span>
        </div>
      </div>
    </section>
  )
}

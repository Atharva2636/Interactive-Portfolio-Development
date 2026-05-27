import { useRef, useState, useEffect } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "motion/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

const PROJECTS = [
  { n: "01", title: "TRAVELLO", subtitle: "Centralized E-Ticketing", desc: "A single source of truth for Mumbai's tourist circuit — multi-role auth, instant settlement, mobile-first.", tech: ["Next.js", "Node.js", "MongoDB"], url: "https://travello.site/", accent: "#ff5b3a" },
  { n: "02", title: "CLICKME", subtitle: "Interactive Reflex Game", desc: "Tkinter desktop game weaponising attention — dynamic targets, event-driven scoring, OOP core.", tech: ["Python", "Tkinter", "OOP"], url: null, accent: "#3a5bff" },
  { n: "03", title: "PRODMANAGER", subtitle: "Product Management Software", desc: "Java + JSON architecture modelled in Mermaid for end-to-end product lifecycle orchestration.", tech: ["Java", "JSON", "Swing"], url: null, accent: "#ff5b3a" },
  { n: "04", title: "QUIZ PLATFORM", subtitle: "Academic Assessment Tool", desc: "OOP-driven assessment engine with timed flows, role dashboards, analytics-ready event streams.", tech: ["Java", "OOP", "SQL"], url: null, accent: "#3a5bff" },
]

function Card({ p }: { p: (typeof PROJECTS)[number] }) {
  const ref = useRef<HTMLDivElement>(null!)
  const [hover, setHover] = useState(false)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 200, damping: 22 })
  const sy = useSpring(my, { stiffness: 200, damping: 22 })
  const rotY = useTransform(sx, [-0.5, 0.5], [12, -12])
  const rotX = useTransform(sy, [-0.5, 0.5], [-10, 10])
  const tz = useSpring(0, { stiffness: 220, damping: 24 })
  const parallaxX = useTransform(sx, [-0.5, 0.5], [-14, 14])
  const parallaxY = useTransform(sy, [-0.5, 0.5], [-8, 8])

  const onMove = (e: React.PointerEvent) => {
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onEnter = () => {
    setHover(true)
    tz.set(40)
  }
  const onLeave = () => {
    setHover(false)
    mx.set(0)
    my.set(0)
    tz.set(0)
  }

  return (
    <motion.div
      ref={ref}
      data-pcard
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      data-cursor="project"
      style={{ rotateX: rotX, rotateY: rotY, z: tz, transformPerspective: 1400, transformStyle: "preserve-3d" }}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="relative aspect-[5/6] rounded-[28px] overflow-hidden border-2 border-black bg-white"
    >
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ background: useTransform([sx, sy], ([x, y]) => `radial-gradient(circle at ${50 + (x as number) * 60}% ${50 + (y as number) * 60}%, ${p.accent}26 0%, transparent 55%)`) }}
      />
      <motion.div className="absolute inset-0 p-7 md:p-9 flex flex-col justify-between" style={{ x: parallaxX, y: parallaxY, z: 20 }}>
        <div className="flex justify-between items-start text-[10px] tracking-[0.3em] uppercase">
          <span>{p.subtitle}</span>
          <span className="font-[JetBrains_Mono]">{p.n} / 04</span>
        </div>
        <div className="space-y-5">
          <motion.h3
            animate={{ y: hover ? -6 : 0, color: hover ? p.accent : "#0a0a0d" }}
            transition={{ type: "spring", stiffness: 240, damping: 22 }}
            className="font-[Unbounded] leading-[0.88] tracking-[-0.04em]"
            style={{ fontSize: "clamp(26px, 3.2vw, 52px)", fontWeight: 800 }}
          >
            {p.title}
          </motion.h3>
          <p className="opacity-75 leading-relaxed max-w-md text-sm md:text-base">{p.desc}</p>
          <div className="flex flex-wrap gap-2 pt-2">
            {p.tech.map((t) => (
              <span key={t} className="text-[10px] tracking-[0.25em] uppercase px-3 py-1 rounded-full border border-black/40">{t}</span>
            ))}
          </div>
          {p.url && (
            <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[11px] tracking-[0.3em] uppercase border-b border-black/60 pb-1 mt-3 w-fit" data-cursor="link">
              Visit Live <span>→</span>
            </a>
          )}
        </div>
      </motion.div>
      <div
        className="absolute -bottom-2 -right-2 font-[Unbounded] leading-none tracking-tight pointer-events-none select-none"
        style={{ fontSize: "clamp(160px, 20vw, 320px)", fontWeight: 900, color: p.accent, opacity: hover ? 0.14 : 0.06, transition: "opacity .5s" }}
      >
        {p.n}
      </div>
    </motion.div>
  )
}

export function Projects() {
  const root = useRef<HTMLDivElement>(null!)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-pcard]").forEach((el, i) => {
        gsap.from(el, {
          y: 100,
          opacity: 0,
          duration: 1.2,
          ease: "expo.out",
          delay: (i % 2) * 0.1,
          scrollTrigger: { trigger: el, start: "top 88%" },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section ref={root} className="relative px-6 md:px-12 lg:px-16 py-20 bg-[#f3f1ec] text-[#0a0a0d]">
      <div className="flex justify-between items-end mb-10 gap-6 flex-wrap">
        <div className="space-y-4">
          <div data-reveal className="text-[11px] tracking-[0.35em] uppercase opacity-60">§ 03 — Constellation</div>
          <h2 data-reveal data-split="true" className="font-[Unbounded] leading-[0.88] tracking-[-0.04em]" style={{ fontSize: "clamp(36px, 5.6vw, 92px)", fontWeight: 700 }}>
            Selected work.
          </h2>
        </div>
        <div data-reveal className="text-[11px] tracking-[0.3em] uppercase opacity-60 max-w-xs">
          Four shipped systems. Each rebuilt from the kernel up.
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-6 md:gap-8">
        {PROJECTS.map((p) => (
          <Card key={p.title} p={p} />
        ))}
      </div>
    </section>
  )
}

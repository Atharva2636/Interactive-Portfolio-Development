const STATS = [
  ["9.41", "B.Tech CSE · SFIT"],
  ["7.00", "BS Data Sci · IIT-M"],
  ["Java · Python", "Core Engineering"],
  ["React · Node", "Product Layer"],
]

export function About() {
  return (
    <section className="relative px-6 md:px-12 lg:px-16 py-20 bg-[#f3f1ec] text-[#0a0a0d]">
      <div className="grid md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4 md:sticky md:top-24 space-y-4">
          <div data-reveal className="text-[11px] tracking-[0.35em] uppercase opacity-60">§ 01 — Origin</div>
          <div data-reveal data-split="true" className="font-[Unbounded] leading-[0.95]" style={{ fontSize: "clamp(28px, 3vw, 42px)", fontWeight: 600 }}>
            A mind shaped between silicon and statistics.
          </div>
        </div>
        <div className="md:col-span-8 space-y-6">
          <h2 data-reveal data-split="true" className="font-[Unbounded] leading-[0.9] tracking-[-0.04em]" style={{ fontSize: "clamp(34px, 5.4vw, 88px)", fontWeight: 700 }}>
            I build digital things that feel alive.
          </h2>
          <p data-reveal className="opacity-75 leading-relaxed max-w-2xl text-lg" data-cursor="text">
            I'm Atharva — a Computer Engineering student at St. Francis Institute of Technology and a parallel BS in Data Science at IIT Madras. I ship products that scale, interfaces that breathe, and obsess over the seam where motion meets meaning.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-black/15">
            {STATS.map(([k, v]) => (
              <div key={v} data-reveal className="bg-[#f3f1ec] p-5 md:p-6 group transition-colors hover:bg-black hover:text-white" data-cursor="link">
                <div className="font-[Unbounded] leading-none tracking-tight" style={{ fontSize: "clamp(22px, 2.4vw, 36px)", fontWeight: 700 }}>{k}</div>
                <div className="text-[10px] tracking-[0.25em] uppercase opacity-60 group-hover:opacity-90 mt-3">{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

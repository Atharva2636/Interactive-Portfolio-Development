const ROLE = {
  org: "InAmigos Foundation",
  title: "Web Developer Intern",
  period: "May 2026 — Present",
  location: "Remote · India",
  summary: "Architecting scalable React / Node.js platforms for social-impact initiatives — translating mission briefs into shipped, accessible product surfaces.",
  bullets: [
    "Owning the foundation's public web stack on React + Node.js with a typed component system and motion language reused across teams.",
    "Building donor, volunteer, and program flows with end-to-end validation, analytics, and accessibility baked in by default.",
    "Codifying design tokens and interaction primitives into a shared kit with the design team to compress hand-off cycles.",
    "Mentoring junior contributors, reviewing PRs, and scoping features against quarterly impact KPIs.",
  ],
  stack: ["React", "Node.js", "TypeScript", "Tailwind", "SQL", "Figma"],
}

export function Experience() {
  return (
    <section className="relative px-6 md:px-12 lg:px-16 py-20 bg-[#f3f1ec] text-[#0a0a0d]">
      <div className="flex flex-col gap-3 mb-10">
        <div data-reveal className="text-[11px] tracking-[0.35em] uppercase opacity-60">§ 02 — Trajectory</div>
        <h2 data-reveal data-split="true" className="font-[Unbounded] leading-[0.9] tracking-[-0.04em]" style={{ fontSize: "clamp(36px, 5.6vw, 92px)", fontWeight: 700 }}>
          In the wild.
        </h2>
      </div>
      <div className="relative border-2 border-black rounded-[28px] overflow-hidden bg-white" data-cursor="project">
        <div className="grid md:grid-cols-12 border-b-2 border-black">
          <div className="md:col-span-3 p-6 md:p-8 border-r-2 border-black text-[11px] tracking-[0.3em] uppercase space-y-3">
            <div className="opacity-60">Period</div>
            <div>{ROLE.period}</div>
            <div className="opacity-60 pt-3">Location</div>
            <div>{ROLE.location}</div>
          </div>
          <div className="md:col-span-9 p-6 md:p-10">
            <div data-reveal data-split="true" className="font-[Unbounded] leading-[0.95] tracking-[-0.02em]" style={{ fontSize: "clamp(26px, 3.6vw, 58px)", fontWeight: 700 }}>
              {ROLE.title}
            </div>
            <div data-reveal className="mt-4 flex items-baseline gap-3">
              <span className="inline-block w-2 h-2 rounded-full bg-[#ff5b3a]" />
              <span className="font-[Unbounded] text-lg md:text-2xl">{ROLE.org}</span>
            </div>
          </div>
        </div>
        <div className="grid md:grid-cols-12">
          <div className="md:col-span-3 p-6 md:p-8 border-r-2 border-black bg-[#f3f1ec]">
            <div className="text-[11px] tracking-[0.3em] uppercase opacity-60 mb-4">Stack</div>
            <div className="flex flex-wrap gap-2">
              {ROLE.stack.map((s) => (
                <span key={s} data-reveal className="text-[10px] tracking-[0.25em] uppercase px-3 py-1 rounded-full border border-black/40">{s}</span>
              ))}
            </div>
          </div>
          <div className="md:col-span-9 p-6 md:p-10">
            <p data-reveal className="opacity-80 leading-relaxed text-lg max-w-3xl mb-8" data-cursor="text">{ROLE.summary}</p>
            <ul className="space-y-5">
              {ROLE.bullets.map((b, i) => (
                <li key={i} data-reveal className="grid grid-cols-[40px_1fr] gap-4 items-start" data-cursor="text">
                  <span className="font-[JetBrains_Mono] text-xs opacity-50 mt-1.5">/{String(i + 1).padStart(2, "0")}</span>
                  <span className="leading-relaxed opacity-90">{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

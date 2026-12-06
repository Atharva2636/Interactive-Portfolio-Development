import { EDUCATION, HERO_STATS, IDENTITY, PRIOR_ACADEMICS } from "../../data/portfolio"
import { ScrollHeaderParallax, ScrollLift, WordReveal } from "../Reveal"
import { SplitFlapText } from "../SplitFlapText"

export function About() {
  return (
    <section
      id="about"
      className="relative bg-[#F7F5F0] text-[#111114] py-12 md:py-16"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="grid md:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="md:col-span-4 md:sticky md:top-24 space-y-5">
            <ScrollHeaderParallax>
              <div className="text-[11px] font-[JetBrains_Mono] tracking-[0.2em] uppercase text-[#D97706] font-semibold">
                <SplitFlapText text="§ 01 — ORIGIN & EDUCATION" />
              </div>
            </ScrollHeaderParallax>
            <WordReveal
              text="Systems built from first principles."
              as="h2"
              className="font-[Unbounded] leading-[1.04] tracking-[-0.025em] text-[#111114]"
              style={{ fontSize: "clamp(24px, 2.5vw, 34px)", fontWeight: 700 }}
            />
            <ScrollLift>
              <div className="grid grid-cols-2 gap-px bg-[#E4DFD7] border border-[#E4DFD7] rounded-2xl overflow-hidden shadow-sm">
                {HERO_STATS.map((stat, idx) => (
                  <div
                    key={stat.label}
                    className="bg-white p-4 group transition-colors hover:bg-[#FFFBEB]"
                    data-cursor="link"
                  >
                    <div
                      className={`font-[Inter] text-2xl font-bold tracking-tight transition-colors ${
                        idx === 0
                          ? "text-[#111114] group-hover:text-[#D97706]"
                          : idx === 1
                          ? "text-[#111114] group-hover:text-[#059669]"
                          : idx === 2
                          ? "text-[#111114] group-hover:text-[#DC2626]"
                          : "text-[#111114] group-hover:text-[#4F46E5]"
                      }`}
                    >
                      {stat.value}
                    </div>
                    <div className="font-[JetBrains_Mono] text-[10px] tracking-[0.08em] uppercase text-[#57534E] mt-1.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollLift>
          </div>

          <div className="md:col-span-8 space-y-6">
            <WordReveal
              text="Scalable software meets disciplined engineering."
              className="font-[Unbounded] leading-[0.98] tracking-[-0.03em] text-[#111114]"
              style={{ fontSize: "clamp(26px, 4vw, 54px)", fontWeight: 700 }}
            />

            <p className="text-[#57534E] leading-relaxed max-w-2xl text-base sm:text-lg" data-cursor="text">
              {IDENTITY.summary}
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-1">
              {EDUCATION.map((edu, idx) => (
                <ScrollLift key={edu.institution}>
                  <article className="h-full rounded-2xl border border-[#E4DFD7] bg-white p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm hover:border-[#D97706]/50 transition-colors">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-[JetBrains_Mono] tracking-[0.12em] uppercase font-semibold">
                        <span className={idx === 0 ? "text-[#D97706]" : "text-[#059669]"}>
                          0{idx + 1}
                        </span>
                        <span className="text-[#57534E] font-normal">{edu.period}</span>
                      </div>
                      <h3 className="font-[Inter] text-base sm:text-lg font-bold leading-snug text-[#111114]">
                        {edu.institution}
                      </h3>
                      <p className="text-sm text-[#57534E] font-medium">{edu.degree}</p>
                    </div>

                    <div className="pt-3 border-t border-[#E4DFD7] space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-[JetBrains_Mono] text-[11px] uppercase tracking-[0.1em] text-[#57534E]">
                          CGPA
                        </span>
                        <span
                          className={`font-[Inter] text-xl font-bold ${
                            idx === 0 ? "text-[#D97706]" : "text-[#059669]"
                          }`}
                        >
                          {edu.cgpa}
                        </span>
                      </div>
                      {edu.breakdown && (
                        <div className="font-[JetBrains_Mono] text-[11px] text-[#57534E]">
                          {edu.breakdown}
                        </div>
                      )}
                      {edu.cgpaNote && (
                        <div className="font-[JetBrains_Mono] text-[11px] text-[#57534E]">
                          {edu.cgpaNote}
                        </div>
                      )}
                    </div>
                  </article>
                </ScrollLift>
              ))}
            </div>

            <ScrollLift>
              <div className="rounded-2xl border border-[#E4DFD7] bg-white px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <span className="font-[JetBrains_Mono] text-[11px] tracking-[0.12em] uppercase text-[#D97706] font-semibold">
                  Prior Academics
                </span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-[JetBrains_Mono] text-xs">
                  {PRIOR_ACADEMICS.map((item) => (
                    <span key={item.label} className="inline-flex items-center gap-1.5">
                      <span className="text-[#57534E]">{item.label}:</span>
                      <span className="font-semibold text-[#111114]">{item.value}</span>
                    </span>
                  ))}
                </div>
              </div>
            </ScrollLift>
          </div>
        </div>
      </div>
    </section>
  )
}

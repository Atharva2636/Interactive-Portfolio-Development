import { ArrowUpRight } from "lucide-react"
import { EXPERIENCE } from "../../data/portfolio"
import { PluckableString } from "../PluckableString"
import { ScrollHeaderParallax, ScrollLift, WordReveal } from "../Reveal"
import { SplitFlapText } from "../SplitFlapText"

export function Experience() {
  return (
    <section
      id="experience"
      className="relative bg-[#F7F5F0] text-[#111114] pb-12 md:pb-16"
    >
      <PluckableString
        bg="#F7F5F0"
        strokeColor="#059669"
        idleColor="rgba(17, 17, 20, 0.16)"
      />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16 pt-6 md:pt-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-2.5">
            <ScrollHeaderParallax>
              <div className="text-[11px] font-[JetBrains_Mono] tracking-[0.2em] uppercase text-[#059669] font-semibold">
                <SplitFlapText text="§ 02 — TRAJECTORY" />
              </div>
            </ScrollHeaderParallax>
            <WordReveal
              text="In the wild."
              className="font-[Unbounded] leading-[0.94] tracking-[-0.035em] text-[#111114]"
              style={{ fontSize: "clamp(30px, 4.6vw, 66px)", fontWeight: 700 }}
            />
          </div>
          <p className="font-[JetBrains_Mono] text-[11px] tracking-[0.12em] uppercase text-[#57534E] max-w-xs">
            Applied engineering across AI automation workflows and live web deployments.
          </p>
        </div>

        <div className="space-y-5">
          {EXPERIENCE.map((exp, idx) => (
            <ScrollLift key={exp.id}>
              <article
                className="relative border border-[#E4DFD7] rounded-2xl overflow-hidden bg-white shadow-sm hover:border-[#D97706]/40 transition-colors"
                data-cursor="project"
              >
                <div className="grid md:grid-cols-12 border-b border-[#E4DFD7]">
                  <div className="md:col-span-3 p-5 sm:p-6 md:border-r border-b md:border-b-0 border-[#E4DFD7] text-xs font-[JetBrains_Mono] space-y-2.5 bg-[#FAF8F4]">
                    <div>
                      <div className="text-[#57534E] text-[10px] uppercase tracking-[0.12em]">Period</div>
                      <div className="font-semibold text-[#111114] mt-0.5">{exp.period}</div>
                    </div>
                    <div>
                      <div className="text-[#57534E] text-[10px] uppercase tracking-[0.12em]">Location</div>
                      <div className="text-[#111114] mt-0.5">{exp.location}</div>
                    </div>
                  </div>

                  <div className="md:col-span-9 p-5 sm:p-7 flex flex-col justify-between gap-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h3 className="font-[Inter] text-xl sm:text-2xl font-bold leading-snug tracking-tight text-[#111114]">
                        {exp.role}
                      </h3>
                      <span
                        className={`font-[JetBrains_Mono] text-xs px-2.5 py-1 rounded-full border font-semibold ${
                          idx === 0
                            ? "border-amber-200 bg-amber-50 text-[#D97706]"
                            : "border-emerald-200 bg-emerald-50 text-[#059669]"
                        }`}
                      >
                        0{idx + 1} / 02
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className="inline-block w-2 h-2 rounded-full"
                        style={{ backgroundColor: idx === 0 ? "#D97706" : "#059669" }}
                      />
                      <span className="font-[Inter] text-sm sm:text-base font-semibold text-[#111114]">
                        {exp.organization}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-12">
                  <div className="md:col-span-3 p-5 sm:p-6 md:border-r border-b md:border-b-0 border-[#E4DFD7] bg-[#FAF8F4]">
                    <div className="font-[JetBrains_Mono] text-[10px] tracking-[0.14em] uppercase text-[#57534E] mb-3">
                      Focus &amp; Tools
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {exp.stack.map((s) => (
                        <span
                          key={s}
                          className="font-[JetBrains_Mono] text-[11px] px-2.5 py-1 rounded-full border border-[#E4DFD7] bg-white text-[#111114]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-9 p-5 sm:p-7 space-y-4">
                    <ul className="space-y-3">
                      {exp.bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="grid grid-cols-[30px_1fr] gap-3 items-start text-sm sm:text-base"
                          data-cursor="text"
                        >
                          <span
                            className={`font-[JetBrains_Mono] text-xs font-semibold pt-1 ${
                              idx === 0 ? "text-[#D97706]" : "text-[#059669]"
                            }`}
                          >
                            /{String(bIdx + 1).padStart(2, "0")}
                          </span>
                          <span className="leading-relaxed text-[#111114]">{bullet}</span>
                        </li>
                      ))}
                    </ul>

                    {exp.liveUrl && (
                      <div className="pt-1">
                        <a
                          href={exp.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          data-cursor="link"
                          className="min-h-[44px] px-4 py-2 rounded-full bg-[#059669] text-white hover:bg-[#047857] text-xs font-semibold tracking-[0.04em] inline-flex items-center gap-2 transition-colors"
                        >
                          <span>Live Deployment: {exp.liveLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            </ScrollLift>
          ))}
        </div>
      </div>
    </section>
  )
}

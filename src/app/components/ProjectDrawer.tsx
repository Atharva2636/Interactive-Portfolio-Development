import { useEffect } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowUpRight, Github, Layers, Monitor, ShieldCheck, X } from "lucide-react"
import { ProjectItem } from "../data/portfolio"

interface ProjectDrawerProps {
  project: ProjectItem | null
  onClose: () => void
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  useEffect(() => {
    if (!project) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [project, onClose])

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[10040] bg-[#0D0D10]/75 backdrop-blur-sm flex justify-end"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} technical breakdown`}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl h-full bg-[#F7F5F0] text-[#111114] border-l border-[#E4DFD7] shadow-[-16px_0_48px_rgba(0,0,0,0.28)] overflow-y-auto flex flex-col justify-between"
          >
            <div>
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-8 py-4 bg-[#F7F5F0]/95 backdrop-blur border-b border-[#E4DFD7]">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-[JetBrains_Mono] text-xs px-2.5 py-1 rounded-full bg-[#111114] text-[#F8F7F4]">
                    {project.n}
                  </span>
                  <span
                    className={`font-[JetBrains_Mono] text-[11px] tracking-[0.1em] uppercase px-3 py-1 rounded-full border font-semibold ${
                      project.category === "Security"
                        ? "bg-rose-50 border-rose-200 text-[#DC2626]"
                        : project.category === "Full-Stack"
                        ? "bg-emerald-50 border-emerald-200 text-[#059669]"
                        : "bg-amber-50 border-amber-200 text-[#D97706]"
                    }`}
                  >
                    {project.category === "Desktop" ? "Desktop App" : project.category}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close project details"
                  data-cursor="link"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-[#E4DFD7] bg-white hover:bg-[#111114] hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-8 space-y-6">
                <div className="space-y-2.5">
                  <div className="font-[JetBrains_Mono] text-[11px] tracking-[0.18em] uppercase text-[#57534E]">
                    {project.subtitle}
                  </div>
                  <h2 className="font-[Inter] text-2xl sm:text-3xl font-bold tracking-tight text-[#111114]">
                    {project.title}
                  </h2>
                  <p className="text-base leading-relaxed text-[#57534E]">
                    {project.summary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="font-[JetBrains_Mono] text-[11px] uppercase px-3 py-1.5 rounded-full border border-[#E4DFD7] bg-white text-[#111114]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E4DFD7] bg-white p-5 sm:p-6 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#111114]">
                    <Layers className="w-4 h-4 text-[#D97706]" />
                    <span>System Architecture</span>
                  </div>
                  <ul className="space-y-3">
                    {project.architecture.map((line, i) => (
                      <li
                        key={i}
                        className="grid grid-cols-[26px_1fr] gap-2.5 text-sm sm:text-base leading-relaxed"
                      >
                        <span className="font-[JetBrains_Mono] text-xs text-[#D97706] font-semibold pt-1">
                          0{i + 1}
                        </span>
                        <span className="text-[#111114]">{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#E4DFD7] bg-white p-5 sm:p-6 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#111114]">
                    {project.category === "Desktop" ? (
                      <Monitor className="w-4 h-4 text-[#4F46E5]" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-[#059669]" />
                    )}
                    <span>
                      {project.category === "Desktop"
                        ? "OOP Design & Execution"
                        : "Security & Reliability Measures"}
                    </span>
                  </div>
                  <ul className="space-y-3">
                    {project.securityAndDesign.map((line, i) => (
                      <li
                        key={i}
                        className="grid grid-cols-[26px_1fr] gap-2.5 text-sm sm:text-base leading-relaxed"
                      >
                        <span className="font-[JetBrains_Mono] text-xs text-[#059669] font-semibold pt-1">
                          0{i + 1}
                        </span>
                        <span className="text-[#111114]">{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 px-5 sm:px-8 py-4 bg-[#F7F5F0] border-t border-[#E4DFD7] flex flex-wrap items-center gap-3">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="link"
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#D97706] text-white hover:bg-[#B45309] text-xs font-semibold tracking-[0.06em] uppercase inline-flex items-center gap-2 transition-colors"
                >
                  <span>Visit Live</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              ) : project.category === "Desktop" ? (
                <span className="min-h-[44px] px-4 py-2.5 rounded-full bg-white text-[#57534E] border border-[#E4DFD7] font-[JetBrains_Mono] text-xs uppercase inline-flex items-center gap-2">
                  <Monitor className="w-3.5 h-3.5 text-[#D97706]" />
                  Desktop App
                </span>
              ) : (
                <span className="min-h-[44px] px-4 py-2.5 rounded-full bg-rose-50 text-[#DC2626] border border-rose-200 font-[JetBrains_Mono] text-xs uppercase inline-flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  DAST Engine
                </span>
              )}

              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="link"
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#111114] text-white hover:bg-[#D97706] text-xs font-semibold tracking-[0.06em] uppercase inline-flex items-center gap-2 transition-colors"
              >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

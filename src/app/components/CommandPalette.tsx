import { useEffect } from "react"
import { Command } from "cmdk"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowUpRight,
  Copy,
  FileCode2,
  FolderKanban,
  Github,
  Globe,
  Linkedin,
  Mail,
  Navigation,
  Phone,
  Search,
  X,
} from "lucide-react"
import { IDENTITY, PROJECTS, ProjectItem } from "../data/portfolio"
import { scrollToSection } from "../lib/useLenis"
import { useToast } from "./ToastProvider"

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelectProject: (project: ProjectItem) => void
}

export function CommandPalette({ open, onOpenChange, onSelectProject }: CommandPaletteProps) {
  const { copyText } = useToast()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        onOpenChange(!open)
      } else if (e.key === "Escape" && open) {
        e.preventDefault()
        onOpenChange(false)
      }
    }
    window.addEventListener("keydown", onKeyDown, true)
    return () => window.removeEventListener("keydown", onKeyDown, true)
  }, [open, onOpenChange])

  const jumpTo = (id: string) => {
    onOpenChange(false)
    window.setTimeout(() => scrollToSection(id), 80)
  }

  const runCopy = (val: string, label: string) => {
    onOpenChange(false)
    void copyText(val, label)
  }

  const openUrl = (url: string) => {
    onOpenChange(false)
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const inspectProject = (project: ProjectItem) => {
    onOpenChange(false)
    onSelectProject(project)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[10030] flex items-start justify-center pt-[10vh] sm:pt-[14vh] px-4 bg-[#0D0D10]/75 backdrop-blur-sm"
          onClick={() => onOpenChange(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#151519] text-[#F8F7F4] shadow-[0_24px_64px_rgba(0,0,0,0.55)] overflow-hidden"
          >
            <Command
              label="Command Palette"
              className="w-full"
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault()
                  onOpenChange(false)
                }
              }}
            >
              <div className="flex items-center gap-3 px-4 border-b border-white/10 bg-[#0D0D10]">
                <Search className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <Command.Input
                  autoFocus
                  placeholder="Jump to section, copy contact, inspect project..."
                  className="w-full h-14 bg-transparent text-sm text-[#F8F7F4] placeholder:text-[#A19E95] outline-none"
                />
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close command palette"
                  className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center rounded-xl text-[#A19E95] hover:text-[#F8F7F4]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <Command.List className="max-h-[60vh] overflow-y-auto p-2 space-y-2">
                <Command.Empty className="py-10 text-center text-sm text-[#A19E95] font-[JetBrains_Mono]">
                  No matching commands.
                </Command.Empty>

                <Command.Group
                  heading="Navigate"
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:tracking-[0.18em] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-[#A19E95]"
                >
                  {[
                    { id: "hero", label: "Top / Hero" },
                    { id: "badge", label: "Interactive Access Pass (Lanyard)" },
                    { id: "about", label: "About & Education (9.24 SFIT · 7.00 IIT-M)" },
                    { id: "experience", label: "Experience (IBM SkillsBuild · InAmigos)" },
                    { id: "work", label: "Projects & Architecture" },
                    { id: "skills", label: "Skills, Certifications & Leadership" },
                    { id: "contact", label: "Contact & Direct Signal" },
                  ].map((sec) => (
                    <Command.Item
                      key={sec.id}
                      value={`navigate ${sec.label}`}
                      onSelect={() => jumpTo(sec.id)}
                      className="min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-sm cursor-pointer text-[#F8F7F4] data-[selected=true]:bg-white/10"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Navigation className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                        <span className="truncate">{sec.label}</span>
                      </span>
                      <span className="font-[JetBrains_Mono] text-[10px] uppercase text-[#A19E95] shrink-0">
                        Section
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading="Direct Contact & Profiles"
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:tracking-[0.18em] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-[#A19E95]"
                >
                  <Command.Item
                    value={`copy email ${IDENTITY.email}`}
                    onSelect={() => runCopy(IDENTITY.email, "Email")}
                    className="min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-sm cursor-pointer text-[#F8F7F4] data-[selected=true]:bg-white/10"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Mail className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                      <span className="truncate">Copy Email · {IDENTITY.email}</span>
                    </span>
                    <Copy className="w-3.5 h-3.5 text-[#A19E95] shrink-0" />
                  </Command.Item>

                  <Command.Item
                    value={`copy phone ${IDENTITY.phone}`}
                    onSelect={() => runCopy(IDENTITY.phone, "Phone")}
                    className="min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-sm cursor-pointer text-[#F8F7F4] data-[selected=true]:bg-white/10"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Phone className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                      <span className="truncate">Copy Phone · {IDENTITY.phone}</span>
                    </span>
                    <Copy className="w-3.5 h-3.5 text-[#A19E95] shrink-0" />
                  </Command.Item>

                  <Command.Item
                    value="open github profile Atharva2636"
                    onSelect={() => openUrl(IDENTITY.github)}
                    className="min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-sm cursor-pointer text-[#F8F7F4] data-[selected=true]:bg-white/10"
                  >
                    <span className="flex items-center gap-2.5">
                      <Github className="w-3.5 h-3.5 text-[#F8F7F4] shrink-0" />
                      <span>Open GitHub</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#A19E95] shrink-0" />
                  </Command.Item>

                  <Command.Item
                    value="open linkedin profile atharva-somwanshi"
                    onSelect={() => openUrl(IDENTITY.linkedin)}
                    className="min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-sm cursor-pointer text-[#F8F7F4] data-[selected=true]:bg-white/10"
                  >
                    <span className="flex items-center gap-2.5">
                      <Linkedin className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
                      <span>Open LinkedIn</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#A19E95] shrink-0" />
                  </Command.Item>

                  <Command.Item
                    value="open live portfolio vercel"
                    onSelect={() => openUrl(IDENTITY.livePortfolio)}
                    className="min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-sm cursor-pointer text-[#F8F7F4] data-[selected=true]:bg-white/10"
                  >
                    <span className="flex items-center gap-2.5">
                      <Globe className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                      <span>Open Live Portfolio</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#A19E95] shrink-0" />
                  </Command.Item>
                </Command.Group>

                <Command.Group
                  heading="Projects & Live URLs"
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:tracking-[0.18em] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-[#A19E95]"
                >
                  {PROJECTS.map((project) => (
                    <Command.Item
                      key={project.id}
                      value={`project ${project.title} ${project.category} ${project.stack.join(" ")}`}
                      onSelect={() => inspectProject(project)}
                      className="min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-sm cursor-pointer text-[#F8F7F4] data-[selected=true]:bg-white/10"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {project.category === "Desktop" ? (
                          <FileCode2 className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                        ) : (
                          <FolderKanban
                            className="w-3.5 h-3.5 shrink-0"
                            style={{ color: project.category === "Security" ? "#E11D48" : "#10B981" }}
                          />
                        )}
                        <span className="truncate font-medium">{project.title}</span>
                        <span className="hidden sm:inline font-[JetBrains_Mono] text-[10px] text-[#A19E95]">
                          [{project.category}]
                        </span>
                      </span>
                      <span className="font-[JetBrains_Mono] text-[10px] uppercase text-[#A19E95] shrink-0">
                        Deep-Dive →
                      </span>
                    </Command.Item>
                  ))}

                  {PROJECTS.filter((p) => p.liveUrl).map((project) => (
                    <Command.Item
                      key={`${project.id}-live`}
                      value={`visit live ${project.title} ${project.liveUrl}`}
                      onSelect={() => openUrl(project.liveUrl!)}
                      className="min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-sm cursor-pointer text-[#F8F7F4] data-[selected=true]:bg-white/10"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Globe className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                        <span className="truncate">Visit {project.title} Live</span>
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#A19E95] shrink-0" />
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>

              <div className="px-4 py-2.5 border-t border-white/10 bg-[#0D0D10] flex items-center justify-between text-[10px] font-[JetBrains_Mono] text-[#A19E95]">
                <span>↑↓ Navigate · ↵ Select</span>
                <span>ESC Close</span>
              </div>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

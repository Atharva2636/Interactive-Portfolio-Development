import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Menu, Search, X } from "lucide-react"
import { IDENTITY } from "../data/portfolio"
import { MumbaiClock } from "./MumbaiClock"
import { Magnetic } from "./MagneticButton"
import { scrollToSection } from "../lib/useLenis"

const NAV_LINKS = [
  { label: "Pass", id: "badge" },
  { label: "About", id: "about" },
  { label: "Experience", id: "experience" },
  { label: "Work", id: "work" },
  { label: "Skills", id: "skills" },
  { label: "Contact", id: "contact" },
]

export function Navbar({ onOpenCommand }: { onOpenCommand: () => void }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleNav = (id: string) => {
    setMobileOpen(false)
    scrollToSection(id)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-[9990] bg-[#0D0D10]/90 backdrop-blur-md border-b border-white/10 text-[#F8F7F4]">
      <nav
        aria-label="Primary navigation"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16 h-14 sm:h-16 flex items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <Magnetic strength={0.2}>
            <button
              type="button"
              onClick={() => scrollToSection("hero")}
              data-cursor="link"
              className="min-h-[44px] px-1 flex items-center gap-2 font-[Inter] font-bold text-xs tracking-[0.14em] uppercase text-[#F8F7F4] shrink-0"
            >
              <span className="inline-block w-2 h-2 rounded-full bg-[#F59E0B]" />
              <span>AS</span>
              <span className="text-[#A19E95]">/26</span>
            </button>
          </Magnetic>
          <MumbaiClock compact hideSecondsOnMobile />
        </div>

        <div className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <Magnetic key={item.id} strength={0.18}>
              <button
                type="button"
                onClick={() => handleNav(item.id)}
                data-cursor="link"
                className="min-h-[44px] px-3.5 text-xs tracking-[0.06em] uppercase text-[#A19E95] hover:text-[#F59E0B] transition-colors font-medium"
              >
                {item.label}
              </button>
            </Magnetic>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCommand}
            data-cursor="link"
            aria-label="Open command palette"
            className="min-h-[44px] px-3 sm:px-3.5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] hover:border-[#F59E0B]/70 text-xs transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span className="hidden sm:inline font-medium text-[#F8F7F4]">
              Quick Jump
            </span>
            <kbd className="font-[JetBrains_Mono] text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-[#F8F7F4]/90 border border-white/15">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#F8F7F4]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-white/10 bg-[#0D0D10]"
          >
            <div className="px-4 py-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <MumbaiClock />
                <span className="font-[JetBrains_Mono] text-[10px] tracking-[0.08em] uppercase text-[#6EE7B7] bg-[#059669]/20 border border-[#059669]/40 px-2.5 py-1 rounded-full">
                  {IDENTITY.availability}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {NAV_LINKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className="min-h-[44px] px-4 rounded-xl border border-white/12 bg-white/[0.04] text-left font-medium text-xs tracking-[0.06em] uppercase text-[#F8F7F4] hover:border-[#F59E0B]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

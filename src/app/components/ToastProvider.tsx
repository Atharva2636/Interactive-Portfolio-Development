import { createContext, useCallback, useContext, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Check } from "lucide-react"

interface ToastItem {
  id: number
  title: string
  detail?: string
}

interface ToastContextValue {
  showToast: (title: string, detail?: string) => void
  copyText: (value: string, label?: string) => Promise<void>
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const showToast = useCallback((title: string, detail?: string) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev.slice(-2), { id, title, detail }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 2400)
  }, [])

  const copyText = useCallback(
    async (value: string, label?: string) => {
      let copied = false
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value)
          copied = true
        }
      } catch {
        copied = false
      }

      if (!copied) {
        try {
          const ta = document.createElement("textarea")
          ta.value = value
          ta.setAttribute("readonly", "")
          ta.style.position = "fixed"
          ta.style.opacity = "0"
          document.body.appendChild(ta)
          ta.focus()
          ta.select()
          copied = document.execCommand("copy")
          document.body.removeChild(ta)
        } catch {
          copied = false
        }
      }

      if (copied) {
        showToast("Copied to clipboard", label ? `${label}: ${value}` : value)
      } else {
        showToast("Copy unavailable", value)
      }
    },
    [showToast]
  )

  return (
    <ToastContext.Provider value={{ showToast, copyText }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-4 sm:right-6 z-[10050] flex flex-col gap-2 pointer-events-none max-w-[calc(100vw-2rem)]"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#0D0D10] text-[#F8F7F4] border border-white/15 shadow-[0_14px_36px_rgba(0,0,0,0.45)]"
            >
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#059669]/20 text-[#10B981] border border-[#059669]/40 shrink-0">
                <Check className="w-3.5 h-3.5 stroke-[2.75]" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold tracking-[0.04em] uppercase text-[#F8F7F4]">
                  {t.title}
                </div>
                {t.detail && (
                  <div className="font-[JetBrains_Mono] text-[11px] text-[#A19E95] truncate max-w-[260px]">
                    {t.detail}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error("useToast must be used within ToastProvider")
  return ctx
}

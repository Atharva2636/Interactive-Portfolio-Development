import { Orbit } from "lucide-react"
import { playZeroGravity } from "../utils/sound"

export function ZeroGravityToggle({
  active,
  onToggle,
}: {
  active: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={() => {
        playZeroGravity(!active)
        onToggle()
      }}
      data-cursor="link"
      aria-pressed={active}
      aria-label={active ? "Disable Zero Gravity mode" : "Enable Zero Gravity mode"}
      className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9980] min-h-[44px] px-4 py-2.5 rounded-full border font-[JetBrains_Mono] text-[11px] font-bold tracking-[0.14em] uppercase inline-flex items-center gap-2 transition-colors shadow-[0_12px_32px_rgba(0,0,0,0.45)] ${
        active
          ? "bg-[#F59E0B] border-[#FDE68A] text-[#0D0D10]"
          : "bg-[#141418] border-white/20 text-[#F8F7F4] hover:border-[#F59E0B]"
      }`}
    >
      <Orbit className={`w-4 h-4 ${active ? "animate-spin" : "text-[#F59E0B]"}`} />
      <span>Zero Gravity</span>
      <span
        className={`inline-block px-1.5 py-0.5 rounded text-[9.5px] ${
          active ? "bg-[#0D0D10] text-[#F59E0B]" : "bg-white/10 text-[#A19E95]"
        }`}
      >
        {active ? "ON" : "OFF"}
      </span>
    </button>
  )
}

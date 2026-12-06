import { useEffect, useState } from "react"
import { playClockTick } from "../utils/sound"

function formatMumbaiTime(withSeconds: boolean) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    ...(withSeconds ? { second: "2-digit" } : {}),
    hour12: false,
  }).format(new Date())
}

export function MumbaiClock({
  compact = false,
  hideSecondsOnMobile = false,
}: {
  compact?: boolean
  hideSecondsOnMobile?: boolean
}) {
  const [timeFull, setTimeFull] = useState<string>(() => formatMumbaiTime(true))
  const [timeShort, setTimeShort] = useState<string>(() => formatMumbaiTime(false))

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeFull(formatMumbaiTime(true))
      setTimeShort(formatMumbaiTime(false))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") playClockTick()
      }}
      onClick={() => playClockTick()}
      className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full border border-white/15 bg-white/[0.05] text-[11px] font-medium tracking-[0.06em] uppercase text-[#F8F7F4] whitespace-nowrap cursor-pointer"
      title="Local time in Mumbai, India (IST)"
    >
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#059669]" />
      </span>
      <span className="font-[JetBrains_Mono] tabular-nums text-[#F8F7F4]">
        {hideSecondsOnMobile ? (
          <>
            <span className="sm:hidden">IST {timeShort}</span>
            <span className="hidden sm:inline">
              {compact ? `IST ${timeFull}` : `MUM · IST ${timeFull}`}
            </span>
          </>
        ) : compact ? (
          `IST ${timeFull}`
        ) : (
          `MUM · IST ${timeFull}`
        )}
      </span>
    </div>
  )
}

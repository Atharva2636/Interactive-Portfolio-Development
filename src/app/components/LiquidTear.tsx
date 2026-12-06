import { useId } from "react"

export function LiquidTear({
  from = "#FAF9F6",
  to = "#F3F2EE",
  flip = false,
}: {
  from?: string
  to?: string
  flip?: boolean
}) {
  const filterId = useId().replace(/:/g, "")

  return (
    <div
      className="relative w-full h-[40px] md:h-[64px] -mt-px -mb-px overflow-hidden"
      style={{ background: flip ? to : from }}
    >
      <svg
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
        style={{ transform: flip ? "rotate(180deg)" : "none" }}
      >
        <defs>
          <filter id={filterId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
          </filter>
        </defs>
        <g filter={`url(#${filterId})`}>
          <path
            d="M0,90 C240,140 420,45 720,85 C1020,125 1200,35 1440,95 L1440,200 L0,200 Z"
            fill={flip ? from : to}
          >
            <animate
              attributeName="d"
              dur="10s"
              repeatCount="indefinite"
              values="
              M0,90 C240,140 420,45 720,85 C1020,125 1200,35 1440,95 L1440,200 L0,200 Z;
              M0,95 C260,45 460,145 720,100 C980,55 1180,140 1440,85 L1440,200 L0,200 Z;
              M0,90 C240,140 420,45 720,85 C1020,125 1200,35 1440,95 L1440,200 L0,200 Z"
            />
          </path>
        </g>
      </svg>
    </div>
  )
}

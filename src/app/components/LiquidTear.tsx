export function LiquidTear({ from = "#0a0a0d", to = "#f3f1ec", flip = false }: { from?: string; to?: string; flip?: boolean }) {
  return (
    <div className="relative w-full h-[140px] md:h-[200px] -mt-px -mb-px" style={{ background: flip ? to : from }}>
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" style={{ transform: flip ? "rotate(180deg)" : "none" }}>
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
          </filter>
        </defs>
        <g filter="url(#goo)">
          <path d="M0,80 C240,140 420,40 720,80 C1020,120 1200,30 1440,90 L1440,200 L0,200 Z" fill={flip ? from : to}>
            <animate attributeName="d" dur="9s" repeatCount="indefinite" values="
              M0,80 C240,140 420,40 720,80 C1020,120 1200,30 1440,90 L1440,200 L0,200 Z;
              M0,90 C260,40 460,150 720,100 C980,50 1180,140 1440,80 L1440,200 L0,200 Z;
              M0,80 C240,140 420,40 720,80 C1020,120 1200,30 1440,90 L1440,200 L0,200 Z" />
          </path>
          <circle cx="220" cy="60" r="22" fill={flip ? from : to}>
            <animate attributeName="cy" dur="6s" repeatCount="indefinite" values="60;90;60" />
          </circle>
          <circle cx="980" cy="50" r="18" fill={flip ? from : to}>
            <animate attributeName="cy" dur="7s" repeatCount="indefinite" values="50;100;50" />
          </circle>
          <circle cx="1280" cy="70" r="26" fill={flip ? from : to}>
            <animate attributeName="cy" dur="8s" repeatCount="indefinite" values="70;110;70" />
          </circle>
        </g>
      </svg>
    </div>
  )
}

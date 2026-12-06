import { CSSProperties, useRef } from "react"
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react"

export function ScrollScrubBand({
  topText,
  bottomText,
}: {
  topText: string
  bottomText: string
}) {
  const ref = useRef<HTMLDivElement>(null!)
  const { scrollY, scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  const vel = useVelocity(scrollY)
  const smoothVel = useSpring(vel, { stiffness: 120, damping: 24 })
  const skewX = useTransform(smoothVel, [-1800, 0, 1800], [-4, 0, 4])
  const sheenX = useTransform(smoothVel, [-1600, 0, 1600], [-90, 0, 90])

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 26 })
  const xLeft = useTransform(smoothProgress, [0, 1], [40, -120])
  const xRight = useTransform(smoothProgress, [0, 1], [-120, 40])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative overflow-hidden py-5 sm:py-6 select-none bg-[#0D0D10] text-[#F8F7F4]"
    >
      <motion.div
        style={{ x: sheenX }}
        className="pointer-events-none absolute inset-y-0 left-1/4 w-1/2 opacity-20"
      >
        <div
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(245, 158, 11, 0.35), rgba(220, 38, 38, 0.14) 55%, transparent 78%)",
          }}
        />
      </motion.div>
      <motion.div
        style={{ x: xLeft, skewX }}
        className="whitespace-nowrap font-[Unbounded] text-lg sm:text-2xl md:text-3xl font-bold tracking-[-0.02em]"
      >
        <span>{topText}</span>
        <span className="mx-4 text-[#F59E0B]">·</span>
        <span className="text-[#A19E95]">{topText}</span>
        <span className="mx-4 text-[#059669]">·</span>
        <span>{topText}</span>
      </motion.div>
      <motion.div
        style={{ x: xRight, skewX }}
        className="mt-1.5 whitespace-nowrap font-[JetBrains_Mono] text-[11px] sm:text-xs tracking-[0.22em] uppercase text-[#A19E95]"
      >
        <span>{bottomText}</span>
        <span className="mx-4 text-[#DC2626]">·</span>
        <span>{bottomText}</span>
        <span className="mx-4 text-[#D97706]">·</span>
        <span>{bottomText}</span>
      </motion.div>
    </div>
  )
}

export function ScrollLift({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null!)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 70%"],
  })
  const smooth = useSpring(scrollYProgress, { stiffness: 200, damping: 28 })
  const y = useTransform(smooth, [0, 1], [20, 0])

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  )
}

export function ScrollHeaderParallax({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null!)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 26 })
  const x = useTransform(smooth, [0, 1], [-8, 8])

  return (
    <motion.div ref={ref} style={{ x }} className={className}>
      {children}
    </motion.div>
  )
}

const wordVariants = {
  hidden: { y: "105%" },
  visible: (idx: number) => ({
    y: "0%",
    transition: {
      type: "spring" as const,
      stiffness: 240,
      damping: 26,
      delay: idx * 0.035,
    },
  }),
}

/**
 * Editorial masked word-by-word reveal + subtle scroll-velocity kinetic skew
 * (springs right back to upright when scrolling stops, zero blur on text).
 */
export function WordReveal({
  text,
  as: Tag = "h2",
  className = "",
  style,
}: {
  text: string
  as?: "h1" | "h2" | "h3" | "div"
  className?: string
  style?: CSSProperties
}) {
  const words = text.split(" ")
  const MotionTag = motion[Tag]

  const { scrollY } = useScroll()
  const velocity = useVelocity(scrollY)
  const smoothVel = useSpring(velocity, { stiffness: 180, damping: 26 })
  const skewX = useTransform(smoothVel, [-1800, 0, 1800], [-3.2, 0, 3.2])

  return (
    <MotionTag
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
      className={className}
      style={{ ...style, skewX }}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-top mr-[0.26em] last:mr-0 pb-[0.06em]"
        >
          <motion.span custom={idx} variants={wordVariants} className="inline-block">
            {word}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  )
}

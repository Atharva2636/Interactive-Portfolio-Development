import { useEffect, useState } from "react"

type Listener = (enabled: boolean) => void

let soundEnabled = true
let audioCtx: AudioContext | null = null
let masterGain: GainNode | null = null
let compressor: DynamicsCompressorNode | null = null
let noiseBuffer: AudioBuffer | null = null
let unlockInstalled = false

let lastHoverAt = 0
let lastTickAt = 0
let lastScrollTickAt = 0
let lastBounceAt = 0
let lastStringAt = 0

const listeners = new Set<Listener>()

function buildChain(ctx: AudioContext) {
  if (masterGain && compressor) return { master: masterGain }

  const comp = ctx.createDynamicsCompressor()
  comp.threshold.setValueAtTime(-14, ctx.currentTime)
  comp.knee.setValueAtTime(12, ctx.currentTime)
  comp.ratio.setValueAtTime(6, ctx.currentTime)
  comp.attack.setValueAtTime(0.002, ctx.currentTime)
  comp.release.setValueAtTime(0.12, ctx.currentTime)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.7, ctx.currentTime)

  gain.connect(comp)
  comp.connect(ctx.destination)

  compressor = comp
  masterGain = gain
  return { master: gain }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer
  }
  const len = Math.floor(ctx.sampleRate * 0.4)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1
  }
  noiseBuffer = buf
  return buf
}

function prewarmAudio() {
  if (typeof window === "undefined") return
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    if (!audioCtx) {
      audioCtx = new Ctx({ latencyHint: "interactive" })
    }
    buildChain(audioCtx)
    getNoiseBuffer(audioCtx)
  } catch {}
}

function installAutoUnlock() {
  if (typeof window === "undefined" || unlockInstalled) return
  unlockInstalled = true
  prewarmAudio()

  const unlock = () => {
    prewarmAudio()
    if (!audioCtx) return
    if (audioCtx.state !== "running") {
      void audioCtx.resume().catch(() => {})
    } else {
      window.removeEventListener("pointerdown", unlock, true)
      window.removeEventListener("touchstart", unlock, true)
      window.removeEventListener("keydown", unlock, true)
    }
  }

  window.addEventListener("pointerdown", unlock, { capture: true, passive: true })
  window.addEventListener("touchstart", unlock, { capture: true, passive: true })
  window.addEventListener("keydown", unlock, { capture: true, passive: true })
}

installAutoUnlock()

function ready(): { ctx: AudioContext; out: GainNode } | null {
  if (typeof window === "undefined") return null
  installAutoUnlock()
  prewarmAudio()
  if (!audioCtx) return null
  const { master } = buildChain(audioCtx)
  if (audioCtx.state !== "running") {
    void audioCtx.resume().catch(() => {})
    return null
  }
  return { ctx: audioCtx, out: master }
}

export function isSoundEnabled(): boolean {
  return soundEnabled
}

export function setSoundEnabled(next: boolean): void {
  soundEnabled = next
  if (next) {
    ready()
    playClick(true)
  }
  listeners.forEach((cb) => cb(soundEnabled))
}

export function toggleSound(): boolean {
  setSoundEnabled(!soundEnabled)
  return soundEnabled
}

export function useSoundState() {
  const [enabled, setEnabled] = useState(soundEnabled)
  useEffect(() => {
    listeners.add(setEnabled)
    return () => {
      listeners.delete(setEnabled)
    }
  }, [])
  return { enabled, toggle: toggleSound, setEnabled: setSoundEnabled }
}

/** Crisp, punchy mechanical switch click for buttons, links, and nav actions. */
export function playClick(force = false): void {
  if (!soundEnabled && !force) return
  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime

  // Noise transient
  const src = ctx.createBufferSource()
  src.buffer = getNoiseBuffer(ctx)
  const bp = ctx.createBiquadFilter()
  bp.type = "bandpass"
  bp.frequency.setValueAtTime(1900, t)
  bp.Q.setValueAtTime(2.2, t)
  const nGain = ctx.createGain()
  nGain.gain.setValueAtTime(0.001, t)
  nGain.gain.linearRampToValueAtTime(0.32, t + 0.002)
  nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.018)
  src.connect(bp)
  bp.connect(nGain)
  nGain.connect(out)
  src.start(t)
  src.stop(t + 0.022)

  // Tactile pitch-drop pop
  const osc = ctx.createOscillator()
  const oGain = ctx.createGain()
  osc.type = "triangle"
  osc.frequency.setValueAtTime(520, t)
  osc.frequency.exponentialRampToValueAtTime(135, t + 0.028)
  oGain.gain.setValueAtTime(0.001, t)
  oGain.gain.linearRampToValueAtTime(0.28, t + 0.002)
  oGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032)
  osc.connect(oGain)
  oGain.connect(out)
  osc.start(t)
  osc.stop(t + 0.036)
}

/** Subtle high-craft tactile hover tick. */
export function playHover(): void {
  if (!soundEnabled) return
  const now = performance.now()
  if (now - lastHoverAt < 65) return
  lastHoverAt = now

  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = "sine"
  osc.frequency.setValueAtTime(1320, t)
  osc.frequency.exponentialRampToValueAtTime(940, t + 0.022)
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.linearRampToValueAtTime(0.11, t + 0.003)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024)
  osc.connect(gain)
  gain.connect(out)
  osc.start(t)
  osc.stop(t + 0.028)
}

/** Realistic throttled mechanical scroll-wheel detent tick (~140ms cooldown). */
export function playScrollTick(): void {
  if (!soundEnabled) return
  const now = performance.now()
  if (now - lastScrollTickAt < 140) return
  lastScrollTickAt = now

  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime

  const src = ctx.createBufferSource()
  src.buffer = getNoiseBuffer(ctx)
  const bp = ctx.createBiquadFilter()
  bp.type = "bandpass"
  bp.frequency.setValueAtTime(1450, t)
  bp.Q.setValueAtTime(3.2, t)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.linearRampToValueAtTime(0.14, t + 0.002)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.015)

  src.connect(bp)
  bp.connect(gain)
  gain.connect(out)
  src.start(t)
  src.stop(t + 0.018)
}

/** Mechanical PBT keyboard "thock" when pressing or grabbing a skill keycap. */
export function playKeycapThock(): void {
  if (!soundEnabled) return
  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime

  const osc = ctx.createOscillator()
  const oGain = ctx.createGain()
  osc.type = "sine"
  osc.frequency.setValueAtTime(220, t)
  osc.frequency.exponentialRampToValueAtTime(76, t + 0.052)
  oGain.gain.setValueAtTime(0.001, t)
  oGain.gain.linearRampToValueAtTime(0.45, t + 0.004)
  oGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.058)
  osc.connect(oGain)
  oGain.connect(out)
  osc.start(t)
  osc.stop(t + 0.062)

  const src = ctx.createBufferSource()
  src.buffer = getNoiseBuffer(ctx)
  const lp = ctx.createBiquadFilter()
  lp.type = "lowpass"
  lp.frequency.setValueAtTime(980, t)
  const nGain = ctx.createGain()
  nGain.gain.setValueAtTime(0.001, t)
  nGain.gain.linearRampToValueAtTime(0.28, t + 0.002)
  nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.02)
  src.connect(lp)
  lp.connect(nGain)
  nGain.connect(out)
  src.start(t)
  src.stop(t + 0.024)
}

/** Crisp plastic clack when releasing a keycap or colliding with tray walls. */
export function playKeycapBounce(): void {
  if (!soundEnabled) return
  const now = performance.now()
  if (now - lastBounceAt < 95) return
  lastBounceAt = now

  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime

  const osc = ctx.createOscillator()
  const oGain = ctx.createGain()
  osc.type = "triangle"
  osc.frequency.setValueAtTime(780, t)
  osc.frequency.exponentialRampToValueAtTime(340, t + 0.02)
  oGain.gain.setValueAtTime(0.001, t)
  oGain.gain.linearRampToValueAtTime(0.18, t + 0.002)
  oGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024)
  osc.connect(oGain)
  oGain.connect(out)
  osc.start(t)
  osc.stop(t + 0.028)
}

/** Cord-tension nylon pull swoosh when grabbing the Hanging ID Badge. */
export function playIdPull(): void {
  if (!soundEnabled) return
  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime

  const src = ctx.createBufferSource()
  src.buffer = getNoiseBuffer(ctx)
  const bp = ctx.createBiquadFilter()
  bp.type = "bandpass"
  bp.frequency.setValueAtTime(340, t)
  bp.frequency.exponentialRampToValueAtTime(960, t + 0.07)
  bp.Q.setValueAtTime(1.8, t)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.linearRampToValueAtTime(0.24, t + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.085)

  src.connect(bp)
  bp.connect(gain)
  gain.connect(out)
  src.start(t)
  src.stop(t + 0.09)
}

/** Subtle brushed-metal clasp clink when tapping or flicking the Hanging ID Badge. */
export function playMetalClink(): void {
  if (!soundEnabled) return
  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime

  const freqs = [2420, 3680]
  freqs.forEach((f, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(f, t)
    gain.gain.setValueAtTime(0.001, t)
    gain.gain.linearRampToValueAtTime(i === 0 ? 0.16 : 0.1, t + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11)
    osc.connect(gain)
    gain.connect(out)
    osc.start(t)
    osc.stop(t + 0.12)
  })
}

/** High-definition machined watch bezel click for Certifications Rotary Dial. */
export function playDialTick(): void {
  if (!soundEnabled) return
  const now = performance.now()
  if (now - lastTickAt < 35) return
  lastTickAt = now

  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime

  const src = ctx.createBufferSource()
  src.buffer = getNoiseBuffer(ctx)
  const bp = ctx.createBiquadFilter()
  bp.type = "bandpass"
  bp.frequency.setValueAtTime(2900, t)
  bp.Q.setValueAtTime(4.8, t)
  const nGain = ctx.createGain()
  nGain.gain.setValueAtTime(0.001, t)
  nGain.gain.linearRampToValueAtTime(0.32, t + 0.002)
  nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.018)
  src.connect(bp)
  bp.connect(nGain)
  nGain.connect(out)
  src.start(t)
  src.stop(t + 0.022)

  const osc = ctx.createOscillator()
  const oGain = ctx.createGain()
  osc.type = "triangle"
  osc.frequency.setValueAtTime(760, t)
  osc.frequency.exponentialRampToValueAtTime(220, t + 0.018)
  oGain.gain.setValueAtTime(0.001, t)
  oGain.gain.linearRampToValueAtTime(0.2, t + 0.002)
  oGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.022)
  osc.connect(oGain)
  oGain.connect(out)
  osc.start(t)
  osc.stop(t + 0.025)
}

export const playTick = playDialTick

/** Authentic mechanical escapement tick for the Mumbai IST clock pill. */
export function playClockTick(): void {
  if (!soundEnabled) return
  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = "sine"
  osc.frequency.setValueAtTime(1780, t)
  osc.frequency.exponentialRampToValueAtTime(840, t + 0.012)
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.linearRampToValueAtTime(0.14, t + 0.0015)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.016)
  osc.connect(gain)
  gain.connect(out)
  osc.start(t)
  osc.stop(t + 0.02)
}

/** Rich damped metallic/acoustic string pluck for PluckableString dividers. */
export function playStringPluck(intensity = 1): void {
  if (!soundEnabled) return
  const now = performance.now()
  if (now - lastStringAt < 110) return
  lastStringAt = now

  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime
  const amp = Math.max(0.5, Math.min(1.4, intensity))

  const filter = ctx.createBiquadFilter()
  filter.type = "lowpass"
  filter.frequency.setValueAtTime(2000, t)
  filter.frequency.exponentialRampToValueAtTime(340, t + 0.34)
  filter.Q.setValueAtTime(2.5, t)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.linearRampToValueAtTime(0.22 * amp, t + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36)

  filter.connect(gain)
  gain.connect(out)

  const baseFreq = 196 // warm G3 metallic resonance
  const osc1 = ctx.createOscillator()
  osc1.type = "sawtooth"
  osc1.frequency.setValueAtTime(baseFreq, t)
  osc1.connect(filter)
  osc1.start(t)
  osc1.stop(t + 0.38)

  const osc2 = ctx.createOscillator()
  osc2.type = "triangle"
  osc2.frequency.setValueAtTime(baseFreq * 2.01, t)
  osc2.connect(filter)
  osc2.start(t)
  osc2.stop(t + 0.38)
}

/** Smooth pneumatic/magnetic air sweep for Project Drawer, Command Palette, & Zero Gravity. */
export function playWhoosh(): void {
  if (!soundEnabled) return
  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime

  const src = ctx.createBufferSource()
  src.buffer = getNoiseBuffer(ctx)

  const lp = ctx.createBiquadFilter()
  lp.type = "lowpass"
  lp.frequency.setValueAtTime(180, t)
  lp.frequency.exponentialRampToValueAtTime(1400, t + 0.09)
  lp.frequency.exponentialRampToValueAtTime(260, t + 0.24)
  lp.Q.setValueAtTime(1.5, t)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.linearRampToValueAtTime(0.32, t + 0.055)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25)

  src.connect(lp)
  lp.connect(gain)
  gain.connect(out)
  src.start(t)
  src.stop(t + 0.26)
}

export function playZeroGravity(activating: boolean): void {
  if (!soundEnabled) return
  playWhoosh()
  const r = ready()
  if (!r) return
  const { ctx, out } = r
  const t = ctx.currentTime

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = "sine"
  if (activating) {
    osc.frequency.setValueAtTime(220, t)
    osc.frequency.exponentialRampToValueAtTime(480, t + 0.16)
  } else {
    osc.frequency.setValueAtTime(440, t)
    osc.frequency.exponentialRampToValueAtTime(196, t + 0.15)
  }
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.linearRampToValueAtTime(0.18, t + 0.025)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.17)
  osc.connect(gain)
  gain.connect(out)
  osc.start(t)
  osc.stop(t + 0.18)
}

/**
 * Synthesized 6-second sports car ignition, idle rumble, mid-rev, launch control build & full-throttle sweep.
 * Pure Web Audio API (zero external .mp3/.wav downloads, instant 0ms start).
 */
export function playCarRevLaunch(durationSec = 5.85): () => void {
  if (!soundEnabled) return () => {}
  const r = ready()
  if (!r) return () => {}
  const { ctx, out } = r
  const t = ctx.currentTime
  const dur = Math.max(2.0, durationSec)

  const engineGain = ctx.createGain()
  engineGain.gain.setValueAtTime(0.001, t)
  // Stage 1 (0-2s): Ignition bark settling into deep muscular idle
  engineGain.gain.linearRampToValueAtTime(0.28, t + 0.14)
  engineGain.gain.linearRampToValueAtTime(0.21, t + 0.65)
  engineGain.gain.setValueAtTime(0.21, t + dur * 0.34)
  // Stage 2 (2-4.8s): Rising mid-rev & launch control build
  engineGain.gain.linearRampToValueAtTime(0.28, t + dur * 0.72)
  // Stage 3 (4.8-6s): Full-throttle launch surge & clean release
  engineGain.gain.linearRampToValueAtTime(0.36, t + dur * 0.88)
  engineGain.gain.exponentialRampToValueAtTime(0.0001, t + dur)

  const engineFilter = ctx.createBiquadFilter()
  engineFilter.type = "lowpass"
  engineFilter.Q.setValueAtTime(3.2, t)
  engineFilter.frequency.setValueAtTime(240, t)
  engineFilter.frequency.exponentialRampToValueAtTime(740, t + 0.28) // ignition bark
  engineFilter.frequency.exponentialRampToValueAtTime(290, t + 0.78) // idle settle
  engineFilter.frequency.exponentialRampToValueAtTime(420, t + dur * 0.34)
  engineFilter.frequency.exponentialRampToValueAtTime(1180, t + dur * 0.74) // mid-rev
  engineFilter.frequency.exponentialRampToValueAtTime(2150, t + dur * 0.9) // full throttle launch
  engineFilter.frequency.exponentialRampToValueAtTime(520, t + dur)

  engineFilter.connect(engineGain)
  engineGain.connect(out)

  // Deep dual-cylinder sawtooth + sub-harmonic V8/V10 growl
  const oscMain = ctx.createOscillator()
  oscMain.type = "sawtooth"
  oscMain.frequency.setValueAtTime(48, t)
  oscMain.frequency.exponentialRampToValueAtTime(116, t + 0.26)
  oscMain.frequency.exponentialRampToValueAtTime(64, t + 0.75)
  oscMain.frequency.setValueAtTime(68, t + dur * 0.34)
  oscMain.frequency.exponentialRampToValueAtTime(142, t + dur * 0.62)
  oscMain.frequency.exponentialRampToValueAtTime(175, t + dur * 0.78)
  oscMain.frequency.exponentialRampToValueAtTime(295, t + dur * 0.93)
  oscMain.connect(engineFilter)

  const oscHarmonic = ctx.createOscillator()
  oscHarmonic.type = "triangle"
  oscHarmonic.frequency.setValueAtTime(96, t)
  oscHarmonic.frequency.exponentialRampToValueAtTime(232, t + 0.26)
  oscHarmonic.frequency.exponentialRampToValueAtTime(128, t + 0.75)
  oscHarmonic.frequency.setValueAtTime(136, t + dur * 0.34)
  oscHarmonic.frequency.exponentialRampToValueAtTime(284, t + dur * 0.62)
  oscHarmonic.frequency.exponentialRampToValueAtTime(350, t + dur * 0.78)
  oscHarmonic.frequency.exponentialRampToValueAtTime(590, t + dur * 0.93)
  oscHarmonic.connect(engineFilter)

  // Turbocharger spool & intake whistle through Stages 2 -> 3
  const turboOsc = ctx.createOscillator()
  const turboGain = ctx.createGain()
  turboOsc.type = "sine"
  turboOsc.frequency.setValueAtTime(1400, t + dur * 0.42)
  turboOsc.frequency.exponentialRampToValueAtTime(3100, t + dur * 0.78)
  turboOsc.frequency.exponentialRampToValueAtTime(4600, t + dur * 0.94)
  turboGain.gain.setValueAtTime(0.0001, t)
  turboGain.gain.setValueAtTime(0.0001, t + dur * 0.42)
  turboGain.gain.linearRampToValueAtTime(0.055, t + dur * 0.85)
  turboGain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  turboOsc.connect(turboGain)
  turboGain.connect(out)

  oscMain.start(t)
  oscHarmonic.start(t)
  turboOsc.start(t + dur * 0.42)

  oscMain.stop(t + dur + 0.03)
  oscHarmonic.stop(t + dur + 0.03)
  turboOsc.stop(t + dur + 0.03)

  return () => {
    try {
      const stopT = ctx.currentTime
      engineGain.gain.cancelScheduledValues(stopT)
      engineGain.gain.setValueAtTime(Math.max(0.001, engineGain.gain.value), stopT)
      engineGain.gain.exponentialRampToValueAtTime(0.0001, stopT + 0.05)
      turboGain.gain.cancelScheduledValues(stopT)
      turboGain.gain.setValueAtTime(0.0001, stopT)
    } catch {}
  }
}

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
 * Synthesized 3-second sports car ignition, rev blip, turbo spool & launch sweep.
 * Pure Web Audio API (zero external .mp3/.wav downloads, instant 0ms start).
 */
export function playCarRevLaunch(durationSec = 2.85): () => void {
  if (!soundEnabled) return () => {}
  const r = ready()
  if (!r) return () => {}
  const { ctx, out } = r
  const t = ctx.currentTime
  const dur = Math.max(1.2, durationSec)

  const engineGain = ctx.createGain()
  engineGain.gain.setValueAtTime(0.001, t)
  engineGain.gain.linearRampToValueAtTime(0.24, t + 0.16)
  engineGain.gain.setValueAtTime(0.22, t + dur * 0.52)
  engineGain.gain.linearRampToValueAtTime(0.32, t + dur * 0.85)
  engineGain.gain.exponentialRampToValueAtTime(0.0001, t + dur)

  const engineFilter = ctx.createBiquadFilter()
  engineFilter.type = "lowpass"
  engineFilter.Q.setValueAtTime(3.0, t)
  engineFilter.frequency.setValueAtTime(220, t)
  engineFilter.frequency.exponentialRampToValueAtTime(640, t + 0.45)
  engineFilter.frequency.exponentialRampToValueAtTime(360, t + 0.95)
  engineFilter.frequency.exponentialRampToValueAtTime(1750, t + dur * 0.88)
  engineFilter.frequency.exponentialRampToValueAtTime(520, t + dur)

  engineFilter.connect(engineGain)
  engineGain.connect(out)

  // Deep dual-cylinder sawtooth + sub triangle V8/V10 growl
  const oscMain = ctx.createOscillator()
  oscMain.type = "sawtooth"
  oscMain.frequency.setValueAtTime(56, t)
  oscMain.frequency.exponentialRampToValueAtTime(118, t + 0.42)
  oscMain.frequency.exponentialRampToValueAtTime(76, t + 0.92)
  oscMain.frequency.exponentialRampToValueAtTime(165, t + dur * 0.72)
  oscMain.frequency.exponentialRampToValueAtTime(248, t + dur * 0.92)
  oscMain.connect(engineFilter)

  const oscHarmonic = ctx.createOscillator()
  oscHarmonic.type = "triangle"
  oscHarmonic.frequency.setValueAtTime(112, t)
  oscHarmonic.frequency.exponentialRampToValueAtTime(236, t + 0.42)
  oscHarmonic.frequency.exponentialRampToValueAtTime(152, t + 0.92)
  oscHarmonic.frequency.exponentialRampToValueAtTime(330, t + dur * 0.72)
  oscHarmonic.frequency.exponentialRampToValueAtTime(496, t + dur * 0.92)
  oscHarmonic.connect(engineFilter)

  // Turbocharger high spooling whistle near launch
  const turboOsc = ctx.createOscillator()
  const turboGain = ctx.createGain()
  turboOsc.type = "sine"
  turboOsc.frequency.setValueAtTime(1600, t + dur * 0.45)
  turboOsc.frequency.exponentialRampToValueAtTime(4200, t + dur * 0.92)
  turboGain.gain.setValueAtTime(0.0001, t)
  turboGain.gain.setValueAtTime(0.0001, t + dur * 0.45)
  turboGain.gain.linearRampToValueAtTime(0.065, t + dur * 0.85)
  turboGain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  turboOsc.connect(turboGain)
  turboGain.connect(out)

  oscMain.start(t)
  oscHarmonic.start(t)
  turboOsc.start(t + dur * 0.45)

  oscMain.stop(t + dur + 0.02)
  oscHarmonic.stop(t + dur + 0.02)
  turboOsc.stop(t + dur + 0.02)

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

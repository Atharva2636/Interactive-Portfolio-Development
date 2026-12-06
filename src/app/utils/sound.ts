import { useEffect, useState } from "react"

type Listener = (enabled: boolean) => void

let soundEnabled = false
let audioCtx: AudioContext | null = null
let noiseBuffer: AudioBuffer | null = null
let lastHoverAt = 0
let lastTickAt = 0
const listeners = new Set<Listener>()

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer
  }
  const length = Math.floor(ctx.sampleRate * 0.35)
  const buf = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1
  }
  noiseBuffer = buf
  return buf
}

export function isSoundEnabled(): boolean {
  return soundEnabled
}

export function setSoundEnabled(next: boolean): void {
  soundEnabled = next
  if (next) {
    ensureContext()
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

/** Soft, debounced high-craft studio hover ping. */
export function playHover(): void {
  if (!soundEnabled) return
  const nowMs = performance.now()
  if (nowMs - lastHoverAt < 55) return
  lastHoverAt = nowMs

  const ctx = ensureContext()
  if (!ctx) return
  const t = ctx.currentTime

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = "sine"
  osc.frequency.setValueAtTime(1180, t)
  osc.frequency.exponentialRampToValueAtTime(860, t + 0.032)

  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(0.018, t + 0.005)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.035)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.04)
}

/** Tactile mechanical studio micro-click on press/selection. */
export function playClick(force = false): void {
  if (!soundEnabled && !force) return
  const ctx = ensureContext()
  if (!ctx) return
  const t = ctx.currentTime

  // Low-mid transient thud
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = "triangle"
  osc.frequency.setValueAtTime(340, t)
  osc.frequency.exponentialRampToValueAtTime(120, t + 0.028)

  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(0.045, t + 0.003)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.035)
}

/** Crisp machined rotary bezel detent tick. */
export function playTick(): void {
  if (!soundEnabled) return
  const nowMs = performance.now()
  if (nowMs - lastTickAt < 35) return
  lastTickAt = nowMs

  const ctx = ensureContext()
  if (!ctx) return
  const t = ctx.currentTime

  const src = ctx.createBufferSource()
  src.buffer = getNoiseBuffer(ctx)

  const filter = ctx.createBiquadFilter()
  filter.type = "bandpass"
  filter.frequency.setValueAtTime(2100, t)
  filter.Q.setValueAtTime(4.5, t)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(0.05, t + 0.002)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.018)

  src.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  src.start(t)
  src.stop(t + 0.022)
}

/** Gentle low-pass filtered air whoosh for Project Drawer & Command Palette. */
export function playWhoosh(): void {
  if (!soundEnabled) return
  const ctx = ensureContext()
  if (!ctx) return
  const t = ctx.currentTime

  const src = ctx.createBufferSource()
  src.buffer = getNoiseBuffer(ctx)

  const filter = ctx.createBiquadFilter()
  filter.type = "lowpass"
  filter.frequency.setValueAtTime(220, t)
  filter.frequency.exponentialRampToValueAtTime(1100, t + 0.09)
  filter.frequency.exponentialRampToValueAtTime(280, t + 0.22)
  filter.Q.setValueAtTime(1.4, t)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(0.048, t + 0.055)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.23)

  src.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  src.start(t)
  src.stop(t + 0.24)
}

/** Subtle harmonic lift/drop cue when toggling Zero Gravity physics. */
export function playZeroGravity(activating: boolean): void {
  if (!soundEnabled) return
  const ctx = ensureContext()
  if (!ctx) return
  const t = ctx.currentTime

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = "sine"
  if (activating) {
    osc.frequency.setValueAtTime(240, t)
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.16)
  } else {
    osc.frequency.setValueAtTime(480, t)
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.14)
  }

  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(0.036, t + 0.025)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.17)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.18)
}

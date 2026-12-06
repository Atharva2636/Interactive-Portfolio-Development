import { useCallback, useEffect, useRef, useState } from "react"

export interface GyroState {
  gamma: number
  beta: number
  active: boolean
}

const sharedGyro: GyroState = { gamma: 0, beta: 0, active: false }
let listenerAttached = false
const subscribers = new Set<() => void>()

function attachWindowGyro() {
  if (listenerAttached || typeof window === "undefined") return
  const onOrient = (e: DeviceOrientationEvent) => {
    if (e.gamma == null && e.beta == null) return
    sharedGyro.gamma = Math.max(-45, Math.min(45, e.gamma ?? 0))
    sharedGyro.beta = Math.max(-45, Math.min(45, (e.beta ?? 45) - 45))
    if (!sharedGyro.active) {
      sharedGyro.active = true
      subscribers.forEach((cb) => cb())
    }
  }
  window.addEventListener("deviceorientation", onOrient, true)
  listenerAttached = true
}

export async function requestGyroPermission() {
  if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return false
  const DOE = window.DeviceOrientationEvent as unknown as {
    requestPermission?: () => Promise<"granted" | "denied">
  }
  if (typeof DOE?.requestPermission === "function") {
    try {
      const res = await DOE.requestPermission()
      if (res === "granted") {
        attachWindowGyro()
        return true
      }
      return false
    } catch {
      return false
    }
  }
  attachWindowGyro()
  return true
}

export function useGyro() {
  const [active, setActive] = useState(sharedGyro.active)
  const gyroRef = useRef<GyroState>(sharedGyro)

  useEffect(() => {
    const notify = () => setActive(sharedGyro.active)
    subscribers.add(notify)

    if (typeof window !== "undefined" && "DeviceOrientationEvent" in window) {
      const DOE = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<string>
      }
      if (typeof DOE?.requestPermission !== "function") {
        attachWindowGyro()
      }
    }

    return () => {
      subscribers.delete(notify)
    }
  }, [])

  const requestOnGesture = useCallback(() => {
    void requestGyroPermission()
  }, [])

  return { gyroRef, gyroActive: active, requestOnGesture }
}

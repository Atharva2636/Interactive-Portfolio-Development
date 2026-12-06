import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import * as THREE from "three"
import { playCarRevLaunch, playClick } from "../utils/sound"

const LOADER_DURATION_MS = 3000

function createSoftGlowTexture(innerRgb: string, outerRgb: string) {
  const c = document.createElement("canvas")
  c.width = 256
  c.height = 256
  const ctx = c.getContext("2d")!
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 126)
  g.addColorStop(0, innerRgb)
  g.addColorStop(0.45, outerRgb)
  g.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

function buildSupercarMesh() {
  const car = new THREE.Group()

  // Deep Glossy Metallic Rosso Corsa Paint (#9B0A16 -> #C8102E)
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0xa80b18,
    emissive: 0x240205,
    metalness: 0.62,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  })

  const darkCarbonMat = new THREE.MeshStandardMaterial({
    color: 0x14151a,
    metalness: 0.35,
    roughness: 0.45,
  })

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x05060a,
    metalness: 0.25,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  })

  const alloyMat = new THREE.MeshStandardMaterial({
    color: 0xe4e4e7,
    metalness: 0.85,
    roughness: 0.2,
  })

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x0f0f13,
    metalness: 0.1,
    roughness: 0.8,
  })

  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xe11d48 })
  const caliperMat = new THREE.MeshStandardMaterial({
    color: 0xc8102e,
    metalness: 0.4,
    roughness: 0.35,
  })

  // 1. Sleek Lower Aerodynamic Supercar Hull
  const bodyShape = new THREE.Shape()
  bodyShape.moveTo(-2.06, 0.24)
  bodyShape.lineTo(-2.14, 0.38)
  bodyShape.quadraticCurveTo(-1.72, 0.62, -1.04, 0.7)
  bodyShape.lineTo(1.22, 0.72)
  bodyShape.quadraticCurveTo(1.66, 0.76, 1.98, 0.74)
  bodyShape.lineTo(2.06, 0.42)
  bodyShape.lineTo(1.88, 0.24)
  bodyShape.lineTo(-2.06, 0.24)

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.62,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.09,
    bevelSegments: 12,
    curveSegments: 40,
  })
  bodyGeo.translate(0, 0, -0.81)
  bodyGeo.computeVertexNormals()
  car.add(new THREE.Mesh(bodyGeo, paintMat))

  // Flared front & rear arches
  const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.32, 1.94), paintMat)
  frontFender.position.set(-1.26, 0.45, 0)
  car.add(frontFender)

  const rearFender = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.4, 2.0), paintMat)
  rearFender.position.set(1.24, 0.5, 0)
  car.add(rearFender)

  // 2. Dark Tinted Teardrop Glass Canopy cleanly atop beltline
  const cabinShape = new THREE.Shape()
  cabinShape.moveTo(-0.98, 0.68)
  cabinShape.quadraticCurveTo(-0.48, 1.07, 0.14, 1.09)
  cabinShape.quadraticCurveTo(0.84, 1.07, 1.44, 0.72)
  cabinShape.lineTo(-0.98, 0.68)

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.24,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.06,
    bevelSegments: 10,
    curveSegments: 36,
  })
  cabinGeo.translate(0, 0, -0.62)
  cabinGeo.computeVertexNormals()
  car.add(new THREE.Mesh(cabinGeo, glassMat))

  const roofSpine = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.05, 0.92), paintMat)
  roofSpine.position.set(0.18, 1.09, 0)
  car.add(roofSpine)

  // Carbon aero splitter, floor tray, skirts & intakes
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 1.92), darkCarbonMat)
  splitter.position.set(-1.98, 0.21, 0)
  car.add(splitter)

  const undertray = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.06, 1.8), darkCarbonMat)
  undertray.position.set(0.02, 0.22, 0)
  car.add(undertray)

  const sideSkirt = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.09, 1.98), darkCarbonMat)
  sideSkirt.position.set(0.02, 0.26, 0)
  car.add(sideSkirt)

  const scoops = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 1.94), darkCarbonMat)
  scoops.position.set(0.46, 0.49, 0)
  car.add(scoops)

  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.045, 1.94), darkCarbonMat)
  wingBlade.position.set(1.94, 0.98, 0)
  wingBlade.rotation.z = -0.1
  car.add(wingBlade)

  const pylonGeo = new THREE.BoxGeometry(0.14, 0.25, 0.045)
  ;[-0.44, 0.44].forEach((zOff) => {
    const pylon = new THREE.Mesh(pylonGeo, darkCarbonMat)
    pylon.position.set(1.88, 0.85, zOff)
    pylon.rotation.z = 0.22
    car.add(pylon)
  })

  // Crisp White LED Headlight Blades
  const headGeo = new THREE.BoxGeometry(0.34, 0.045, 0.32)
  ;[-0.64, 0.64].forEach((zOff) => {
    const hl = new THREE.Mesh(headGeo, headlightMat)
    hl.position.set(-2.0, 0.46, zOff)
    hl.rotation.z = 0.22
    hl.rotation.y = zOff < 0 ? 0.16 : -0.16
    car.add(hl)
  })

  // Red OLED Tail-Light Streak
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 1.74), taillightMat)
  tailBar.position.set(2.1, 0.62, 0)
  car.add(tailBar)

  // 4 Spinning Wheels (Left/Right × Front/Rear) + Brake Calipers
  const wheels: any[] = []
  const wheelCoords = [
    { x: -1.26, z: 0.92, front: true },
    { x: -1.26, z: -0.92, front: true },
    { x: 1.24, z: 0.95, front: false },
    { x: 1.24, z: -0.95, front: false },
  ]

  const tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 28)
  tireGeo.rotateX(Math.PI / 2)
  const rimOuterGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.295, 20)
  rimOuterGeo.rotateX(Math.PI / 2)
  const spokeGeo = new THREE.BoxGeometry(0.44, 0.035, 0.305)
  const calGeo = new THREE.BoxGeometry(0.14, 0.18, 0.08)

  wheelCoords.forEach((wc) => {
    const hub = new THREE.Group()
    hub.position.set(wc.x, 0.36, wc.z)

    const spinGroup = new THREE.Group()
    spinGroup.add(new THREE.Mesh(tireGeo, tireMat))
    spinGroup.add(new THREE.Mesh(rimOuterGeo, darkCarbonMat))

    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(spokeGeo, alloyMat)
      spoke.rotation.z = (s * Math.PI) / 5
      spinGroup.add(spoke)
    }

    hub.add(spinGroup)
    wheels.push(spinGroup)

    // Fixed Rosso brake caliper inside rim
    const caliper = new THREE.Mesh(calGeo, caliperMat)
    caliper.position.set(wc.front ? 0.14 : -0.14, 0.06, wc.z > 0 ? 0.05 : -0.05)
    hub.add(caliper)

    car.add(hub)
  })

  return { car, wheels }
}

export function Loader({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0)
  const [open, setOpen] = useState(true)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stopAudioRef = useRef<(() => void) | null>(null)
  const startedAudioRef = useRef(false)
  const finishedRef = useRef(false)

  const triggerFinish = () => {
    if (finishedRef.current) return
    finishedRef.current = true
    setOpen(false)
    window.setTimeout(onDone, 480)
  }

  const ensureCarAudio = () => {
    if (startedAudioRef.current) return
    const stop = playCarRevLaunch(2.85)
    stopAudioRef.current = stop
    // Only mark started if Web Audio wasn't blocked by browser policy yet
    startedAudioRef.current = true
  }

  useEffect(() => {
    // Attempt immediate pre-warmed audio ignition; also bind first gesture while loading
    stopAudioRef.current = playCarRevLaunch(2.85)

    const onUnlockTap = () => {
      if (!startedAudioRef.current) {
        startedAudioRef.current = true
        stopAudioRef.current?.()
        stopAudioRef.current = playCarRevLaunch(2.4)
      }
    }
    window.addEventListener("pointerdown", onUnlockTap, { once: true, passive: true })

    const canvas = canvasRef.current
    let renderer: any = null
    let rafId = 0
    const startMs = performance.now()

    if (canvas) {
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.25
        renderer.outputColorSpace = THREE.SRGBColorSpace
      } catch {
        renderer = null
      }
    }

    if (renderer && canvas) {
      const scene = new THREE.Scene()
      scene.background = new THREE.Color(0x09090c)
      scene.fog = new THREE.FogExp2(0x09090c, 0.065)

      const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100)

      // Pure Obsidian Studio Softboxes + Clearcoat Specular Lights (zero bright floor wash)
      const hemi = new THREE.HemisphereLight(0xfff1dc, 0x09090c, 1.15)
      scene.add(hemi)

      const keyLight = new THREE.DirectionalLight(0xfff1dc, 3.4)
      keyLight.position.set(-4.5, 8.5, 6.5)
      scene.add(keyLight)

      const topStrip = new THREE.DirectionalLight(0xffffff, 2.2)
      topStrip.position.set(0, 10, 2)
      scene.add(topStrip)

      const rimLight = new THREE.DirectionalLight(0xf59e0b, 2.4)
      rimLight.position.set(6, 4.5, -5)
      scene.add(rimLight)

      const crimsonFill = new THREE.PointLight(0xc8102e, 5.2, 14)
      crimsonFill.position.set(-1.5, 1.8, 3.8)
      scene.add(crimsonFill)

      // Dark Obsidian Studio Floor
      const floorGeo = new THREE.PlaneGeometry(60, 60)
      floorGeo.rotateX(-Math.PI / 2)
      const floorMat = new THREE.MeshStandardMaterial({
        color: 0x07070a,
        metalness: 0.15,
        roughness: 0.85,
      })
      scene.add(new THREE.Mesh(floorGeo, floorMat))

      // Subtle radial floor underglow & soft headlight cone washes
      const crimsonTex = createSoftGlowTexture("rgba(200, 16, 46, 0.28)", "rgba(155, 10, 22, 0.1)")
      const tailGlowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(6.8, 3.6),
        new THREE.MeshBasicMaterial({ map: crimsonTex, transparent: true, depthWrite: false })
      )
      tailGlowPlane.rotation.x = -Math.PI / 2
      tailGlowPlane.position.set(0.4, 0.015, 0)
      scene.add(tailGlowPlane)

      const headTex = createSoftGlowTexture("rgba(248, 250, 252, 0.26)", "rgba(245, 158, 11, 0.08)")
      const headBeam = new THREE.Mesh(
        new THREE.PlaneGeometry(6.4, 3.2),
        new THREE.MeshBasicMaterial({ map: headTex, transparent: true, depthWrite: false })
      )
      headBeam.rotation.x = -Math.PI / 2
      headBeam.position.set(-3.8, 0.015, 0)
      scene.add(headBeam)

      // Speed Streaks along the studio floor
      const streakCount = 26
      const streaks: { mesh: any; speed: number; span: number }[] = []
      const streakGeo = new THREE.BoxGeometry(1.1, 0.012, 0.025)
      const streakMatAmber = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.55,
      })
      const streakMatCrimson = new THREE.MeshBasicMaterial({
        color: 0xc8102e,
        transparent: true,
        opacity: 0.65,
      })
      for (let i = 0; i < streakCount; i++) {
        const mesh = new THREE.Mesh(streakGeo, i % 3 === 0 ? streakMatCrimson : streakMatAmber)
        mesh.position.set(
          (Math.random() - 0.5) * 24,
          0.02 + Math.random() * 0.55,
          (i % 2 === 0 ? 1 : -1) * (1.8 + Math.random() * 4.5)
        )
        scene.add(mesh)
        streaks.push({ mesh, speed: 0.16 + Math.random() * 0.2, span: 13 })
      }

      const { car, wheels } = buildSupercarMesh()
      scene.add(car)

      const syncViewport = () => {
        const w = Math.max(320, window.innerWidth)
        const h = Math.max(420, window.innerHeight)
        renderer.setSize(w, h, false)
        const aspect = w / h
        camera.fov = aspect < 0.7 ? 46 : aspect < 1 ? 43 : 36
        camera.aspect = aspect
        camera.updateProjectionMatrix()
      }
      syncViewport()
      window.addEventListener("resize", syncViewport, { passive: true })

      const tick = (now: number) => {
        const elapsed = now - startMs
        const u = Math.min(1, elapsed / LOADER_DURATION_MS)
        // Smooth acceleration curve
        const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2
        const nextPct = Math.min(100, Math.round(eased * 100))
        setPct(nextPct)

        const w = window.innerWidth
        const h = Math.max(1, window.innerHeight)
        const aspect = w / h

        // Auto-fit camera distance from viewport aspect ratio so entire car + wing + front splitter fits 100% inside 360px & 1440px screens
        const fovRad = (camera.fov * Math.PI) / 180
        const tanHalfH = Math.tan(fovRad / 2) * aspect
        const fitRadius = 2.45 / Math.max(0.14, tanHalfH * 0.76)
        const baseRadius = Math.max(5.8, fitRadius)
        const orbitAngle = 0.68 + eased * 0.56
        const pushIn = baseRadius - eased * (aspect < 0.7 ? 0.5 : 0.7)

        // Car engine rev vibration + launch surge in final 14%
        const revAmp = u < 0.86 ? 0.005 + eased * 0.008 : 0.003
        car.position.y = Math.sin(now * 0.048) * revAmp
        if (u > 0.86) {
          const launchT = (u - 0.86) / 0.14
          car.position.x = -Math.pow(launchT, 2.2) * 14
          car.rotation.z = -launchT * 0.035
          headBeam.material.opacity = 1 - launchT
          tailGlowPlane.material.opacity = 1 - launchT
        } else {
          car.position.x = 0
          car.rotation.z = -Math.sin(u * Math.PI * 2) * 0.008
        }

        // Spin all 4 wheels forward
        const wheelSpeed = 0.09 + eased * 0.58
        for (let i = 0; i < wheels.length; i++) {
          wheels[i].rotation.z += wheelSpeed
        }

        // Speed streaks rush backward
        const streakVel = 0.12 + eased * 0.82
        for (let i = 0; i < streaks.length; i++) {
          const st = streaks[i]
          st.mesh.position.x += st.speed * streakVel * 2.4
          if (st.mesh.position.x > st.span) st.mesh.position.x = -st.span
        }

        camera.position.set(
          -Math.cos(orbitAngle) * pushIn,
          (aspect < 0.7 ? 2.15 : 1.55) - eased * 0.12,
          Math.sin(orbitAngle) * pushIn
        )
        camera.lookAt(car.position.x * 0.35, aspect < 0.7 ? 0.45 : 0.52, 0)

        renderer.render(scene, camera)

        if (u < 1) {
          rafId = requestAnimationFrame(tick)
        } else {
          triggerFinish()
        }
      }

      rafId = requestAnimationFrame(tick)

      return () => {
        cancelAnimationFrame(rafId)
        window.removeEventListener("resize", syncViewport)
        window.removeEventListener("pointerdown", onUnlockTap)
        stopAudioRef.current?.()
        crimsonTex.dispose()
        headTex.dispose()
        renderer.dispose()
      }
    }

    // Fallback 3-second percentage timer if WebGL context is unavailable
    const fallbackIv = window.setInterval(() => {
      const elapsed = performance.now() - startMs
      const u = Math.min(1, elapsed / LOADER_DURATION_MS)
      setPct(Math.round(u * 100))
      if (u >= 1) {
        window.clearInterval(fallbackIv)
        triggerFinish()
      }
    }, 30)

    return () => {
      window.clearInterval(fallbackIv)
      window.removeEventListener("pointerdown", onUnlockTap)
      stopAudioRef.current?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.52, ease: [0.76, 0, 0.24, 1] }}
          onPointerDown={ensureCarAudio}
          className="fixed inset-0 z-[10060] overflow-hidden bg-[#09090C] text-[#F8F7F4] select-none"
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full block"
          />

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between px-5 sm:px-10 md:px-14 pt-6 sm:pt-9">
            <div className="space-y-1">
              <div className="font-[Inter] font-semibold tracking-[0.2em] text-xs uppercase flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-[#C8102E]" />
                <span>ATHARVA · 26</span>
              </div>
              <div className="font-[JetBrains_Mono] text-[11px] text-[#A19E95]">
                Computer Science Engineer · Mumbai
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playClick()
                stopAudioRef.current?.()
                triggerFinish()
              }}
              className="min-h-[44px] px-4 py-2 rounded-full border border-white/15 bg-[#141418] hover:border-[#F59E0B] font-[JetBrains_Mono] text-[11px] uppercase tracking-[0.14em] text-[#D6D3CD] hover:text-[#F8F7F4] transition-colors"
            >
              Skip →
            </button>
          </div>

          {/* Bottom Percentage Counter + Ignition Telemetry */}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 flex items-end justify-between px-5 sm:px-10 md:px-14 pb-6 sm:pb-10">
            <div className="space-y-2 max-w-[220px] sm:max-w-xs">
              <div className="font-[JetBrains_Mono] text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#F59E0B]">
                {pct < 35
                  ? "IGNITION SEQUENCE"
                  : pct < 85
                  ? "SPOOLING TELEMETRY"
                  : "LAUNCH CONTROL ACTIVE"}
              </div>
              <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-75"
                  style={{
                    width: `${pct}%`,
                    background: "linear-gradient(90deg, #9B0A16 0%, #C8102E 55%, #F59E0B 100%)",
                  }}
                />
              </div>
            </div>

            <div
              className="font-[JetBrains_Mono] font-bold tabular-nums leading-none text-[#F8F7F4]"
              style={{ fontSize: "clamp(46px, 11vw, 136px)" }}
            >
              {String(pct).padStart(3, "0")}
              <span className="text-[#C8102E] text-[0.38em] align-top ml-1">%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { playCarRevLaunch, playClick } from "../utils/sound"

const LOADER_DURATION_MS = 3000

function createGlowTexture(innerRgb: string, outerRgb: string) {
  const c = document.createElement("canvas")
  c.width = 256
  c.height = 256
  const ctx = c.getContext("2d")!
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 126)
  g.addColorStop(0, innerRgb)
  g.addColorStop(0.4, outerRgb)
  g.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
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
    startedAudioRef.current = true
    stopAudioRef.current?.()
    stopAudioRef.current = playCarRevLaunch(2.85)
  }

  useEffect(() => {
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
        renderer.toneMappingExposure = 1.05
        renderer.outputColorSpace = THREE.SRGBColorSpace
      } catch {
        renderer = null
      }
    }

    if (renderer && canvas) {
      const scene = new THREE.Scene()
      scene.background = new THREE.Color(0x060609)
      scene.fog = new THREE.FogExp2(0x060609, 0.048)

      const pmrem = new THREE.PMREMGenerator(renderer)
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
      scene.environment = envTex

      const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 120)

      // Showroom key light + warm bronze/amber rim light + subtle crimson fill
      const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.2)
      keyLight.position.set(4.5, 7.5, -5.5)
      scene.add(keyLight)

      const rimLight = new THREE.DirectionalLight(0xf59e0b, 1.5)
      rimLight.position.set(-6, 4, 5)
      scene.add(rimLight)

      const crimsonAccent = new THREE.PointLight(0xc8102e, 2.8, 12)
      crimsonAccent.position.set(2.2, 1.4, -3.4)
      scene.add(crimsonAccent)

      // Dark pitch-obsidian infinity floor (MeshBasicMaterial prevents washed-out grey light glare across floor)
      const floorGeo = new THREE.PlaneGeometry(80, 80)
      floorGeo.rotateX(-Math.PI / 2)
      const floorMat = new THREE.MeshBasicMaterial({
        color: 0x060609,
      })
      scene.add(new THREE.Mesh(floorGeo, floorMat))

      // Subtle under-car showroom spotlight halo + grounded contact shadow
      const showroomPoolTex = createGlowTexture("rgba(28, 12, 16, 0.55)", "rgba(18, 12, 10, 0.2)")
      const showroomPool = new THREE.Mesh(
        new THREE.PlaneGeometry(7.2, 8.8),
        new THREE.MeshBasicMaterial({ map: showroomPoolTex, transparent: true, depthWrite: false })
      )
      showroomPool.rotation.x = -Math.PI / 2
      showroomPool.position.set(0, 0.004, 0)
      scene.add(showroomPool)

      // Grounded soft contact shadow & headlight / tail floor light pools
      const shadowTex = createGlowTexture("rgba(0, 0, 0, 0.92)", "rgba(0, 0, 0, 0.48)")
      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.3, 5.4),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
      )
      shadowPlane.rotation.x = -Math.PI / 2
      shadowPlane.position.set(0, 0.008, 0)

      const headPoolTex = createGlowTexture("rgba(248, 250, 252, 0.24)", "rgba(245, 158, 11, 0.07)")
      const headPoolPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 4.6),
        new THREE.MeshBasicMaterial({ map: headPoolTex, transparent: true, depthWrite: false })
      )
      headPoolPlane.rotation.x = -Math.PI / 2
      headPoolPlane.position.set(0, 0.012, -3.5)

      const tailPoolTex = createGlowTexture("rgba(225, 29, 72, 0.3)", "rgba(155, 10, 22, 0.1)")
      const tailPoolPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(2.8, 2.4),
        new THREE.MeshBasicMaterial({ map: tailPoolTex, transparent: true, depthWrite: false })
      )
      tailPoolPlane.rotation.x = -Math.PI / 2
      tailPoolPlane.position.set(0, 0.012, 2.75)

      // Subtle glowing LED headlight flare sprites
      const flareTex = createGlowTexture("rgba(255, 255, 255, 0.95)", "rgba(226, 232, 240, 0.25)")
      const flareMat = new THREE.SpriteMaterial({
        map: flareTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const leftFlare = new THREE.Sprite(flareMat)
      leftFlare.position.set(-0.74, 0.66, -1.96)
      leftFlare.scale.set(0.75, 0.42, 1)
      const rightFlare = new THREE.Sprite(flareMat)
      rightFlare.position.set(0.74, 0.66, -1.96)
      rightFlare.scale.set(0.75, 0.42, 1)

      const carRig = new THREE.Group()
      carRig.add(shadowPlane)
      carRig.add(headPoolPlane)
      carRig.add(tailPoolPlane)
      carRig.add(leftFlare)
      carRig.add(rightFlare)
      scene.add(carRig)

      // Racing floor speed streaks along Z axis
      const streakCount = 22
      const streaks: { mesh: any; speed: number; span: number }[] = []
      const streakGeo = new THREE.BoxGeometry(0.024, 0.012, 1.35)
      const streakMatAmber = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.48,
      })
      const streakMatCrimson = new THREE.MeshBasicMaterial({
        color: 0xc8102e,
        transparent: true,
        opacity: 0.56,
      })
      for (let i = 0; i < streakCount; i++) {
        const mesh = new THREE.Mesh(streakGeo, i % 3 === 0 ? streakMatCrimson : streakMatAmber)
        mesh.position.set(
          (i % 2 === 0 ? 1 : -1) * (1.7 + Math.random() * 4.2),
          0.02 + Math.random() * 0.45,
          (Math.random() - 0.5) * 24
        )
        scene.add(mesh)
        streaks.push({ mesh, speed: 0.18 + Math.random() * 0.22, span: 13 })
      }

      // Showroom Materials
      const bodyPaintMat = new THREE.MeshPhysicalMaterial({
        color: 0x9e0b16,
        metalness: 0.75,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.6,
      })

      const tintedGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x07090e,
        metalness: 0.15,
        roughness: 0.05,
        transmission: 0.52,
        transparent: true,
        opacity: 0.78,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        envMapIntensity: 1.8,
      })

      const darkRimMat = new THREE.MeshStandardMaterial({
        color: 0x1f2128,
        metalness: 0.88,
        roughness: 0.22,
        envMapIntensity: 1.35,
      })

      const caliperMat = new THREE.MeshStandardMaterial({
        color: 0xc8102e,
        metalness: 0.45,
        roughness: 0.28,
        envMapIntensity: 1.1,
      })

      const headlightLedMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffffff,
        emissiveIntensity: 2.4,
      })

      const taillightLedMat = new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        emissive: 0xe11d48,
        emissiveIntensity: 2.5,
      })

      const wheels: any[] = []
      let loadedRoot: any = null
      let modelReady = false
      let sequenceStartMs: number | null = null

      const dracoLoader = new DRACOLoader()
      dracoLoader.setDecoderPath("/draco/")
      dracoLoader.preload()

      const gltfLoader = new GLTFLoader()
      gltfLoader.setDRACOLoader(dracoLoader)

      if (canvas) canvas.dataset.ferrari = "loading"

      gltfLoader.load(
        "/models/ferrari.glb",
        (gltf: any) => {
          const model = gltf.scene
          loadedRoot = model

          model.traverse((obj: any) => {
            if (!obj.isMesh) return
            const n = (obj.name || "").toLowerCase()
            const matName = (obj.material?.name || "").toLowerCase()

            if (n === "body" || matName === "body_color") {
              obj.material = bodyPaintMat
            } else if (n === "glass" || matName === "glass_gray") {
              obj.material = tintedGlassMat
            } else if (
              n.startsWith("rim_") ||
              n === "trim" ||
              matName === "metal_gray"
            ) {
              obj.material = darkRimMat
            } else if (n === "brake" || n === "brakes") {
              obj.material = caliperMat
            } else if (n === "leds" || n === "lights" || matName === "projector_glass") {
              obj.material = headlightLedMat
            } else if (n === "lights_red" || matName === "taillight_glass") {
              obj.material = taillightLedMat
            } else if (obj.material) {
              obj.material.envMapIntensity = 1.2
            }
          })

          // Ground car strictly onto floor y = 0 & center horizontally
          const box = new THREE.Box3().setFromObject(model)
          const center = box.getCenter(new THREE.Vector3())
          model.position.x -= center.x
          model.position.z -= center.z
          model.position.y -= box.min.y

          ;["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"].forEach((wName) => {
            const wObj = model.getObjectByName(wName)
            if (wObj) wheels.push(wObj)
          })

          carRig.add(model)
          modelReady = true
          sequenceStartMs = performance.now()
          if (canvas) canvas.dataset.ferrari = "ready"
          if (!startedAudioRef.current) {
            stopAudioRef.current?.()
            stopAudioRef.current = playCarRevLaunch(2.85)
          }
        },
        undefined,
        (err: unknown) => {
          if (canvas) canvas.dataset.ferrari = "error:" + String(err)
          modelReady = true
          sequenceStartMs = performance.now()
        }
      )

      // Safety cap so slow networks still kick off even if model takes >3.5s
      const safetyTimer = window.setTimeout(() => {
        if (!modelReady) {
          modelReady = true
          sequenceStartMs = performance.now()
        }
      }, 3500)

      const syncViewport = () => {
        const w = Math.max(320, window.innerWidth)
        const h = Math.max(420, window.innerHeight)
        renderer.setSize(w, h, false)
        const aspect = w / h
        camera.fov = aspect < 0.7 ? 42 : aspect < 1.0 ? 39 : 34
        camera.aspect = aspect
        camera.updateProjectionMatrix()
      }
      syncViewport()
      window.addEventListener("resize", syncViewport, { passive: true })

      let disposed = false
      const tick = (now: number) => {
        if (disposed) return
        const u = sequenceStartMs === null ? 0 : Math.min(1, (now - sequenceStartMs) / LOADER_DURATION_MS)
        const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2
        setPct(Math.min(100, Math.round(eased * 100)))

        const w = window.innerWidth
        const h = Math.max(1, window.innerHeight)
        const aspect = w / h

        // Compute distance from viewport aspect so full 4.5m Ferrari + headlights stay unclipped at 360px & 1440px
        const fovRad = (camera.fov * Math.PI) / 180
        const tanHalfH = Math.tan(fovRad / 2) * aspect
        const fitDist = 2.2 / Math.max(0.14, tanHalfH * 0.84)
        const radius = Math.max(aspect < 1 ? 7.6 : 5.75, fitDist)

        // Smooth front-3/4 camera push & orbit showing hood, headlights, and gunmetal rims
        const orbitAngle = 0.52 + eased * 0.44
        const pushIn = radius - eased * (aspect < 0.7 ? 0.65 : 0.75)

        // Subtle engine rev micro-vibration + forward -Z launch acceleration in final 7% (~210ms)
        if (u > 0.93) {
          const launchT = (u - 0.93) / 0.07
          carRig.position.z = -Math.pow(launchT, 2.2) * 14
          carRig.rotation.x = launchT * 0.025 // rear weight transfer squat
          headPoolPlane.material.opacity = 1 - launchT
          tailPoolPlane.material.opacity = 1 - launchT
          flareMat.opacity = 1 - launchT
        } else {
          carRig.position.z = 0
          carRig.position.y = Math.sin(now * 0.048) * 0.0025
          carRig.rotation.x = 0
        }

        // Spin all 4 real Ferrari wheels smoothly along X axis (rolling toward -Z front)
        const wheelSpin = 0.08 + eased * 0.55
        for (let i = 0; i < wheels.length; i++) {
          wheels[i].rotation.x -= wheelSpin
        }

        // Speed streaks rush backward (+Z)
        const streakVel = 0.12 + eased * 0.82
        for (let i = 0; i < streaks.length; i++) {
          const st = streaks[i]
          st.mesh.position.z += st.speed * streakVel * 2.4
          if (st.mesh.position.z > st.span) st.mesh.position.z = -st.span
        }

        camera.position.set(
          Math.sin(orbitAngle) * pushIn,
          (aspect < 0.7 ? 1.75 : 1.38) - eased * 0.1,
          -Math.cos(orbitAngle) * pushIn
        )
        camera.lookAt(0, aspect < 0.7 ? 0.52 : 0.62, carRig.position.z * 0.35)

        renderer.render(scene, camera)

        if (u < 1) {
          rafId = requestAnimationFrame(tick)
        } else {
          triggerFinish()
        }
      }

      rafId = requestAnimationFrame(tick)

      return () => {
        disposed = true
        window.clearTimeout(safetyTimer)
        cancelAnimationFrame(rafId)
        window.removeEventListener("resize", syncViewport)
        window.removeEventListener("pointerdown", onUnlockTap)
        stopAudioRef.current?.()
        if (loadedRoot) {
          loadedRoot.traverse((obj: any) => {
            obj.geometry?.dispose?.()
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m: any) => m.dispose?.())
            } else {
              obj.material?.dispose?.()
            }
          })
        }
        floorGeo.dispose()
        floorMat.dispose()
        showroomPoolTex.dispose()
        showroomPool.geometry.dispose()
        showroomPool.material.dispose()
        streakGeo.dispose()
        streakMatAmber.dispose()
        streakMatCrimson.dispose()
        bodyPaintMat.dispose()
        tintedGlassMat.dispose()
        darkRimMat.dispose()
        caliperMat.dispose()
        headlightLedMat.dispose()
        taillightLedMat.dispose()
        shadowTex.dispose()
        headPoolTex.dispose()
        tailPoolTex.dispose()
        flareTex.dispose()
        flareMat.dispose()
        envTex.dispose()
        pmrem.dispose()
        dracoLoader.dispose()
        renderer.dispose()
      }
    }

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
          className="fixed inset-0 z-[10060] overflow-hidden bg-[#060609] text-[#F8F7F4] select-none"
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full block"
          />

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
                    background: "linear-gradient(90deg, #9E0B16 0%, #C8102E 55%, #F59E0B 100%)",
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

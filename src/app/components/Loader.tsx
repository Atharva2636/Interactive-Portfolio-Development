import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import * as THREE from "three"
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { playCarRevLaunch, playClick } from "../utils/sound"

const LOADER_DURATION_MS = 6000

function createGlowTexture(innerRgb: string, outerRgb: string, anisotropy: number) {
  const c = document.createElement("canvas")
  c.width = 512
  c.height = 512
  const ctx = c.getContext("2d")!
  const g = ctx.createRadialGradient(256, 256, 8, 256, 256, 252)
  g.addColorStop(0, innerRgb)
  g.addColorStop(0.42, outerRgb)
  g.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 512, 512)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = anisotropy
  return tex
}

/** 1024x1024 high-DPI enameled fender & hood shield crest with AS/26 racing emblem. */
function createShieldBadgeTexture(anisotropy: number) {
  const c = document.createElement("canvas")
  c.width = 1024
  c.height = 1024
  const ctx = c.getContext("2d")!

  // Gold-yellow racing enamel field
  const grad = ctx.createLinearGradient(0, 0, 1024, 1024)
  grad.addColorStop(0, "#FFE047")
  grad.addColorStop(0.55, "#F4C414")
  grad.addColorStop(1, "#D49E07")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1024, 1024)

  // Subtle brushed outer bezel border
  ctx.strokeStyle = "#111114"
  ctx.lineWidth = 54
  ctx.strokeRect(46, 46, 932, 932)

  // Tricolor top racing stripe
  ctx.fillStyle = "#059669"
  ctx.fillRect(110, 118, 268, 72)
  ctx.fillStyle = "#FFFFFF"
  ctx.fillRect(378, 118, 268, 72)
  ctx.fillStyle = "#DC2626"
  ctx.fillRect(646, 118, 268, 72)

  // Bold sculpted geometric emblem + AS·26 monogram
  ctx.fillStyle = "#0D0D10"
  ctx.beginPath()
  ctx.moveTo(512, 265)
  ctx.lineTo(740, 420)
  ctx.lineTo(660, 745)
  ctx.lineTo(512, 855)
  ctx.lineTo(364, 745)
  ctx.lineTo(284, 420)
  ctx.closePath()
  ctx.strokeStyle = "#0D0D10"
  ctx.lineWidth = 34
  ctx.stroke()

  ctx.font = "900 220px 'Unbounded', 'Inter', sans-serif"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText("AS", 512, 515)

  ctx.font = "700 96px 'JetBrains Mono', monospace"
  ctx.fillText("26", 512, 685)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = anisotropy
  tex.needsUpdate = true
  return tex
}

/** 1024x1024 high-DPI circular wheel center cap emblem with concentric alloy rim. */
function createCenterCapTexture(anisotropy: number) {
  const c = document.createElement("canvas")
  c.width = 1024
  c.height = 1024
  const ctx = c.getContext("2d")!

  ctx.fillStyle = "#111216"
  ctx.fillRect(0, 0, 1024, 1024)

  // Gold center medallion
  const gold = ctx.createRadialGradient(512, 460, 40, 512, 512, 420)
  gold.addColorStop(0, "#FFE259")
  gold.addColorStop(0.65, "#F2BF12")
  gold.addColorStop(1, "#BA8806")
  ctx.fillStyle = gold
  ctx.beginPath()
  ctx.arc(512, 512, 396, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = "#0D0D10"
  ctx.lineWidth = 34
  ctx.beginPath()
  ctx.arc(512, 512, 362, 0, Math.PI * 2)
  ctx.stroke()

  // Tricolor top arc accent
  ctx.fillStyle = "#059669"
  ctx.fillRect(344, 240, 112, 44)
  ctx.fillStyle = "#FFFFFF"
  ctx.fillRect(456, 240, 112, 44)
  ctx.fillStyle = "#DC2626"
  ctx.fillRect(568, 240, 112, 44)

  ctx.fillStyle = "#0D0D10"
  ctx.font = "900 260px 'Unbounded', 'Inter', sans-serif"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText("AS", 512, 540)

  ctx.font = "700 88px 'JetBrains Mono', monospace"
  ctx.fillText("26", 512, 725)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = anisotropy
  tex.needsUpdate = true
  return tex
}

/** Normalize UVs cleanly across the two widest planar axes per hub cap / steering crest. */
function projectCenterCapUVs(mesh: any) {
  const geo = mesh?.geometry
  const pos = geo?.attributes?.position
  if (!geo || !pos) return
  geo.computeBoundingBox()
  const box = geo.boundingBox
  if (!box) return
  const axes: { get: (idx: number) => number; min: number; span: number }[] = [
    { get: (idx: number) => pos.getX(idx), min: box.min.x, span: Math.max(0.0001, box.max.x - box.min.x) },
    { get: (idx: number) => pos.getY(idx), min: box.min.y, span: Math.max(0.0001, box.max.y - box.min.y) },
    { get: (idx: number) => pos.getZ(idx), min: box.min.z, span: Math.max(0.0001, box.max.z - box.min.z) },
  ].sort((a, b) => b.span - a.span)
  const uAxis = axes[0]
  const vAxis = axes[1]
  const uvs = new Float32Array(pos.count * 2)
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (uAxis.get(i) - uAxis.min) / uAxis.span
    uvs[i * 2 + 1] = (vAxis.get(i) - vAxis.min) / vAxis.span
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2))
}

/** Custom automotive photo-studio lightbox scene for razor-sharp PMREM linear reflections. */
function buildStudioEnvironment(pmrem: any) {
  const studio = new THREE.Scene()
  studio.background = new THREE.Color(0x050507)

  const stripMatWhite = new THREE.MeshBasicMaterial({ color: 0xffffff })
  const stripMatSoft = new THREE.MeshBasicMaterial({ color: 0xe6e8ee })
  const stripMatWarm = new THREE.MeshBasicMaterial({ color: 0xffd89b })
  const stripMatCrimson = new THREE.MeshBasicMaterial({ color: 0xc8102e })

  // Primary overhead longitudinal studio softbox strips (flowing clean highlights across hood & roof)
  const overheadMain = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 18), stripMatWhite)
  overheadMain.position.set(0, 7.5, 0)
  overheadMain.rotation.x = Math.PI / 2
  studio.add(overheadMain)

  const overheadSideR = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 16), stripMatSoft)
  overheadSideR.position.set(4.6, 5.2, 0)
  overheadSideR.lookAt(0, 0.8, 0)
  studio.add(overheadSideR)

  const overheadSideL = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 16), stripMatWarm)
  overheadSideL.position.set(-4.8, 4.8, 0)
  overheadSideL.lookAt(0, 0.8, 0)
  studio.add(overheadSideL)

  // Low flank light strips to sculpt crisp door & fender body lines
  const flankR = new THREE.Mesh(new THREE.PlaneGeometry(14, 0.55), stripMatWhite)
  flankR.position.set(7.5, 1.35, 0)
  flankR.rotation.y = -Math.PI / 2
  studio.add(flankR)

  const flankL = new THREE.Mesh(new THREE.PlaneGeometry(14, 0.45), stripMatCrimson)
  flankL.position.set(-7.5, 1.25, 0)
  flankL.rotation.y = Math.PI / 2
  studio.add(flankL)

  // Front nose accent bar
  const frontStrip = new THREE.Mesh(new THREE.PlaneGeometry(8, 0.65), stripMatWhite)
  frontStrip.position.set(0, 3.2, -9.5)
  frontStrip.lookAt(0, 0.6, 0)
  studio.add(frontStrip)

  const rt = pmrem.fromScene(studio, 0.015)

  overheadMain.geometry.dispose()
  overheadSideR.geometry.dispose()
  overheadSideL.geometry.dispose()
  flankR.geometry.dispose()
  flankL.geometry.dispose()
  frontStrip.geometry.dispose()
  stripMatWhite.dispose()
  stripMatSoft.dispose()
  stripMatWarm.dispose()
  stripMatCrimson.dispose()

  return rt
}

function easeInOutCubic(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

export function Loader({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0)
  const [stageLabel, setStageLabel] = useState("IGNITION SEQUENCE")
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
    stopAudioRef.current = playCarRevLaunch(5.85)
  }

  useEffect(() => {
    stopAudioRef.current = playCarRevLaunch(5.85)

    const onUnlockTap = () => {
      if (!startedAudioRef.current) {
        startedAudioRef.current = true
        stopAudioRef.current?.()
        stopAudioRef.current = playCarRevLaunch(5.2)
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
        const isDesktop = window.innerWidth >= 1024
        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, isDesktop ? 2.5 : 2)
        )
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.18
        renderer.outputColorSpace = THREE.SRGBColorSpace
      } catch {
        renderer = null
      }
    }

    if (renderer && canvas) {
      const maxAniso = Math.max(1, renderer.capabilities?.getMaxAnisotropy?.() || 1)
      const scene = new THREE.Scene()
      scene.background = new THREE.Color(0x050508)
      scene.fog = new THREE.Fog(0x050508, 9, 26)

      const pmrem = new THREE.PMREMGenerator(renderer)
      pmrem.compileEquirectangularShader?.()
      const studioRT = buildStudioEnvironment(pmrem)
      scene.environment = studioRT.texture

      const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 120)

      // Crisp automotive directional key & subtle edge rim
      const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.2)
      keyLight.position.set(4.5, 8.5, -5.5)
      scene.add(keyLight)

      const rimLight = new THREE.DirectionalLight(0xf59e0b, 1.35)
      rimLight.position.set(-6.5, 5.2, 5.5)
      scene.add(rimLight)

      const frontHeadSpot = new THREE.PointLight(0xffffff, 2.0, 9)
      frontHeadSpot.position.set(1.4, 1.1, -3.2)
      scene.add(frontHeadSpot)

      // Subtle dark obsidian floor disc that melts cleanly into #050508 (zero sharp horizon seam or orange glare)
      const floorAlphaTex = createGlowTexture("rgba(255, 255, 255, 0.92)", "rgba(255, 255, 255, 0.25)", maxAniso)
      const floorGeo = new THREE.CircleGeometry(9.5, 64)
      floorGeo.rotateX(-Math.PI / 2)
      const floorMat = new THREE.MeshStandardMaterial({
        color: 0x060609,
        metalness: 0.35,
        roughness: 0.62,
        envMapIntensity: 0.06,
        alphaMap: floorAlphaTex,
        transparent: true,
      })
      scene.add(new THREE.Mesh(floorGeo, floorMat))

      const shadowTex = createGlowTexture("rgba(0, 0, 0, 0.94)", "rgba(0, 0, 0, 0.56)", maxAniso)
      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 5.3),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
      )
      shadowPlane.rotation.x = -Math.PI / 2
      shadowPlane.position.set(0, 0.006, 0)

      const headPoolTex = createGlowTexture(
        "rgba(255, 255, 255, 0.3)",
        "rgba(248, 250, 252, 0.08)",
        maxAniso
      )
      const headPoolPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.3, 4.8),
        new THREE.MeshBasicMaterial({ map: headPoolTex, transparent: true, depthWrite: false })
      )
      headPoolPlane.rotation.x = -Math.PI / 2
      headPoolPlane.position.set(0, 0.01, -3.6)

      const tailPoolTex = createGlowTexture(
        "rgba(225, 29, 72, 0.32)",
        "rgba(154, 9, 21, 0.1)",
        maxAniso
      )
      const tailPoolPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(2.9, 2.5),
        new THREE.MeshBasicMaterial({ map: tailPoolTex, transparent: true, depthWrite: false })
      )
      tailPoolPlane.rotation.x = -Math.PI / 2
      tailPoolPlane.position.set(0, 0.01, 2.75)

      const flareTex = createGlowTexture(
        "rgba(255, 255, 255, 0.96)",
        "rgba(226, 232, 240, 0.28)",
        maxAniso
      )
      const flareMat = new THREE.SpriteMaterial({
        map: flareTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const leftFlare = new THREE.Sprite(flareMat)
      leftFlare.position.set(-0.74, 0.66, -1.96)
      leftFlare.scale.set(0.76, 0.42, 1)
      const rightFlare = new THREE.Sprite(flareMat)
      rightFlare.position.set(0.74, 0.66, -1.96)
      rightFlare.scale.set(0.76, 0.42, 1)

      const carRig = new THREE.Group()
      carRig.add(shadowPlane)
      carRig.add(headPoolPlane)
      carRig.add(tailPoolPlane)
      carRig.add(leftFlare)
      carRig.add(rightFlare)
      scene.add(carRig)

      // Racing floor speed streaks
      const streakCount = 26
      const streaks: { mesh: any; speed: number; span: number }[] = []
      const streakGeo = new THREE.BoxGeometry(0.022, 0.01, 1.45)
      const streakMatAmber = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.45,
      })
      const streakMatCrimson = new THREE.MeshBasicMaterial({
        color: 0xc8102e,
        transparent: true,
        opacity: 0.55,
      })
      for (let i = 0; i < streakCount; i++) {
        const mesh = new THREE.Mesh(streakGeo, i % 3 === 0 ? streakMatCrimson : streakMatAmber)
        mesh.position.set(
          (i % 2 === 0 ? 1 : -1) * (1.75 + Math.random() * 4.4),
          0.02 + Math.random() * 0.4,
          (Math.random() - 0.5) * 26
        )
        scene.add(mesh)
        streaks.push({ mesh, speed: 0.16 + Math.random() * 0.24, span: 14 })
      }

      // High-DPI 1024x1024 Crest & Wheel Cap Textures
      const shieldTex = createShieldBadgeTexture(maxAniso)
      const capTex = createCenterCapTexture(maxAniso)

      // Deep Showroom Materials
      const bodyPaintMat = new THREE.MeshPhysicalMaterial({
        color: 0x9a0915,
        metalness: 0.82,
        roughness: 0.13,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        envMapIntensity: 1.8,
      })

      const tintedGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x06080c,
        metalness: 0.12,
        roughness: 0.04,
        transmission: 0.46,
        transparent: true,
        opacity: 0.8,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        envMapIntensity: 2.1,
      })

      const tireRubberMat = new THREE.MeshStandardMaterial({
        color: 0x121316,
        metalness: 0.05,
        roughness: 0.82,
        envMapIntensity: 0.4,
      })

      const glossRimMat = new THREE.MeshStandardMaterial({
        color: 0x101216,
        metalness: 0.92,
        roughness: 0.14,
        envMapIntensity: 1.65,
      })

      const brakeDiscMat = new THREE.MeshStandardMaterial({
        color: 0xaab0ba,
        metalness: 0.9,
        roughness: 0.24,
        envMapIntensity: 1.4,
      })

      const caliperMat = new THREE.MeshStandardMaterial({
        color: 0xc8102e,
        metalness: 0.58,
        roughness: 0.22,
        envMapIntensity: 1.25,
      })

      const leatherInteriorMat = new THREE.MeshStandardMaterial({
        color: 0x1c1d22,
        metalness: 0.08,
        roughness: 0.62,
        envMapIntensity: 0.65,
      })

      const crimsonTrimMat = new THREE.MeshStandardMaterial({
        color: 0x6e0b14,
        metalness: 0.12,
        roughness: 0.52,
        envMapIntensity: 0.75,
      })

      const carbonMat = new THREE.MeshPhysicalMaterial({
        color: 0x141519,
        metalness: 0.38,
        roughness: 0.34,
        clearcoat: 0.55,
        clearcoatRoughness: 0.18,
        envMapIntensity: 1.1,
      })

      const shieldBadgeMat = new THREE.MeshPhysicalMaterial({
        map: shieldTex,
        metalness: 0.35,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.5,
      })

      const wheelCapMat = new THREE.MeshPhysicalMaterial({
        map: capTex,
        metalness: 0.4,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.55,
      })

      const headlightLedMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffffff,
        emissiveIntensity: 2.6,
      })

      const taillightLedMat = new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        emissive: 0xe11d48,
        emissiveIntensity: 2.8,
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
            } else if (n === "tire" || n === "grills" || n === "wipers" || matName === "tires") {
              obj.material = tireRubberMat
            } else if (n.startsWith("rim_") || n === "wheel") {
              obj.material = glossRimMat
            } else if (n === "brake") {
              obj.material = brakeDiscMat
            } else if (n === "brakes") {
              obj.material = caliperMat
            } else if (n === "centre" || n === "steering_centre") {
              projectCenterCapUVs(obj)
              obj.material = wheelCapMat
            } else if (n === "yellow_trim" || matName === "ferrari_yellow") {
              obj.material = shieldBadgeMat
            } else if (
              n === "interior_dark" ||
              n === "interior_light" ||
              n === "leather" ||
              n === "carpet" ||
              n === "plastic_gray" ||
              n === "steering_leather" ||
              n === "steering_column" ||
              n === "nuts"
            ) {
              obj.material = leatherInteriorMat
            } else if (n === "trim" || n === "steering_trim" || matName === "leather_red") {
              obj.material = crimsonTrimMat
            } else if (
              n === "carbon_fibre_trim" ||
              n === "carbon fibre" ||
              n === "steering_carbon" ||
              matName === "carbon_fiber"
            ) {
              obj.material = carbonMat
            } else if (n === "leds" || n === "lights" || matName === "projector_glass") {
              obj.material = headlightLedMat
            } else if (
              n === "lights_red" ||
              n === "steering_red_lights" ||
              matName === "taillight_glass"
            ) {
              obj.material = taillightLedMat
            } else if (obj.material) {
              obj.material.envMapIntensity = 1.35
            }

            // Enforce max anisotropy on every mesh texture so grazing angles remain razor-sharp
            const m = obj.material
            if (m) {
              ;[m.map, m.roughnessMap, m.metalnessMap, m.normalMap, m.aoMap].forEach((tex: any) => {
                if (tex && typeof tex.anisotropy === "number") {
                  tex.anisotropy = maxAniso
                  tex.needsUpdate = true
                }
              })
            }
          })

          // Ground tires flush onto y = 0 & center horizontally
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
            stopAudioRef.current = playCarRevLaunch(5.85)
          }
        },
        undefined,
        (err: unknown) => {
          if (canvas) canvas.dataset.ferrari = "error:" + String(err)
          modelReady = true
          sequenceStartMs = performance.now()
        }
      )

      const safetyTimer = window.setTimeout(() => {
        if (!modelReady) {
          modelReady = true
          sequenceStartMs = performance.now()
        }
      }, 3500)

      const syncViewport = () => {
        const w = Math.max(320, window.innerWidth)
        const h = Math.max(420, window.innerHeight)
        const isDesktop = w >= 1024
        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, isDesktop ? 2.5 : 2)
        )
        renderer.setSize(w, h, false)
        const aspect = w / h
        camera.fov = aspect < 0.7 ? 41 : aspect < 1.0 ? 38 : 34
        camera.aspect = aspect
        camera.updateProjectionMatrix()
      }
      syncViewport()
      window.addEventListener("resize", syncViewport, { passive: true })

      let disposed = false
      let lastStage = ""

      const tick = (now: number) => {
        if (disposed) return
        const u = sequenceStartMs === null ? 0 : Math.min(1, (now - sequenceStartMs) / LOADER_DURATION_MS)
        const pctVal = Math.min(100, Math.round(easeInOutCubic(u) * 100))
        setPct(pctVal)

        const nextLabel =
          u < 0.333
            ? "IGNITION SEQUENCE"
            : u < 0.8
            ? "STUDIO TELEMETRY"
            : "LAUNCH CONTROL ACTIVE"
        if (nextLabel !== lastStage) {
          lastStage = nextLabel
          setStageLabel(nextLabel)
        }

        const w = window.innerWidth
        const h = Math.max(1, window.innerHeight)
        const aspect = w / h

        // Minimum framing radius guarantees full unclipped silhouette on 360px-430px phones and 1440px+ desktops
        const fovRad = (camera.fov * Math.PI) / 180
        const tanHalfH = Math.tan(fovRad / 2) * aspect
        const fullFitRadius = Math.max(aspect < 1 ? 8.2 : 6.1, 2.32 / Math.max(0.14, tanHalfH * 0.84))

        // 3-Stage Choreographed Camera Sweep (0-2s hero front detail -> 2-4.8s 3/4 showroom orbit -> 4.8-6s squat + launch)
        let camAngle = 0.42
        let camDist = fullFitRadius
        let camY = aspect < 0.7 ? 1.45 : 1.15
        let lookX = 0
        let lookY = aspect < 0.7 ? 0.55 : 0.62
        let lookZ = 0

        if (u < 0.333) {
          // Stage 1 (0s - 2s): Low, crisp front hero glide past headlight, hood badge, & front rim/caliper
          const s1 = easeInOutCubic(u / 0.333)
          camAngle = 0.34 + s1 * 0.34
          camDist = fullFitRadius * (aspect < 0.7 ? 0.98 - s1 * 0.03 : 0.94 - s1 * 0.02)
          camY = (aspect < 0.7 ? 1.28 : 1.05) + s1 * 0.22
          lookX = aspect < 0.7 ? 0.06 : 0.1 * (1 - s1)
          lookY = aspect < 0.7 ? 0.52 : 0.54
          lookZ = -0.35 * (1 - s1)
        } else if (u < 0.8) {
          // Stage 2 (2s - 4.8s): Dramatic 3/4 showroom orbit showing sculpted body, lightbox streaks & charcoal interior
          const s2 = easeInOutCubic((u - 0.333) / 0.467)
          camAngle = 0.68 + s2 * 0.46
          camDist = fullFitRadius * ((aspect < 0.7 ? 0.95 : 0.92) + s2 * (aspect < 0.7 ? 0.08 : 0.14))
          camY = (aspect < 0.7 ? 1.53 : 1.27) + Math.sin(s2 * Math.PI) * 0.26
          lookY = aspect < 0.7 ? 0.52 : 0.58
        } else {
          // Stage 3 (4.8s - 6s): Launch-control squat + high-speed forward acceleration off-frame
          const s3 = (u - 0.8) / 0.2
          camAngle = 1.14 - s3 * 0.24
          camDist = fullFitRadius * 1.02
          camY = (aspect < 0.7 ? 1.56 : 1.24) - s3 * 0.14
        }

        // Launch control squat & full-throttle surge in final stage
        if (u >= 0.8 && u < 0.91) {
          // Pre-launch tension squat + idle rev vibration
          const buildT = (u - 0.8) / 0.11
          carRig.position.z = 0
          carRig.position.y = Math.sin(now * 0.085) * (0.003 + buildT * 0.004)
          carRig.rotation.x = buildT * 0.014
        } else if (u >= 0.91) {
          const launchT = (u - 0.91) / 0.09
          carRig.position.z = -Math.pow(launchT, 2.2) * 16
          carRig.rotation.x = 0.014 + launchT * 0.022
          headPoolPlane.material.opacity = 1 - launchT
          tailPoolPlane.material.opacity = 1 - launchT
          flareMat.opacity = 1 - launchT
        } else {
          carRig.position.z = 0
          carRig.position.y = Math.sin(now * 0.048) * 0.0022
          carRig.rotation.x = 0
        }

        // Spin all 4 real Ferrari wheels smoothly along X axis
        const wheelSpin = 0.06 + easeInOutCubic(u) * 0.62
        for (let i = 0; i < wheels.length; i++) {
          wheels[i].rotation.x -= wheelSpin
        }

        // Speed streaks rush backward (+Z)
        const streakVel = 0.1 + easeInOutCubic(u) * 0.9
        for (let i = 0; i < streaks.length; i++) {
          const st = streaks[i]
          st.mesh.position.z += st.speed * streakVel * 2.5
          if (st.mesh.position.z > st.span) st.mesh.position.z = -st.span
        }

        camera.position.set(
          Math.sin(camAngle) * camDist,
          camY,
          -Math.cos(camAngle) * camDist
        )
        camera.lookAt(lookX, lookY, lookZ + carRig.position.z * 0.35)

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
        floorAlphaTex.dispose()
        floorGeo.dispose()
        floorMat.dispose()
        streakGeo.dispose()
        streakMatAmber.dispose()
        streakMatCrimson.dispose()
        bodyPaintMat.dispose()
        tintedGlassMat.dispose()
        tireRubberMat.dispose()
        glossRimMat.dispose()
        brakeDiscMat.dispose()
        caliperMat.dispose()
        leatherInteriorMat.dispose()
        crimsonTrimMat.dispose()
        carbonMat.dispose()
        shieldBadgeMat.dispose()
        wheelCapMat.dispose()
        headlightLedMat.dispose()
        taillightLedMat.dispose()
        shieldTex.dispose()
        capTex.dispose()
        shadowTex.dispose()
        headPoolTex.dispose()
        tailPoolTex.dispose()
        flareTex.dispose()
        flareMat.dispose()
        studioRT.dispose()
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
          className="fixed inset-0 z-[10060] overflow-hidden bg-[#050508] text-[#F8F7F4] select-none"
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
                {stageLabel}
              </div>
              <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-75"
                  style={{
                    width: `${pct}%`,
                    background: "linear-gradient(90deg, #9A0915 0%, #C8102E 55%, #F59E0B 100%)",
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

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Driver } from '../../types/f1'

type AeroZone = 'front-wing' | 'floor' | 'power-unit' | 'rear-wing'

interface AeroCar3DCanvasProps {
  driver: Driver
  height?: number
}

const ZONE_META: Record<
  AeroZone,
  {
    title: string
    note: string
    camPos: [number, number, number]
  }
> = {
  'front-wing': {
    title: 'FRONT WING & ENDPLATES',
    note: 'Multi-element carbon cascade directs outwash around front tyres to seal the floor.',
    camPos: [4.6, 1.35, 3.1],
  },
  floor: {
    title: 'VENTURI FLOOR & DIFFUSER',
    note: 'Underfloor ground-effect tunnels generate peak downforce with minimal drag penalty.',
    camPos: [4.1, 2.05, 4.7],
  },
  'power-unit': {
    title: '1.6L V6 HYBRID + SIDEPODS',
    note: 'Undercut sidepod channels feed high-energy airflow to the beam wing & diffuser.',
    camPos: [2.7, 2.45, 4.3],
  },
  'rear-wing': {
    title: 'REAR WING & DRS ACTUATOR',
    note: 'Hydraulic DRS slot-gap reduces drag coefficient for +18 km/h straight-line gain.',
    camPos: [-3.9, 1.85, 3.9],
  },
}

export function AeroCar3DCanvas({ driver, height = 285 }: AeroCar3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [activeZone, setActiveZone] = useState<AeroZone>('floor')
  const [windSpeedKmh, setWindSpeedKmh] = useState<number>(285)
  const [drsOpen, setDrsOpen] = useState<boolean>(false)
  const [braking, setBraking] = useState<boolean>(false)

  const stateRef = useRef({ activeZone, windSpeedKmh, drsOpen, braking })
  useEffect(() => {
    stateRef.current = { activeZone, windSpeedKmh, drsOpen, braking }
  }, [activeZone, windSpeedKmh, drsOpen, braking])

  // Real-time aerodynamic telemetry derived from wind speed, DRS, braking & driver DNA
  const liveTelemetry = useMemo(() => {
    const v = windSpeedKmh / 3.6 // m/s
    const drsFactor = drsOpen ? 0.78 : 1.0
    const downforceKg = Math.round(0.245 * v * v * (0.94 + driver.dna.raceStint * 0.001) * (drsOpen ? 0.86 : 1))
    const dragN = Math.round(0.62 * v * v * drsFactor)
    const aeroEfficiency = (downforceKg * 9.81 / Math.max(1, dragN)).toFixed(2)
    const brakeTempC = braking ? 940 : Math.round(360 + windSpeedKmh * 0.85)
    return { downforceKg, dragN, aeroEfficiency, brakeTempC }
  }, [windSpeedKmh, drsOpen, braking, driver.dna.raceStint])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const width = container.clientWidth || 540
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100)
    camera.position.set(4.1, 2.05, 4.7)
    camera.lookAt(0, 0.12, 0)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      container.innerHTML = `<div style="height:${height}px;display:flex;align-items:center;justify-content:center;color:var(--text-secondary);font-family:var(--font-mono);font-size:11px;">3D Aero Wind Tunnel unavailable (WebGL disabled) · ${driver.code}</div>`
      return
    }
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    // Studio wind-tunnel lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.8))
    const key = new THREE.DirectionalLight(0xffffff, 1.8)
    key.position.set(5, 8, 5)
    scene.add(key)
    const rimCyan = new THREE.DirectionalLight(0x00e5ef, 1.35)
    rimCyan.position.set(-5, 3, -4)
    scene.add(rimCyan)
    const rimRed = new THREE.DirectionalLight(0xff1e1a, 0.85)
    rimRed.position.set(2, -1, -5)
    scene.add(rimRed)

    // Wind-tunnel floor grid
    const grid = new THREE.GridHelper(14, 24, 0x1e3a5f, 0x101829)
    grid.position.y = -0.38
    scene.add(grid)

    const carGroup = new THREE.Group()
    scene.add(carGroup)

    const accentHex = new THREE.Color(driver.color || '#FF1E1A')
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x182133,
      metalness: 0.7,
      roughness: 0.28,
    })
    const liveryMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      metalness: 0.55,
      roughness: 0.26,
    })
    const highlightMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ef,
      metalness: 0.5,
      roughness: 0.22,
      emissive: 0x00e5ef,
      emissiveIntensity: 0.45,
    })
    const tyreMat = new THREE.MeshStandardMaterial({
      color: 0x0b0f17,
      roughness: 0.78,
      metalness: 0.12,
    })

    // Sculpted Monocoque Tub + Tapered Nosecone
    const tub = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 0.52), carbonMat)
    tub.position.set(0.15, 0.08, 0)
    carGroup.add(tub)

    const noseGeo = new THREE.CylinderGeometry(0.08, 0.24, 1.55, 12)
    noseGeo.rotateZ(-Math.PI / 2)
    const nose = new THREE.Mesh(noseGeo, liveryMat)
    nose.scale.set(1, 0.6, 1.15)
    nose.position.set(2.05, 0.02, 0)
    carGroup.add(nose)

    // Engine Cover + Shark Fin
    const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.36, 0.04), liveryMat)
    sharkFin.position.set(-0.85, 0.36, 0)
    carGroup.add(sharkFin)

    // Front Wing Multi-Element + Endplates
    const fwMat = activeZone === 'front-wing' ? highlightMat : liveryMat
    const frontWingGroup = new THREE.Group()
    const fwMain = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 1.92), fwMat)
    fwMain.position.set(2.62, -0.15, 0)
    const fwFlap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 1.86), carbonMat)
    fwFlap.position.set(2.45, -0.09, 0)
    fwFlap.rotation.z = 0.22
    const fwEndL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.04), fwMat)
    fwEndL.position.set(2.58, -0.06, 0.95)
    const fwEndR = fwEndL.clone()
    fwEndR.position.z = -0.95
    frontWingGroup.add(fwMain, fwFlap, fwEndL, fwEndR)
    carGroup.add(frontWingGroup)

    // Venturi Floor & Diffuser Strakes
    const flMat = activeZone === 'floor' ? highlightMat : carbonMat
    const floor = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.05, 1.62), flMat)
    floor.position.set(-0.08, -0.15, 0)
    carGroup.add(floor)

    // Sculpted Sidepods (Left & Right)
    const puMat = activeZone === 'power-unit' ? highlightMat : liveryMat
    const sidepodGeo = new THREE.BoxGeometry(1.75, 0.3, 0.44)
    const spL = new THREE.Mesh(sidepodGeo, puMat)
    spL.position.set(-0.22, 0.06, 0.46)
    const spR = new THREE.Mesh(sidepodGeo, puMat)
    spR.position.set(-0.22, 0.06, -0.46)
    carGroup.add(spL, spR)

    // Cockpit Halo
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.032, 8, 22, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x00e5ef })
    )
    halo.position.set(0.65, 0.24, 0)
    halo.rotation.y = Math.PI / 2
    carGroup.add(halo)

    // Rear Wing + Animated DRS Flap
    const rwMat = activeZone === 'rear-wing' ? highlightMat : carbonMat
    const rwMain = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 1.16), rwMat)
    rwMain.position.set(-1.95, 0.48, 0)
    const rwEndL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.04), liveryMat)
    rwEndL.position.set(-1.95, 0.36, 0.58)
    const rwEndR = rwEndL.clone()
    rwEndR.position.z = -0.58
    const drsFlap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 1.12), highlightMat)
    drsFlap.position.set(-2.02, 0.62, 0)
    carGroup.add(rwMain, rwEndL, rwEndR, drsFlap)

    // 4 Spinning Wheels + Glowing Brake Rotors
    const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.32, 24)
    wheelGeo.rotateX(Math.PI / 2)
    const rimGeo = new THREE.TorusGeometry(0.21, 0.024, 8, 22)
    const rimMat = new THREE.MeshBasicMaterial({ color: accentHex })
    const rotorGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.06, 18)
    rotorGeo.rotateX(Math.PI / 2)
    const rotorMat = new THREE.MeshBasicMaterial({ color: 0xff3b00, transparent: true, opacity: 0.15 })

    const wheels: THREE.Group[] = []
    const wheelCoords: Array<[number, number, number]> = [
      [1.48, -0.04, 0.84],
      [1.48, -0.04, -0.84],
      [-1.44, -0.04, 0.88],
      [-1.44, -0.04, -0.88],
    ]
    wheelCoords.forEach(([x, y, z]) => {
      const wg = new THREE.Group()
      wg.position.set(x, y, z)
      wg.add(new THREE.Mesh(wheelGeo, tyreMat))
      const rim = new THREE.Mesh(rimGeo, rimMat)
      rim.position.z = z > 0 ? 0.165 : -0.165
      wg.add(rim)
      const rotor = new THREE.Mesh(rotorGeo, rotorMat)
      wg.add(rotor)
      carGroup.add(wg)
      wheels.push(wg)
    })

    // Streaming Wind-Tunnel Airflow Particles
    const particleCount = 110
    const pPositions = new Float32Array(particleCount * 3)
    const pBaseSpeed: number[] = []
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 9
      pPositions[i * 3 + 1] = -0.25 + Math.random() * 1.25
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 2.4
      pBaseSpeed.push(0.5 + Math.random() * 0.7)
    }
    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3))
    const pMat = new THREE.PointsMaterial({
      color: 0x00e5ef,
      size: 0.058,
      transparent: true,
      opacity: 0.78,
    })
    scene.add(new THREE.Points(pGeo, pMat))

    let targetRotY = -0.45
    let targetRotX = 0.05
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      targetRotY = -0.45 + nx * 0.55
      targetRotX = ny * 0.14
    }
    container.addEventListener('pointermove', onPointerMove)

    const onResize = () => {
      if (!container) return
      const w = container.clientWidth || 540
      camera.aspect = w / height
      camera.updateProjectionMatrix()
      renderer.setSize(w, height)
    }
    window.addEventListener('resize', onResize)

    let animId = 0
    const animate = () => {
      animId = requestAnimationFrame(animate)
      const { activeZone: z, windSpeedKmh: spd, drsOpen: drs, braking: brk } = stateRef.current

      const [cx, cy, cz] = ZONE_META[z].camPos
      camera.position.x += (cx - camera.position.x) * 0.055
      camera.position.y += (cy - camera.position.y) * 0.055
      camera.position.z += (cz - camera.position.z) * 0.055
      camera.lookAt(0, 0.12, 0)

      carGroup.rotation.y += (targetRotY - carGroup.rotation.y) * 0.07
      carGroup.rotation.x += (targetRotX - carGroup.rotation.x) * 0.07

      const speedFactor = spd / 280
      wheels.forEach((wg) => {
        wg.rotation.z -= 0.18 * speedFactor
      })

      // Glowing brake rotors when braking
      rotorMat.opacity += ((brk ? 0.92 : 0.14) - rotorMat.opacity) * 0.12

      // DRS flap opens on toggle or when Rear Wing zone inspected
      const openFlap = drs || z === 'rear-wing'
      const targetDrsRot = openFlap ? -0.62 : 0.05
      drsFlap.rotation.z += (targetDrsRot - drsFlap.rotation.z) * 0.1

      // Stream wind-tunnel particles proportional to windSpeedKmh
      const arr = pGeo.attributes.position.array as Float32Array
      for (let i = 0; i < particleCount; i++) {
        arr[i * 3] -= pBaseSpeed[i] * 0.11 * speedFactor
        if (arr[i * 3] < -4.5) {
          arr[i * 3] = 4.5
        }
      }
      pGeo.attributes.position.needsUpdate = true

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      container.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      noseGeo.dispose()
      sidepodGeo.dispose()
      wheelGeo.dispose()
      rimGeo.dispose()
      rimMat.dispose()
      rotorGeo.dispose()
      rotorMat.dispose()
      pGeo.dispose()
      pMat.dispose()
      carbonMat.dispose()
      liveryMat.dispose()
      highlightMat.dispose()
      tyreMat.dispose()
      renderer.dispose()
    }
  }, [driver, activeZone, height])

  const meta = ZONE_META[activeZone]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ position: 'relative', height }}>
        <div ref={mountRef} style={{ width: '100%', height: '100%', cursor: 'crosshair' }} />

        {/* Aero Zone Buttons */}
        <div style={{ position: 'absolute', top: 8, left: 8, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {(
            [
              ['front-wing', 'FRONT WING'],
              ['floor', 'FLOOR / DIFFUSER'],
              ['power-unit', 'POWER UNIT'],
              ['rear-wing', 'REAR WING / DRS'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveZone(id)}
              className="pill-badge"
              style={{
                cursor: 'pointer',
                background: activeZone === id ? 'var(--telemetry-cyan)' : 'var(--surface-card)',
                borderColor: activeZone === id ? 'var(--telemetry-cyan)' : 'var(--border-machined)',
                color: activeZone === id ? '#fff' : 'var(--text-primary)',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Interactive DRS & Brake Test Toggles */}
        <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 6 }}>
          <button
            onClick={() => setDrsOpen((v) => !v)}
            className="pill-badge"
            style={{
              cursor: 'pointer',
              background: drsOpen ? 'var(--delta-green)' : 'var(--surface-card)',
              borderColor: drsOpen ? 'var(--delta-green)' : 'var(--border-machined)',
              color: drsOpen ? '#fff' : 'var(--text-primary)',
            }}
          >
            DRS {drsOpen ? 'OPEN' : 'CLOSED'}
          </button>
          <button
            onClick={() => setBraking((v) => !v)}
            className="pill-badge"
            style={{
              cursor: 'pointer',
              background: braking ? 'var(--f1-red)' : 'var(--surface-card)',
              borderColor: braking ? 'var(--f1-red)' : 'var(--border-machined)',
              color: braking ? '#fff' : 'var(--text-primary)',
            }}
          >
            {braking ? 'BRAKING 100%' : 'BRAKE TEST'}
          </button>
        </div>
      </div>

      {/* Live Wind-Tunnel Speed Control */}
      <div
        className="surface-pitwall"
        style={{
          padding: '8px 14px',
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <span className="brand-sub" style={{ whiteSpace: 'nowrap' }}>
          WIND TUNNEL SPEED
        </span>
        <input
          type="range"
          min={80}
          max={345}
          value={windSpeedKmh}
          onChange={(e) => setWindSpeedKmh(Number(e.target.value))}
          style={{ flex: 1, accentColor: 'var(--telemetry-cyan)' }}
        />
        <span className="font-mono-data" style={{ fontSize: 12, fontWeight: 700, color: 'var(--telemetry-cyan)' }}>
          {windSpeedKmh} KM/H
        </span>
      </div>

      {/* Live Computed Aero Telemetry Strip */}
      <div
        className="surface-pitwall aero-readout-grid"
        style={{
          padding: '10px 14px',
          borderRadius: 4,
        }}
      >
        <div>
          <div className="brand-sub" style={{ color: 'var(--telemetry-cyan)' }}>
            {meta.title}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{meta.note}</div>
        </div>
        <div>
          <div className="brand-sub">DOWNFORCE</div>
          <div className="font-mono-data" style={{ fontSize: 15, fontWeight: 700 }}>
            {liveTelemetry.downforceKg.toLocaleString()} KG
          </div>
        </div>
        <div>
          <div className="brand-sub">L/D RATIO</div>
          <div className="font-mono-data" style={{ fontSize: 15, fontWeight: 700, color: 'var(--sector-amber)' }}>
            {liveTelemetry.aeroEfficiency}
          </div>
        </div>
        <div>
          <div className="brand-sub">BRAKE DISC</div>
          <div
            className="font-mono-data"
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: braking ? 'var(--f1-red)' : 'var(--delta-green)',
            }}
          >
            {liveTelemetry.brakeTempC}°C
          </div>
        </div>
      </div>
    </div>
  )
}

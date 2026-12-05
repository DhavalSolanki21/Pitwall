import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { GrandPrix } from '../../types/f1'

interface Circuit3DCanvasProps {
  gp: GrandPrix
  height?: number
}

export function Circuit3DCanvas({ gp, height = 310 }: Circuit3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [hoveredSector, setHoveredSector] = useState<'ALL' | 1 | 2 | 3>('ALL')

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const width = container.clientWidth || 640
    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    camera.position.set(0, 6.2, 8.8)
    camera.lookAt(0, 0, 0)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      container.innerHTML = `<div style="height:${height}px;display:flex;align-items:center;justify-content:center;color:var(--text-secondary);font-family:var(--font-mono);font-size:11px;">3D Circuit preview unavailable (WebGL disabled) · ${gp.circuit}</div>`
      return
    }
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    // Luminous engineering grid floor
    const grid = new THREE.GridHelper(16, 24, 0x1e3a5f, 0x111a2e)
    grid.position.y = -0.85
    scene.add(grid)

    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    const pts = gp.trackPoints.map((p) => new THREE.Vector3(p.x, p.y, p.z))
    const curve = new THREE.CatmullRomCurve3(pts, true)
    const segments = 240
    const tubeGeo = new THREE.TubeGeometry(curve, segments, 0.11, 12, true)

    // Speed-heatmap vertex colors
    const posAttr = tubeGeo.attributes.position
    const colors = new Float32Array(posAttr.count * 3)
    const colorA = new THREE.Color('#00E5EF')
    const colorB = new THREE.Color('#FBBF24')
    const colorC = new THREE.Color('#FF1E1A')
    const dimColor = new THREE.Color('#1e293b')

    const vertsPerRing = 13
    for (let i = 0; i < posAttr.count; i++) {
      const segIdx = Math.floor(i / vertsPerRing)
      const ptIdx = Math.min(
        gp.trackPoints.length - 1,
        Math.floor((segIdx / segments) * gp.trackPoints.length)
      )
      const tp = gp.trackPoints[ptIdx]
      const c = new THREE.Color()
      if (hoveredSector !== 'ALL' && tp.sector !== hoveredSector) {
        c.copy(dimColor)
      } else if (tp.speedNorm < 0.5) {
        c.lerpColors(colorA, colorB, tp.speedNorm * 2)
      } else {
        c.lerpColors(colorB, colorC, (tp.speedNorm - 0.5) * 2)
      }
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    tubeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const tubeMat = new THREE.MeshBasicMaterial({ vertexColors: true })
    rootGroup.add(new THREE.Mesh(tubeGeo, tubeMat))

    // Glowing floor projection shadow ribbon
    const shadowPts = gp.trackPoints.map((p) => new THREE.Vector3(p.x, -0.82, p.z))
    const shadowCurve = new THREE.CatmullRomCurve3(shadowPts, true)
    const shadowGeo = new THREE.TubeGeometry(shadowCurve, 180, 0.05, 6, true)
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ef,
      transparent: true,
      opacity: 0.22,
    })
    rootGroup.add(new THREE.Mesh(shadowGeo, shadowMat))

    // Elevation drop-lines
    const dropPositions: number[] = []
    gp.trackPoints.forEach((p, idx) => {
      if (idx % 4 === 0) {
        dropPositions.push(p.x, p.y, p.z, p.x, -0.85, p.z)
      }
    })
    const dropGeo = new THREE.BufferGeometry()
    dropGeo.setAttribute('position', new THREE.Float32BufferAttribute(dropPositions, 3))
    const dropMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 })
    rootGroup.add(new THREE.LineSegments(dropGeo, dropMat))

    // Pulsing Sector Beacons (S1, S2, S3)
    const beaconGeo = new THREE.OctahedronGeometry(0.16, 0)
    const beaconColors = [0xff1e1a, 0x00e5ef, 0xfbbf24]
    const beacons: THREE.Mesh[] = []
    ;[0, 0.33, 0.67].forEach((frac, idx) => {
      const p = curve.getPointAt(frac)
      const bMat = new THREE.MeshBasicMaterial({ color: beaconColors[idx] })
      const b = new THREE.Mesh(beaconGeo, bMat)
      b.position.set(p.x, p.y + 0.45, p.z)
      rootGroup.add(b)
      beacons.push(b)
    })

    // 3 Animated Racing Car Light-Trails
    const carConfigs = [
      { offset: 0.0, speed: 0.0028, color: 0xffffff },
      { offset: 0.34, speed: 0.00265, color: 0x00e5ef },
      { offset: 0.68, speed: 0.00255, color: 0xfbbf24 },
    ]
    const carMeshes: Array<{ head: THREE.Mesh; trail: THREE.Mesh[]; offset: number; speed: number }> = []
    const headGeo = new THREE.SphereGeometry(0.17, 16, 16)
    const trailGeo = new THREE.SphereGeometry(0.09, 10, 10)

    carConfigs.forEach((cfg) => {
      const head = new THREE.Mesh(headGeo, new THREE.MeshBasicMaterial({ color: cfg.color }))
      rootGroup.add(head)
      const trail: THREE.Mesh[] = []
      for (let k = 1; k <= 4; k++) {
        const tm = new THREE.Mesh(
          trailGeo,
          new THREE.MeshBasicMaterial({
            color: cfg.color,
            transparent: true,
            opacity: 0.55 - k * 0.11,
          })
        )
        rootGroup.add(tm)
        trail.push(tm)
      }
      carMeshes.push({ head, trail, offset: cfg.offset, speed: cfg.speed })
    })

    let targetRotY = 0.25
    let targetRotX = 0.08
    let isDragging = false
    let prevX = 0

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true
      prevX = e.clientX
    }
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      if (isDragging) {
        targetRotY += (e.clientX - prevX) * 0.012
        prevX = e.clientX
      } else {
        targetRotX = ny * 0.14
        targetRotY += nx * 0.002
      }
    }
    const onPointerUp = () => {
      isDragging = false
    }

    container.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    const onResize = () => {
      if (!container) return
      const w = container.clientWidth || 640
      camera.aspect = w / height
      camera.updateProjectionMatrix()
      renderer.setSize(w, height)
    }
    window.addEventListener('resize', onResize)

    let animId = 0
    let frame = 0
    const animate = () => {
      animId = requestAnimationFrame(animate)
      frame += 1
      if (!isDragging) {
        targetRotY += 0.0024
      }
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.06
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.06

      // Animate 3 racing cars + trails
      carMeshes.forEach((car) => {
        const u = (car.offset + frame * car.speed) % 1
        car.head.position.copy(curve.getPointAt(u))
        car.trail.forEach((tMesh, idx) => {
          const tu = (u - (idx + 1) * 0.014 + 1) % 1
          tMesh.position.copy(curve.getPointAt(tu))
        })
      })

      // Pulse sector beacons
      beacons.forEach((b, idx) => {
        b.rotation.y += 0.03
        const s = 1 + Math.sin(frame * 0.06 + idx * 1.4) * 0.18
        b.scale.set(s, s, s)
      })

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      container.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('resize', onResize)
      tubeGeo.dispose()
      tubeMat.dispose()
      shadowGeo.dispose()
      shadowMat.dispose()
      dropGeo.dispose()
      dropMat.dispose()
      beaconGeo.dispose()
      headGeo.dispose()
      trailGeo.dispose()
      renderer.dispose()
    }
  }, [gp, height, hoveredSector])

  return (
    <div style={{ position: 'relative', width: '100%', height }}>
      <div
        ref={mountRef}
        style={{ width: '100%', height: '100%', cursor: 'grab' }}
        title="Drag to orbit 3D circuit elevation"
      />
      <div style={{ position: 'absolute', top: 10, left: 12, display: 'flex', gap: 6, zIndex: 4 }}>
        {(['ALL', 1, 2, 3] as const).map((sec) => (
          <button
            key={String(sec)}
            onClick={() => setHoveredSector(sec)}
            className="pill-badge"
            style={{
              cursor: 'pointer',
              background: hoveredSector === sec ? 'var(--f1-red)' : 'var(--surface-card)',
              borderColor: hoveredSector === sec ? 'var(--f1-red)' : 'var(--border-machined)',
              color: hoveredSector === sec ? '#fff' : 'var(--text-primary)',
            }}
          >
            {sec === 'ALL' ? 'FULL LAP' : `S${sec}`}
          </button>
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 10,
          right: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'var(--surface-card)',
          padding: '4px 10px',
          borderRadius: 999,
          border: '1px solid var(--border-machined)',
          fontFamily: 'var(--font-mono)',
          fontSize: 9,
          color: 'var(--text-secondary)',
        }}
      >
        <span>APEX</span>
        <span
          style={{
            width: 64,
            height: 5,
            borderRadius: 2,
            background: 'linear-gradient(90deg, #00E5EF, #FBBF24, #FF1E1A)',
          }}
        />
        <span>VMAX</span>
      </div>
    </div>
  )
}

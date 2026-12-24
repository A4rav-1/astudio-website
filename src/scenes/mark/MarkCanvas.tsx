import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CapsuleGeometry, NeutralToneMapping, type Group } from 'three'
import { BRAND_MARK_BARS, BRAND_MARK_STROKE_WIDTH, BRAND_MARK_VIEWBOX, type BarGeometry } from '../../lib/brandMarkGeometry'
import { damp } from '../../lib/math'
import type { RenderQuality } from '../../lib/renderQuality'
import { SceneEnvironment } from '../SceneEnvironment'

const ARTBOARD_PX_PER_UNIT = 250
const CENTER_X = BRAND_MARK_VIEWBOX.x + BRAND_MARK_VIEWBOX.width / 2
const CENTER_Y = BRAND_MARK_VIEWBOX.y + BRAND_MARK_VIEWBOX.height / 2

/** The pose the still picture (public/marks/studio.webp) was taken in. The live logo starts here so the swap can't be seen. */
const REST = { x: 0.1, y: -0.42 }
const SWAY = { x: 0.07, y: 0.24 }
const POINTER_TURN = { x: 0.16, y: 0.3 }
/** Holds still while it fades in over the picture. */
const HOLD_SECONDS = 1

function Bar({ bar, segments }: { bar: BarGeometry; segments: number }) {
  const { position, angle, geometry } = useMemo(() => {
    const dx = (bar.to[0] - bar.from[0]) / ARTBOARD_PX_PER_UNIT
    const dy = (bar.from[1] - bar.to[1]) / ARTBOARD_PX_PER_UNIT
    return {
      position: [
        ((bar.from[0] + bar.to[0]) / 2 - CENTER_X) / ARTBOARD_PX_PER_UNIT,
        (CENTER_Y - (bar.from[1] + bar.to[1]) / 2) / ARTBOARD_PX_PER_UNIT,
        0,
      ] as const,
      angle: Math.atan2(dy, dx) - Math.PI / 2,
      geometry: new CapsuleGeometry(BRAND_MARK_STROKE_WIDTH / 2 / ARTBOARD_PX_PER_UNIT, Math.hypot(dx, dy), Math.round(segments / 2), segments),
    }
  }, [bar, segments])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} position={position} rotation-z={angle}>
      <meshPhysicalMaterial color={bar.color} roughness={0.38} clearcoat={0.9} clearcoatRoughness={0.16} />
    </mesh>
  )
}

function Mark({ segments, onFirstFrame }: { segments: number; onFirstFrame: () => void }) {
  const groupRef = useRef<Group>(null)
  const seconds = useRef(0)
  const drawn = useRef(false)
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: (event.clientY / window.innerHeight) * 2 - 1 }
    }
    window.addEventListener('pointermove', follow, { passive: true })
    return () => window.removeEventListener('pointermove', follow)
  }, [])

  useFrame(({ gl }, delta) => {
    // Runs before each draw, so a triangle count means the logo is really on screen.
    if (!drawn.current && gl.info.render.triangles > 0) {
      drawn.current = true
      onFirstFrame()
    }
    const group = groupRef.current
    if (!drawn.current || !group) return
    const step = Math.min(delta, 0.05)
    seconds.current += step
    const time = seconds.current - HOLD_SECONDS
    if (time <= 0) return
    group.rotation.y = damp(group.rotation.y, REST.y + Math.sin(time * 0.6) * SWAY.y + pointer.current.x * POINTER_TURN.y, 3, step)
    group.rotation.x = damp(group.rotation.x, REST.x + Math.sin(time * 0.45) * SWAY.x + pointer.current.y * POINTER_TURN.x, 3, step)
  })

  return (
    <group ref={groupRef} rotation={[REST.x, REST.y, 0]}>
      {BRAND_MARK_BARS.map((bar) => (
        <Bar key={bar.id} bar={bar} segments={segments} />
      ))}
    </group>
  )
}

interface MarkCanvasProps {
  quality: RenderQuality
  paused: boolean
  onFirstFrame: () => void
}

/** The A Studios logo as three glossy bars that sway slowly and turn towards the mouse. */
export function MarkCanvas({ quality, paused, onFirstFrame }: MarkCanvasProps) {
  return (
    <Canvas
      dpr={[1, quality.maxDpr]}
      frameloop={paused ? 'never' : 'always'}
      camera={{ fov: 24, near: 1, far: 40, position: [0, 0, 15.4] }}
      scene={{ environmentIntensity: 0.42 }}
      gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <SceneEnvironment />
      <ambientLight intensity={0.12} />
      <directionalLight position={[-5, 6, 6]} intensity={2.3} />
      <directionalLight position={[6, 1, -3]} intensity={7} color="#a9d0ff" />
      <Mark segments={quality.sphereSegments} onFirstFrame={onFirstFrame} />
    </Canvas>
  )
}

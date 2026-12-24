import { useFrame, useThree } from '@react-three/fiber'
import { ShaderGradient, ShaderGradientCanvas } from '@shadergradient/react'
import { useEffect, useState } from 'react'

import type { GradientColors } from '../content'

interface GradientBackgroundProps {
  pixelDensity: number
  colors: GradientColors
  /** Stops drawing once the first frame is up, so an off-screen or paused gradient costs nothing. */
  paused: boolean
  onFirstFrame: () => void
}

function RenderGate({ paused, onFirstFrame }: Pick<GradientBackgroundProps, 'paused' | 'onFirstFrame'>) {
  const setFrameloop = useThree((state) => state.setFrameloop)
  const [drawn, setDrawn] = useState(false)

  useFrame(({ gl }) => {
    // Runs before each draw, so a triangle count means the previous frame really rendered the mesh.
    if (drawn || gl.info.render.triangles === 0) return
    setDrawn(true)
    onFirstFrame()
  })

  useEffect(() => {
    setFrameloop(paused && drawn ? 'never' : 'always')
  }, [paused, drawn, setFrameloop])

  return null
}

export function GradientBackground({ pixelDensity, colors, paused, onFirstFrame }: GradientBackgroundProps) {
  return (
    <ShaderGradientCanvas
      pixelDensity={pixelDensity}
      fov={45}
      pointerEvents="none"
      style={{ position: 'absolute', inset: 0 }}
    >
      <ShaderGradient
        control="props"
        type="waterPlane"
        animate="on"
        uTime={0}
        uSpeed={0.12}
        uStrength={2.6}
        uDensity={1.2}
        uFrequency={5.5}
        uAmplitude={0}
        color1={colors.color1}
        color2={colors.color2}
        color3={colors.color3}
        reflection={0.12}
        lightType="3d"
        brightness={1.15}
        grain="off"
        cAzimuthAngle={180}
        cPolarAngle={115}
        cDistance={3.9}
        cameraZoom={1}
        positionX={-0.5}
        positionY={0.1}
        positionZ={0}
        rotationX={0}
        rotationY={0}
        rotationZ={235}
        enableTransition={false}
      />
      <RenderGate paused={paused} onFirstFrame={onFirstFrame} />
    </ShaderGradientCanvas>
  )
}

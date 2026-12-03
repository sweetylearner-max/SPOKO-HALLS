import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ARTWORKS, type Artwork } from '../data/artworks'
import { artDataUrl } from '../lib/art'

const R = 10 // wall radius
const ARC = (80 * Math.PI) / 180 // half-angle of the curved wall
import { MAX_ANGLE } from '../lib/constants'
const angleFor = (i: number) => -MAX_ANGLE + (i / (ARTWORKS.length - 1)) * MAX_ANGLE * 2
export const nearestIndex = (phi: number) =>
  Math.max(0, Math.min(ARTWORKS.length - 1, Math.round(((phi + MAX_ANGLE) / (MAX_ANGLE * 2)) * (ARTWORKS.length - 1))))

function Rig({ target, onNear }: { target: MutableRefObject<number>; onNear: (i: number) => void }) {
  const cur = useRef(0)
  const last = useRef(-1)
  const { camera } = useThree()
  useFrame((s, dt) => {
    cur.current += (target.current - cur.current) * Math.min(1, dt * 3)
    const p = cur.current
    const bob = Math.sin(s.clock.elapsedTime * 1.4) * 0.025
    camera.position.set(Math.sin(p) * 3, 1.7 + bob, -Math.cos(p) * 3)
    camera.lookAt(Math.sin(p) * (R - 1), 2.1, -Math.cos(p) * (R - 1))
    const n = nearestIndex(p)
    if (n !== last.current) { last.current = n; onNear(n) }
  })
  return null
}

function Frame({ art, index, lit, onOpen }: { art: Artwork; index: number; lit: boolean; onOpen: (id: string) => void }) {
  const phi = angleFor(index)
  const tex = useMemo(() => {
    const t = new THREE.TextureLoader().load(artDataUrl(art))
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [art])
  const light = useRef<THREE.PointLight>(null)
  const flame = useRef<THREE.PointLight>(null)
  useFrame((s) => {
    if (flame.current) flame.current.intensity = 2.2 + Math.sin(s.clock.elapsedTime * 11 + index) * 0.5 + Math.random() * 0.3
    if (light.current) light.current.intensity = 14 + Math.sin(s.clock.elapsedTime * 0.7 + index * 2) * 2
  })
  const wallR = R - 0.08
  const px = Math.sin(phi), pz = -Math.cos(phi)
  return (
    <group>
      <group position={[px * wallR, 2.5, pz * wallR]} rotation={[0, -phi, 0]}>
        <mesh position={[0, 0, -0.04]}>
          <boxGeometry args={[2.5, 3.1, 0.12]} />
          <meshStandardMaterial color="#1b1308" roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh
          onClick={(e) => { if (e.delta > 6) return; e.stopPropagation(); onOpen(art.id) }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = 'auto')}
        >
          <planeGeometry args={[2.1, 2.62]} />
          <meshStandardMaterial map={tex} roughness={0.9} />
        </mesh>
      </group>
      <pointLight ref={light} color="#f5e3b8" distance={9} decay={2} position={[Math.sin(phi) * (R - 2.2), 4.4, -Math.cos(phi) * (R - 2.2)]} />
      {/* candle on the floor, lit when visitors light one */}
      <group position={[px * (R - 1.1), 0, pz * (R - 1.1)]}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.36, 12]} />
          <meshStandardMaterial color="#d8cdb0" roughness={0.8} />
        </mesh>
        {lit && (
          <>
            <mesh position={[0, 0.42, 0]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshBasicMaterial color="#ffb347" />
            </mesh>
            <pointLight ref={flame} color="#ff9a3c" distance={5} decay={2} position={[0, 0.6, 0]} />
          </>
        )}
      </group>
    </group>
  )
}

function Dust() {
  const ref = useRef<THREE.Points>(null)
  const pos = useMemo(() => {
    const a = new Float32Array(400 * 3)
    for (let i = 0; i < 400; i++) {
      const ang = Math.random() * Math.PI * 2, rad = Math.random() * (R - 1)
      a.set([Math.cos(ang) * rad, Math.random() * 5, Math.sin(ang) * rad], i * 3)
    }
    return a
  }, [])
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.02 })
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" count={400} array={pos} itemSize={3} /></bufferGeometry>
      <pointsMaterial size={0.035} color="#c9bfa5" transparent opacity={0.5} />
    </points>
  )
}

function Hall() {
  return (
    <group>
      {/* curved wall */}
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[R, R, 6, 96, 1, true, Math.PI - ARC, ARC * 2]} />
        <meshStandardMaterial color="#201d24" side={THREE.BackSide} roughness={1} />
      </mesh>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[R + 2, 96]} />
        <meshStandardMaterial color="#0c0b0e" roughness={0.35} metalness={0.3} />
      </mesh>
      {/* ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6, 0]}>
        <circleGeometry args={[R + 2, 96]} />
        <meshStandardMaterial color="#09090c" />
      </mesh>
      {/* gothic pillars between the artworks */}
      {ARTWORKS.slice(0, -1).map((_, i) => {
        const p = (angleFor(i) + angleFor(i + 1)) / 2
        return (
          <mesh key={i} position={[Math.sin(p) * (R - 0.25), 3, -Math.cos(p) * (R - 0.25)]} rotation={[0, -p, 0]}>
            <boxGeometry args={[0.35, 6, 0.4]} />
            <meshStandardMaterial color="#15131a" roughness={0.9} />
          </mesh>
        )
      })}
    </group>
  )
}

export interface Gallery3DProps {
  target: MutableRefObject<number>
  lit: string[]
  onNear: (i: number) => void
  onOpen: (id: string) => void
}

export default function Gallery3D({ target, lit, onNear, onOpen }: Gallery3DProps) {
  const lantern = useRef<THREE.PointLight>(null)
  useEffect(() => () => { document.body.style.cursor = 'auto' }, [])
  return (
    <Canvas dpr={[1, 1.75]} camera={{ fov: 62, near: 0.1, far: 60, position: [0, 1.7, -3] }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
      <color attach="background" args={['#050507']} />
      <fog attach="fog" args={['#07070a', 4, 19]} />
      <ambientLight intensity={0.35} color="#4a5070" />
      <pointLight ref={lantern} position={[0, 2.4, 0]} intensity={4} distance={9} color="#ffd9a0" />
      <Hall />
      <Dust />
      {ARTWORKS.map((a, i) => <Frame key={a.id} art={a} index={i} lit={lit.includes(a.id)} onOpen={onOpen} />)}
      <Rig target={target} onNear={onNear} />
    </Canvas>
  )
}

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

const ACID = '#f0eee7'
const CYAN = '#a8a8a8'

function Glow({ color = ACID, size = 0.085, intensity = 2.6, ...props }) {
  return (
    <mesh {...props}>
      <sphereGeometry args={[size, 20, 20]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={intensity}
        toneMapped={false}
      />
    </mesh>
  )
}

function CameraRig() {
  const { camera, size } = useThree()
  useEffect(() => {
    const aspect = Math.max(size.width / size.height, 0.35)
    const fov = (camera.fov * Math.PI) / 180
    const radius = 2.35
    const hFov = 2 * Math.atan(Math.tan(fov / 2) * aspect)
    const dist = Math.max(radius / Math.sin(fov / 2), radius / Math.sin(hFov / 2))
    const dir = new THREE.Vector3(0.5, 0.34, 0.66).normalize().multiplyScalar(dist)
    camera.position.set(dir.x, dir.y + 1.62, dir.z)
    camera.lookAt(0, 1.72, 0)
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])
  return null
}

function Arm() {
  const rig = useRef()
  const turret = useRef()
  const shoulder = useRef()
  const elbow = useRef()
  const wrist = useRef()
  const fingerA = useRef()
  const fingerB = useRef()
  const ring = useRef()
  const puck = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const px = state.pointer.x
    const py = state.pointer.y

    if (rig.current) {
      rig.current.rotation.y = THREE.MathUtils.lerp(rig.current.rotation.y, px * 0.5, 0.045)
      rig.current.rotation.x = THREE.MathUtils.lerp(rig.current.rotation.x, -py * 0.1, 0.045)
    }
    if (turret.current) turret.current.rotation.y = Math.sin(t * 0.42) * 0.5 + px * 0.25
    if (shoulder.current) shoulder.current.rotation.z = -0.6 + Math.sin(t * 0.55) * 0.24
    if (elbow.current) elbow.current.rotation.z = 1.28 + Math.sin(t * 0.55 + 1.1) * 0.32
    if (wrist.current) wrist.current.rotation.z = -0.78 + Math.sin(t * 0.9 + 0.4) * 0.2

    const open = 0.05 + Math.abs(Math.sin(t * 0.7)) * 0.08
    if (fingerA.current) fingerA.current.position.x = open
    if (fingerB.current) fingerB.current.position.x = -open

    if (ring.current) ring.current.rotation.y = t * 0.3
    if (puck.current) {
      puck.current.position.y = 0.03 + Math.sin(t * 1.4) * 0.015
      puck.current.rotation.y = t * 0.6
    }
  })

  return (
    <group ref={rig}>
      {/* base plate */}
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.62, 0.74, 0.18, 56]} />
        <meshStandardMaterial color="#2b2b2b" metalness={0.62} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.5, 0.56, 0.05, 56]} />
        <meshStandardMaterial color={ACID} emissive={ACID} emissiveIntensity={1.5} toneMapped={false} />
      </mesh>

      {/* rotating tick ring */}
      <group ref={ring} position={[0, 0.02, 0]}>
        {Array.from({ length: 48 }).map((_, i) => {
          const a = (i / 48) * Math.PI * 2
          const lit = i % 4 === 0
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 1.18, 0, Math.sin(a) * 1.18]}
              rotation={[0, -a, 0]}
            >
              <boxGeometry args={[0.018, 0.018, lit ? 0.11 : 0.06]} />
              <meshStandardMaterial
                color={lit ? ACID : '#2d2d2d'}
                emissive={lit ? ACID : '#000000'}
                emissiveIntensity={lit ? 1.3 : 0}
                toneMapped={false}
              />
            </mesh>
          )
        })}
      </group>

      {/* turret */}
      <group ref={turret} position={[0, 0.23, 0]}>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.4, 0.47, 0.32, 44]} />
          <meshStandardMaterial color="#383838" metalness={0.66} roughness={0.36} />
        </mesh>
        <mesh position={[0, 0.16, 0.44]}>
          <boxGeometry args={[0.16, 0.1, 0.06]} />
          <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={1.8} toneMapped={false} />
        </mesh>

        <group ref={shoulder} position={[0, 0.34, 0]}>
          <Glow color={ACID} position={[0, 0, 0]} size={0.1} />

          {/* upper arm */}
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[0.36, 1.44, 0.46]} />
            <meshStandardMaterial color="#404040" metalness={0.62} roughness={0.34} />
          </mesh>
          <mesh position={[0, 0.72, 0.235]}>
            <boxGeometry args={[0.07, 1.16, 0.02]} />
            <meshStandardMaterial color={ACID} emissive={ACID} emissiveIntensity={1.7} toneMapped={false} />
          </mesh>
          <mesh position={[0.19, 0.72, 0]}>
            <boxGeometry args={[0.02, 1.1, 0.18]} />
            <meshStandardMaterial color="#303030" metalness={0.9} roughness={0.4} />
          </mesh>
          <mesh position={[-0.19, 0.72, 0]}>
            <boxGeometry args={[0.02, 1.1, 0.18]} />
            <meshStandardMaterial color="#303030" metalness={0.9} roughness={0.4} />
          </mesh>

          <group ref={elbow} position={[0, 1.44, 0]}>
            <Glow color={CYAN} size={0.095} />

            {/* forearm */}
            <mesh position={[0, 0.6, 0]}>
              <boxGeometry args={[0.3, 1.2, 0.36]} />
              <meshStandardMaterial color="#464646" metalness={0.62} roughness={0.34} />
            </mesh>
            <mesh position={[0, 0.6, 0.185]}>
              <boxGeometry args={[0.06, 0.92, 0.02]} />
              <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={1.5} toneMapped={false} />
            </mesh>

            <group ref={wrist} position={[0, 1.2, 0]}>
              <Glow color={ACID} size={0.08} />
              <mesh position={[0, 0.1, 0]}>
                <cylinderGeometry args={[0.13, 0.13, 0.2, 24]} />
                <meshStandardMaterial color="#292929" metalness={0.95} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.24, 0]}>
                <boxGeometry args={[0.34, 0.1, 0.26]} />
                <meshStandardMaterial color="#1c1c1c" metalness={0.9} roughness={0.35} />
              </mesh>

              <mesh ref={fingerA} position={[0.05, 0.42, 0]}>
                <boxGeometry args={[0.06, 0.3, 0.1]} />
                <meshStandardMaterial color="#d6d3ca" metalness={0.85} roughness={0.25} />
              </mesh>
              <mesh ref={fingerB} position={[-0.05, 0.42, 0]}>
                <boxGeometry args={[0.06, 0.3, 0.1]} />
                <meshStandardMaterial color="#d6d3ca" metalness={0.85} roughness={0.25} />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      {/* target puck on the floor */}
      <group ref={puck} position={[1.05, 0.03, 0.55]}>
        <mesh>
          <cylinderGeometry args={[0.16, 0.16, 0.05, 32]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <torusGeometry args={[0.16, 0.012, 8, 40]} />
          <meshStandardMaterial color={ACID} emissive={ACID} emissiveIntensity={2} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function Dust() {
  const ref = useRef()
  const positions = useMemo(() => {
    const arr = new Float32Array(220 * 3)
    for (let i = 0; i < 220; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 9
      arr[i * 3 + 1] = Math.random() * 4.2
      arr[i * 3 + 2] = (Math.random() - 0.5) * 9
    }
    return arr
  }, [])

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.035
      ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.12
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#cfd8dd" size={0.02} transparent opacity={0.4} sizeAttenuation />
    </points>
  )
}

export default function RobotArm() {
  return (
    <Canvas
      dpr={[1, 1.8]}
      camera={{ position: [4.25, 2.95, 5.35], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
    >
      <CameraRig />
      <fog attach="fog" args={['#111111', 9, 19]} />
      <ambientLight intensity={0.9} />
      <hemisphereLight args={['#ffffff', '#333333', 0.6]} />
      <directionalLight position={[5, 7, 4]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[-5, 3, -4]} intensity={0.9} color="#a8a8a8" />
      <directionalLight position={[-2, 4, -6]} intensity={0.8} color="#ffffff" />
      <pointLight position={[-2.4, 1.6, 2.6]} intensity={8} distance={9} color="#ffffff" />
      <pointLight position={[2.6, 2.2, -2.2]} intensity={9} distance={9} color="#a8a8a8" />

      <Arm />
      <Dust />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
        <circleGeometry args={[7, 64]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.4} roughness={0.72} />
      </mesh>
      <gridHelper args={[14, 28, '#666666', '#2a2a2a']} position={[0, 0.001, 0]} />
    </Canvas>
  )
}

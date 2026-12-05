import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { store, COLORS as C } from './store.js'

const GAP = 16
const N = 6
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * (3 - 2 * t)
const time = (clock) => (store.reduced ? 0 : clock.elapsedTime)
const MULTI = [C.blue, C.violet, C.teal, C.orange, C.pink, C.amber]

/* ---------- Camera ---------- */
function Rig() {
  const { camera, scene, size } = useThree()
  const cur = useRef(0)
  const look = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => { scene.fog = new THREE.Fog(C.bg, 10, 46) }, [scene])

  useFrame((state, dt) => {
    cur.current += (store.progress - cur.current) * (1 - Math.exp(-dt * 4))
    const s = clamp(cur.current, 0, N - 1)
    const a = Math.min(N - 2, Math.floor(s))
    const f = ease(s - a)
    const narrow = size.width / size.height < 0.9
    const zA = -a * GAP, zB = -(a + 1) * GAP
    const z = THREE.MathUtils.lerp(zA, zB, f) + 7.5
    const lz = THREE.MathUtils.lerp(zA, zB, f)
    const sway = store.reduced ? 0 : 1
    camera.position.set(store.mouse.x * 0.6 * sway + Math.sin(s * 1.3) * 0.6, 0.3 + store.mouse.y * 0.4 * sway + Math.cos(s * 0.9) * 0.3, z)
    look.set(narrow ? 0.9 : -0.6, narrow ? -1.3 : 0, lz)
    camera.lookAt(look)
  })
  return null
}

/* ---------- Particles along the whole path ---------- */
function Stars() {
  const ref = useRef()
  const count = Math.round(1500 * store.tier.count)
  const { pos, col } = useMemo(() => {
    const p = new Float32Array(count * 3), c = new Float32Array(count * 3), tmp = new THREE.Color()
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 36
      p[i * 3 + 1] = (Math.random() - 0.5) * 22
      p[i * 3 + 2] = 14 - Math.random() * (N * GAP + 24)
      tmp.set(MULTI[i % MULTI.length]).toArray(c, i * 3)
    }
    return { pos: p, col: c }
  }, [count])
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.z = time(clock) * 0.01 })
  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[col, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.07} sizeAttenuation vertexColors transparent opacity={0.55} depthWrite={false} />
    </points>
  )
}

/* ---------- Room 0: Hero ---------- */
function Hero({ position }) {
  const g = useRef()
  const seg = Math.round(140 * store.tier.count)
  useFrame(({ clock }) => {
    const t = time(clock)
    g.current.rotation.y = t * 0.15
    g.current.rotation.x = Math.sin(t * 0.2) * 0.2
  })
  return (
    <group position={position}>
      <group ref={g}>
        <mesh>
          <torusKnotGeometry args={[1.5, 0.38, seg, 14, 2, 3]} />
          <meshBasicMaterial color={C.blue} wireframe transparent opacity={0.6} />
        </mesh>
        <mesh>
          <torusKnotGeometry args={[1.5, 0.3, Math.round(seg / 2), 8, 2, 3]} />
          <meshBasicMaterial color={C.violet} transparent opacity={0.12} depthWrite={false} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.7, 1]} />
          <meshBasicMaterial color={C.orange} wireframe />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.45, 0]} />
          <meshBasicMaterial color={C.pink} transparent opacity={0.85} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[2.6, 1]} />
          <meshBasicMaterial color={C.teal} wireframe transparent opacity={0.22} />
        </mesh>
      </group>
    </group>
  )
}

/* ---------- Room 1: Journey ---------- */
function Journey({ position }) {
  const refs = [useRef(), useRef(), useRef(), useRef()]
  useFrame(({ clock }) => {
    const t = time(clock)
    refs.forEach((r, i) => {
      r.current.rotation.x = t * (0.18 + i * 0.07) * (i % 2 ? -1 : 1) + i
      r.current.rotation.y = t * (0.12 + i * 0.05) + i * 0.7
    })
  })
  const radii = [1.0, 1.55, 2.1, 2.7]
  const cols = [C.blue, C.violet, C.teal, C.orange]
  return (
    <group position={position}>
      {radii.map((r, i) => (
        <mesh key={r} ref={refs[i]}>
          <torusGeometry args={[r, 0.04 + i * 0.008, 10, 96]} />
          <meshBasicMaterial color={cols[i]} transparent opacity={0.9} />
        </mesh>
      ))}
      <mesh>
        <octahedronGeometry args={[0.5, 0]} />
        <meshBasicMaterial color={C.pink} />
      </mesh>
    </group>
  )
}

/* ---------- Room 2: Research lattice ---------- */
function Lattice({ position }) {
  const inst = useRef()
  const n = Math.max(4, Math.round(6 * Math.sqrt(store.tier.count)))
  const cells = useMemo(() => {
    const a = []
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < 3; z++)
      a.push([(x - (n - 1) / 2), (y - (n - 1) / 2), (z - 1) * 1.1])
    return a
  }, [n])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useLayoutEffect(() => {
    const col = new THREE.Color()
    cells.forEach((_, i) => inst.current.setColorAt(i, col.set(MULTI[i % MULTI.length])))
    inst.current.instanceColor.needsUpdate = true
  }, [cells])
  useFrame(({ clock }) => {
    const t = time(clock)
    cells.forEach(([x, y, z], i) => {
      dummy.position.set(x + Math.sin(t * 0.8 + y * 1.3) * 0.1, y + Math.cos(t * 0.7 + x) * 0.1, z)
      dummy.scale.setScalar(0.28 + 0.1 * Math.sin(t * 1.1 + i * 0.6))
      dummy.rotation.set(t * 0.3 + i, t * 0.2, 0)
      dummy.updateMatrix()
      inst.current.setMatrixAt(i, dummy.matrix)
    })
    inst.current.instanceMatrix.needsUpdate = true
    inst.current.rotation.y = Math.sin(t * 0.15) * 0.35
  })
  return (
    <group position={position}>
      <instancedMesh ref={inst} args={[null, null, cells.length]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial wireframe transparent opacity={0.85} />
      </instancedMesh>
    </group>
  )
}

/* ---------- Room 3: Software (11 platforms) ---------- */
function Software({ position }) {
  const solid = useRef(), wire = useRef(), core = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useLayoutEffect(() => {
    const col = new THREE.Color()
    for (let i = 0; i < 11; i++) {
      col.set(MULTI[i % MULTI.length])
      solid.current.setColorAt(i, col)
      wire.current.setColorAt(i, col)
    }
    solid.current.instanceColor.needsUpdate = true
    wire.current.instanceColor.needsUpdate = true
  }, [])
  useFrame(({ clock }) => {
    const t = time(clock)
    for (let i = 0; i < 11; i++) {
      const ang = (i / 11) * Math.PI * 2 + t * 0.25
      dummy.position.set(Math.cos(ang) * 2.7, Math.sin(t * 0.6 + i) * 0.35, Math.sin(ang) * 2.7)
      dummy.rotation.set(t * 0.4 + i, t * 0.3, 0)
      dummy.scale.setScalar(0.66)
      dummy.updateMatrix()
      solid.current.setMatrixAt(i, dummy.matrix)
      wire.current.setMatrixAt(i, dummy.matrix)
    }
    solid.current.instanceMatrix.needsUpdate = true
    wire.current.instanceMatrix.needsUpdate = true
    core.current.rotation.y = t * 0.5
    core.current.rotation.x = t * 0.3
  })
  return (
    <group position={position} rotation={[0.45, 0, 0.1]}>
      <instancedMesh ref={solid} args={[null, null, 11]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial transparent opacity={0.22} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={wire} args={[null, null, 11]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial wireframe />
      </instancedMesh>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshBasicMaterial color={C.amber} wireframe />
      </mesh>
    </group>
  )
}

/* ---------- Room 4: Impact ---------- */
function Impact({ position }) {
  const g = useRef()
  const spots = [[-1.9, 0.9, 0], [0, -0.7, 0.6], [1.9, 0.7, 0]]
  const fills = [C.amber, C.pink, C.teal]
  const rings = [C.blue, C.violet, C.orange]
  useFrame(({ clock }) => {
    const t = time(clock)
    g.current.rotation.y = Math.sin(t * 0.3) * 0.4
    g.current.children.forEach((c, i) => {
      c.position.y = spots[i][1] + Math.sin(t * 0.9 + i * 2) * 0.25
      c.rotation.y = t * 0.6 + i
    })
  })
  return (
    <group position={position}>
      <group ref={g}>
        {spots.map((p, i) => (
          <group key={i} position={p}>
            <mesh>
              <octahedronGeometry args={[0.75, 0]} />
              <meshBasicMaterial color={fills[i]} transparent opacity={0.28} depthWrite={false} />
            </mesh>
            <mesh>
              <octahedronGeometry args={[0.75, 0]} />
              <meshBasicMaterial color={fills[i]} wireframe />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.15, 0.025, 8, 64]} />
              <meshBasicMaterial color={rings[i]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

/* ---------- Room 5: Contact ---------- */
function Contact({ position }) {
  const g = useRef()
  useFrame(({ clock }) => {
    const t = time(clock)
    g.current.rotation.y = t * 0.12
    g.current.rotation.z = Math.sin(t * 0.2) * 0.15
  })
  return (
    <group position={position}>
      <group ref={g}>
        <mesh>
          <icosahedronGeometry args={[1.8, 3]} />
          <meshBasicMaterial color={C.blue} wireframe transparent opacity={0.55} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.5, 24, 24]} />
          <meshBasicMaterial color={C.orange} />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0, 0]}>
          <torusGeometry args={[2.6, 0.03, 6, 128]} />
          <meshBasicMaterial color={C.violet} />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0.6, 0]}>
          <torusGeometry args={[3.1, 0.02, 6, 128]} />
          <meshBasicMaterial color={C.teal} />
        </mesh>
      </group>
    </group>
  )
}

const ROOMS = [Hero, Journey, Lattice, Software, Impact, Contact]

/* ---------- Experience: warm-up + lazy mounting ---------- */
export default function Experience() {
  const { gl, scene, camera } = useThree()
  const [warm, setWarm] = useState(true)
  const [cur, setCur] = useState(0)
  const curRef = useRef(0)

  useEffect(() => {
    let alive = true
    const done = () => {
      if (!alive) return
      setWarm(false)
      window.__sceneReady = true
      window.dispatchEvent(new Event('scene-ready'))
    }
    const timer = setTimeout(done, 5000)
    const p = gl.compileAsync ? gl.compileAsync(scene, camera) : Promise.resolve()
    p.then(() => { clearTimeout(timer); done() }).catch(done)
    return () => { alive = false; clearTimeout(timer) }
  }, [gl, scene, camera])

  useFrame(() => {
    const r = clamp(Math.round(store.progress), 0, N - 1)
    if (r !== curRef.current) { curRef.current = r; setCur(r) }
  })

  return (
    <>
      <Rig />
      <Stars />
      {ROOMS.map((Room, i) =>
        warm || Math.abs(i - cur) <= 1 ? <Room key={i} position={[2.0, 0, -i * GAP]} /> : null
      )}
    </>
  )
}

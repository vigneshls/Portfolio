import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { store, COLORS as C } from './store.js'

const GAP = 16
const N = 7
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * (3 - 2 * t)
const time = (clock) => (store.reduced ? 0 : clock.elapsedTime)
const MULTI = [C.cyan, C.magenta, C.yellow, C.lime, C.orange, C.violet, C.blue]

/* ---------------- GLSL chunks ---------------- */
const PAL = /* glsl */ `
vec3 pal(float t){ return 0.58 + 0.42 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67))); }
`
const NOISE = /* glsl */ `
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`
const BLOB_V = /* glsl */ `
${NOISE}
uniform float uTime; varying vec3 vN; varying vec3 vV; varying float vD;
void main(){
  vec3 p = position;
  float d = noise(p * 1.3 + uTime * 0.35) + noise(p * 2.6 - uTime * 0.5) * 0.45;
  p += normal * (d - 0.7) * 0.95;
  vD = d; vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(p, 1.0); vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`
const BLOB_F = /* glsl */ `
${PAL}
uniform float uTime; varying vec3 vN; varying vec3 vV; varying float vD;
void main(){
  vec3 n = normalize(vN);
  float fr = pow(1.0 - max(dot(n, normalize(vV)), 0.0), 2.0);
  vec3 c = pal(vD * 0.6 + uTime * 0.05 + n.y * 0.3);
  c = mix(c * 1.1, vec3(1.0), fr * 0.5);
  gl_FragColor = vec4(c, 0.95);
}`
const RIB_V = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const RIB_F = /* glsl */ `
${PAL}
uniform float uTime; uniform float uHue; uniform float uOp; varying vec2 vUv;
void main(){
  float u = vUv.x;
  vec3 c = pal(u * 1.4 + uHue + uTime * 0.08);
  float pulse = 0.45 + 0.55 * (0.5 + 0.5 * sin(u * 42.0 - uTime * 2.6));
  gl_FragColor = vec4(c, pulse * uOp * 0.85);
}`
const SWIRL_V = /* glsl */ `
${PAL}
attribute vec4 aSeed; uniform float uTime; uniform float uR; uniform float uH; uniform float uSize; varying vec3 vC;
void main(){
  float a = aSeed.x * 6.28318 + uTime * (0.12 + aSeed.y * 0.28);
  float r = uR * (0.35 + aSeed.y * 0.75);
  vec3 p = vec3(cos(a) * r, (aSeed.z - 0.5) * uH + sin(uTime * 0.6 + aSeed.x * 20.0) * 0.25, sin(a) * r);
  p.y += sin(a * 2.0 + uTime) * 0.4;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (0.6 + aSeed.w) * (260.0 / -mv.z);
  vC = pal(aSeed.x + uTime * 0.03);
  gl_Position = projectionMatrix * mv;
}`
const POINT_F = /* glsl */ `
varying vec3 vC;
void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vC, smoothstep(0.5, 0.0, d) * 0.7); }`
const WAVE_V = /* glsl */ `
${PAL}
attribute vec2 aXY; uniform float uTime; uniform float uSize; varying vec3 vC;
void main(){
  vec2 p = aXY;
  float h = sin(p.x * 0.9 + uTime * 0.9) * 0.55 + cos(p.y * 0.8 - uTime * 0.7) * 0.5 + sin((p.x + p.y) * 0.6 + uTime * 0.5) * 0.35;
  vec4 mv = modelViewMatrix * vec4(p.x, h, p.y, 1.0);
  gl_PointSize = uSize * (230.0 / -mv.z);
  vC = pal(h * 0.3 + 0.5 + p.x * 0.04 + uTime * 0.04);
  gl_Position = projectionMatrix * mv;
}`

/* ---------------- helpers ---------------- */
function useU(extra = {}) {
  const u = useMemo(() => ({ uTime: { value: 0 }, ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, { value: v }])) }), []) // eslint-disable-line
  useFrame(({ clock }) => { u.uTime.value = time(clock) })
  return u
}
const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }

function liss(a, b, c, R, ph = 0, n = 180) {
  const pts = []
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2
    pts.push(new THREE.Vector3(Math.sin(a * t + ph) * R, Math.sin(b * t) * R * 0.7, Math.sin(c * t + ph * 0.5) * R))
  }
  return new THREE.CatmullRomCurve3(pts, true)
}
function circle(R, n = 120) {
  const pts = []
  for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * R, Math.sin(t) * R, 0)) }
  return new THREE.CatmullRomCurve3(pts, true)
}
const segs = (n) => Math.max(40, Math.round(n * store.tier.count))

/* ---------------- building blocks ---------------- */
function Ribbon({ geometry, hue = 0, opacity = 1 }) {
  const u = useU({ uHue: hue, uOp: opacity })
  return (
    <mesh frustumCulled={false}>
      <primitive object={geometry} attach="geometry" />
      <shaderMaterial uniforms={u} vertexShader={RIB_V} fragmentShader={RIB_F} side={THREE.DoubleSide} {...ADD} />
    </mesh>
  )
}
function TubeRibbon({ curve, radius = 0.05, seg = 240, closed = true, hue = 0, opacity = 1 }) {
  const geo = useMemo(() => new THREE.TubeGeometry(curve, segs(seg), radius, 6, closed), [curve, seg, radius, closed])
  return <Ribbon geometry={geo} hue={hue} opacity={opacity} />
}
function FlowBlob({ radius = 1.6 }) {
  const u = useU()
  const detail = Math.round(34 * store.tier.count) + 6
  return (
    <mesh>
      <icosahedronGeometry args={[radius, detail]} />
      <shaderMaterial uniforms={u} vertexShader={BLOB_V} fragmentShader={BLOB_F} transparent />
    </mesh>
  )
}
function Swirl({ count = 800, radius = 3.4, height = 3, size = 0.9 }) {
  const n = Math.round(count * store.tier.count)
  const u = useU({ uR: radius, uH: height, uSize: size })
  const { pos, seed } = useMemo(() => {
    const s = new Float32Array(n * 4)
    for (let i = 0; i < s.length; i++) s[i] = Math.random()
    return { pos: new Float32Array(n * 3), seed: s }
  }, [n])
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seed, 4]} />
      </bufferGeometry>
      <shaderMaterial uniforms={u} vertexShader={SWIRL_V} fragmentShader={POINT_F} {...ADD} />
    </points>
  )
}

/* ---------------- Camera ---------------- */
function Rig() {
  const { camera, size } = useThree()
  const cur = useRef(0)
  const look = useMemo(() => new THREE.Vector3(), [])
  useFrame((state, dt) => {
    cur.current += (store.progress - cur.current) * (1 - Math.exp(-dt * 4))
    const s = clamp(cur.current, 0, N - 1)
    const a = Math.min(N - 2, Math.floor(s))
    const f = ease(s - a)
    const narrow = size.width / size.height < 0.9
    const zA = -a * GAP, zB = -(a + 1) * GAP
    const z = THREE.MathUtils.lerp(zA, zB, f) + 8
    const lz = THREE.MathUtils.lerp(zA, zB, f)
    const sway = store.reduced ? 0 : 1
    camera.position.set(store.mouse.x * 0.7 * sway + Math.sin(s * 1.3) * 0.7, 0.3 + store.mouse.y * 0.5 * sway + Math.cos(s * 0.9) * 0.4, z)
    look.set(narrow ? 0.9 : -0.7, narrow ? -1.3 : 0, lz)
    camera.lookAt(look)
  })
  return null
}

/* Fine multicolour dust along the whole path */
function Dust() {
  const ref = useRef()
  const count = Math.round(1600 * store.tier.count)
  const { pos, col } = useMemo(() => {
    const p = new Float32Array(count * 3), c = new Float32Array(count * 3), tmp = new THREE.Color()
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 38
      p[i * 3 + 1] = (Math.random() - 0.5) * 22
      p[i * 3 + 2] = 14 - Math.random() * (N * GAP + 24)
      tmp.set(MULTI[i % MULTI.length]).toArray(c, i * 3)
    }
    return { pos: p, col: c }
  }, [count])
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.z = time(clock) * 0.012 })
  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[col, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.07} sizeAttenuation vertexColors transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

/* ---------------- Rooms ---------------- */
/* 0 Home: liquid blob wrapped in flowing light ribbons */
function Home({ position }) {
  const g = useRef()
  const curves = useMemo(() => [liss(3, 2, 5, 3.0, 0), liss(2, 3, 4, 3.5, 1.1), liss(3, 4, 2, 4.0, 2.2)], [])
  useFrame(({ clock }) => {
    const t = time(clock)
    g.current.rotation.y = t * 0.12
    g.current.rotation.x = Math.sin(t * 0.2) * 0.15
  })
  return (
    <group position={position}>
      <group ref={g}>
        <FlowBlob radius={1.7} />
        {curves.map((c, i) => <TubeRibbon key={i} curve={c} radius={0.032 + i * 0.008} hue={i * 0.3} />)}
      </group>
      <Swirl count={900} radius={4.2} height={4} size={1} />
    </group>
  )
}

/* 1 Academic journey: double helix */
function Journey({ position }) {
  const g = useRef()
  const helix = (ph) => {
    const pts = []
    for (let i = 0; i <= 120; i++) {
      const t = i / 120, a = t * Math.PI * 5 + ph
      pts.push(new THREE.Vector3(Math.cos(a) * 1.5, (t - 0.5) * 7.5, Math.sin(a) * 1.5))
    }
    return new THREE.CatmullRomCurve3(pts)
  }
  const [c1, c2] = useMemo(() => [helix(0), helix(Math.PI)], [])
  const rungs = useMemo(() => {
    const pos = [], col = [], tmp = new THREE.Color()
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, a = t * Math.PI * 5, y = (t - 0.5) * 7.5
      pos.push(Math.cos(a) * 1.5, y, Math.sin(a) * 1.5, Math.cos(a + Math.PI) * 1.5, y, Math.sin(a + Math.PI) * 1.5)
      tmp.set(MULTI[i % MULTI.length]); col.push(tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    return geo
  }, [])
  const beads = [0.1, 0.38, 0.64, 0.9]
  useFrame(({ clock }) => { g.current.rotation.y = time(clock) * 0.25 })
  return (
    <group position={position} rotation={[0, 0, 0.35]}>
      <group ref={g}>
        <TubeRibbon curve={c1} radius={0.07} seg={200} closed={false} hue={0} />
        <TubeRibbon curve={c2} radius={0.07} seg={200} closed={false} hue={0.5} />
        <lineSegments geometry={rungs}>
          <lineBasicMaterial vertexColors transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
        </lineSegments>
        {beads.map((t, i) => {
          const a = t * Math.PI * 5
          return (
            <mesh key={i} position={[Math.cos(a) * 1.5, (t - 0.5) * 7.5, Math.sin(a) * 1.5]}>
              <sphereGeometry args={[0.24, 20, 20]} />
              <meshBasicMaterial color={MULTI[i * 2 % MULTI.length]} />
            </mesh>
          )
        })}
      </group>
      <Swirl count={350} radius={3} height={7} size={0.7} />
    </group>
  )
}

/* 2 Research: living wave field of light */
function Research({ position }) {
  const side = Math.round(64 * Math.sqrt(store.tier.count))
  const u = useU({ uSize: 1.1 })
  const { pos, xy } = useMemo(() => {
    const n = side * side, p = new Float32Array(n * 3), x = new Float32Array(n * 2)
    const step = 10 / side
    for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) {
      x[(i * side + j) * 2] = (i - side / 2) * step
      x[(i * side + j) * 2 + 1] = (j - side / 2) * step
    }
    return { pos: p, xy: x }
  }, [side])
  const orbit = useMemo(() => [circle(2.1), circle(2.7)], [])
  const rings = useRef([])
  useFrame(({ clock }) => {
    const t = time(clock)
    rings.current.forEach((r, i) => { if (r) { r.rotation.x = t * (0.4 + i * 0.2) + i; r.rotation.y = t * (0.3 - i * 0.1) } })
  })
  return (
    <group position={position}>
      <group rotation={[-0.25, 0.4, 0]} position={[0, -0.8, 0]}>
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[pos, 3]} />
            <bufferAttribute attach="attributes-aXY" args={[xy, 2]} />
          </bufferGeometry>
          <shaderMaterial uniforms={u} vertexShader={WAVE_V} fragmentShader={POINT_F} {...ADD} />
        </points>
      </group>
      {orbit.map((c, i) => (
        <group key={i} ref={(el) => (rings.current[i] = el)} position={[0, 1.2, 0]}>
          <TubeRibbon curve={c} radius={0.035} seg={160} hue={i * 0.4} />
        </group>
      ))}
      <mesh position={[0, 1.2, 0]}><sphereGeometry args={[0.3, 24, 24]} /><meshBasicMaterial color={C.yellow} /></mesh>
    </group>
  )
}

/* 3 Teaching: a spiral of colourful pages */
function Teaching({ position }) {
  const inst = useRef(), g = useRef()
  const COUNT = 34
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useLayoutEffect(() => {
    const col = new THREE.Color()
    for (let i = 0; i < COUNT; i++) inst.current.setColorAt(i, col.set(MULTI[i % MULTI.length]))
    inst.current.instanceColor.needsUpdate = true
  }, [])
  const ribbon = useMemo(() => liss(2, 3, 5, 3.6, 0.6), [])
  useFrame(({ clock }) => {
    const t = time(clock)
    for (let i = 0; i < COUNT; i++) {
      const a = i * 0.5 + t * 0.35, r = 1.4 + i * 0.05
      dummy.position.set(Math.cos(a) * r, (i - COUNT / 2) * 0.2 + Math.sin(t + i) * 0.1, Math.sin(a) * r)
      dummy.rotation.set(0.25 * Math.sin(t * 0.5 + i), -a + Math.PI / 2, 0.15)
      dummy.scale.set(0.62, 0.82, 0.03)
      dummy.updateMatrix()
      inst.current.setMatrixAt(i, dummy.matrix)
    }
    inst.current.instanceMatrix.needsUpdate = true
    g.current.rotation.z = Math.sin(t * 0.2) * 0.12
  })
  return (
    <group position={position}>
      <group ref={g}>
        <instancedMesh ref={inst} args={[null, null, COUNT]} frustumCulled={false}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial transparent opacity={0.92} />
        </instancedMesh>
        <TubeRibbon curve={ribbon} radius={0.05} hue={0.2} />
      </group>
      <Swirl count={500} radius={3.4} height={5} size={0.8} />
    </group>
  )
}

/* 4 Leadership: glowing network of nodes joined by flowing arcs */
function Leadership({ position }) {
  const g = useRef(), inst = useRef()
  const nodes = useMemo(() => {
    const pts = [], n = 11, ga = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i
      pts.push(new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(2.5))
    }
    return pts
  }, [])
  const arcs = useMemo(() => {
    const geos = [], add = (a, b) => {
      const mid = nodes[a].clone().add(nodes[b]).multiplyScalar(0.5).multiplyScalar(1.45)
      geos.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(nodes[a], mid, nodes[b]), 28, 0.03, 5, false))
    }
    for (let i = 0; i < nodes.length; i++) { add(i, (i + 1) % nodes.length); add(i, (i + 3) % nodes.length) }
    return mergeGeometries(geos)
  }, [nodes])
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D(), col = new THREE.Color()
    nodes.forEach((p, i) => {
      dummy.position.copy(p); dummy.scale.setScalar(1); dummy.updateMatrix()
      inst.current.setMatrixAt(i, dummy.matrix)
      inst.current.setColorAt(i, col.set(MULTI[i % MULTI.length]))
    })
    inst.current.instanceMatrix.needsUpdate = true
    inst.current.instanceColor.needsUpdate = true
  }, [nodes])
  useFrame(({ clock }) => {
    const t = time(clock)
    g.current.rotation.y = t * 0.2
    g.current.rotation.x = Math.sin(t * 0.25) * 0.2
  })
  return (
    <group position={position}>
      <group ref={g}>
        <instancedMesh ref={inst} args={[null, null, nodes.length]} frustumCulled={false}>
          <sphereGeometry args={[0.28, 20, 20]} />
          <meshBasicMaterial />
        </instancedMesh>
        <Ribbon geometry={arcs} hue={0.1} />
        <group scale={0.55}><FlowBlob radius={1.5} /></group>
      </group>
      <Swirl count={400} radius={4} height={4} size={0.7} />
    </group>
  )
}

/* 5 Recognition: celebration of stars and knots */
function Recognition({ position }) {
  const inst = useRef(), g = useRef()
  const COUNT = 14
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const seeds = useMemo(() => Array.from({ length: COUNT }, (_, i) => ({ a: (i / COUNT) * Math.PI * 2, r: 1.6 + (i % 4) * 0.55, y: ((i * 37) % 11) / 11 * 3 - 1.5, s: 0.2 + (i % 3) * 0.1 })), [])
  useLayoutEffect(() => {
    const col = new THREE.Color()
    seeds.forEach((_, i) => inst.current.setColorAt(i, col.set(MULTI[i % MULTI.length])))
    inst.current.instanceColor.needsUpdate = true
  }, [seeds])
  const knots = useMemo(() => [
    new THREE.TorusKnotGeometry(1.5, 0.05, segs(220), 6, 2, 3),
    new THREE.TorusKnotGeometry(2.4, 0.04, segs(260), 6, 3, 5),
  ], [])
  useFrame(({ clock }) => {
    const t = time(clock)
    seeds.forEach((s, i) => {
      const a = s.a + t * 0.3
      dummy.position.set(Math.cos(a) * s.r, s.y + Math.sin(t * 1.2 + i) * 0.3, Math.sin(a) * s.r)
      dummy.rotation.set(t + i, t * 0.7, 0)
      dummy.scale.setScalar(s.s + 0.05 * Math.sin(t * 2 + i))
      dummy.updateMatrix()
      inst.current.setMatrixAt(i, dummy.matrix)
    })
    inst.current.instanceMatrix.needsUpdate = true
    g.current.rotation.y = t * 0.15
  })
  return (
    <group position={position}>
      <group ref={g}>
        <instancedMesh ref={inst} args={[null, null, COUNT]} frustumCulled={false}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial />
        </instancedMesh>
        {knots.map((k, i) => <Ribbon key={i} geometry={k} hue={i * 0.35} />)}
        <mesh><icosahedronGeometry args={[0.55, 1]} /><meshBasicMaterial color={C.yellow} wireframe /></mesh>
      </group>
      <Swirl count={700} radius={4} height={5} size={1.1} />
    </group>
  )
}

/* 6 Contact: gyroscope around a small blob */
function Contact({ position }) {
  const refs = useRef([])
  const c = useMemo(() => [circle(2.2), circle(2.9), circle(3.6)], [])
  useFrame(({ clock }) => {
    const t = time(clock)
    refs.current.forEach((r, i) => {
      if (!r) return
      r.rotation.x = t * (0.35 + i * 0.12) + i * 1.1
      r.rotation.y = t * (0.25 - i * 0.07) + i * 0.8
    })
  })
  return (
    <group position={position}>
      <FlowBlob radius={1.1} />
      {c.map((cv, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)}>
          <TubeRibbon curve={cv} radius={0.05} seg={160} hue={i * 0.33} />
        </group>
      ))}
      <Swirl count={600} radius={4.4} height={4} size={0.9} />
    </group>
  )
}

const ROOMS = [Home, Journey, Research, Teaching, Leadership, Recognition, Contact]

/* ---------------- Experience: warm-up + lazy mounting ---------------- */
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
      <Dust />
      {ROOMS.map((Room, i) =>
        warm || Math.abs(i - cur) <= 1 ? <Room key={i} position={[2.2, 0, -i * GAP]} /> : null
      )}
    </>
  )
}

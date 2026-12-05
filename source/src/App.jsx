import { Component, Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import Experience from './Scene.jsx'
import Overlay from './Overlay.jsx'
import { SECTIONS, PROFILE } from './data.js'
import { store, detectTier, hasWebGL } from './store.js'

const tier = detectTier()
const webgl = hasWebGL()

class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e) { console.error('3D layer failed:', e); window.__sceneReady = true; window.dispatchEvent(new Event('scene-ready')) }
  render() { return this.state.failed ? null : this.props.children }
}

function Preloader() {
  const root = useRef(null), bar = useRef(null)
  useEffect(() => {
    // Progress is written straight to the DOM, not through React state.
    const o = { v: 0 }
    const tween = gsap.to(o, { v: 85, duration: 2.2, ease: 'power1.out', onUpdate: () => { if (bar.current) bar.current.style.transform = `scaleX(${o.v / 100})` } })
    const finish = () => {
      tween.kill()
      gsap.to(o, { v: 100, duration: 0.35, onUpdate: () => { if (bar.current) bar.current.style.transform = `scaleX(${o.v / 100})` } })
      gsap.to(root.current, { opacity: 0, delay: 0.45, duration: 0.6, onComplete: () => root.current && (root.current.style.display = 'none') })
    }
    window.addEventListener('scene-ready', finish, { once: true })
    if (!webgl || window.__sceneReady) finish()
    const hard = setTimeout(finish, 8000) // never leave the loader up
    return () => { clearTimeout(hard); window.removeEventListener('scene-ready', finish); tween.kill() }
  }, [])
  return (
    <div className="preloader" ref={root} role="status" aria-label="Loading">
      <div className="pl-name">{PROFILE.name}</div>
      <div className="pl-track"><div className="pl-bar" ref={bar} /></div>
    </div>
  )
}

function useScrollMap(setActive) {
  useEffect(() => {
    let tops = [], ticking = false, last = -1
    const measure = () => {
      tops = SECTIONS.map(({ id }) => document.getElementById(id)?.getBoundingClientRect().top + window.scrollY || 0)
      onScroll()
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        ticking = false
        const vh = window.innerHeight, y = window.scrollY, w = vh * 0.9
        let p = 0
        for (let i = 1; i < tops.length; i++) p += Math.min(1, Math.max(0, (y + vh * 0.5 - tops[i]) / w + 0.5))
        store.progress = p
        const doc = document.documentElement
        const bar = document.getElementById('scrollbar')
        if (bar) bar.style.transform = `scaleX(${y / Math.max(1, doc.scrollHeight - vh)})`
        const r = Math.round(p)
        if (r !== last) { last = r; setActive(r) }
      })
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', measure); ro.disconnect() }
  }, [setActive])
}

export default function App() {
  const [active, setActive] = useState(0)
  const glow = useRef(null)

  useScrollMap(setActive)

  useEffect(() => {
    const onMove = (e) => {
      store.mouse.x = (e.clientX / window.innerWidth - 0.5) * 2
      store.mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    let qx, qy
    if (glow.current && matchMedia('(pointer: fine)').matches && !store.reduced) {
      qx = gsap.quickTo(glow.current, 'x', { duration: 0.5, ease: 'power3' })
      qy = gsap.quickTo(glow.current, 'y', { duration: 0.5, ease: 'power3' })
    }
    const g = (e) => { if (qx) { qx(e.clientX); qy(e.clientY) } }
    window.addEventListener('pointermove', g, { passive: true })
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointermove', g) }
  }, [])

  const go = (id) => (e) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: store.reduced ? 'auto' : 'smooth' })
  }

  return (
    <>
      <div className="bg" aria-hidden="true" />
      {webgl && (
        <div className="canvas-wrap" aria-hidden="true">
          <Boundary>
            <Canvas
              dpr={tier.dpr}
              gl={{ antialias: tier.aa, alpha: true, powerPreference: 'high-performance' }}
              camera={{ fov: 55, near: 0.1, far: 120, position: [0, 0.3, 7.5] }}
            >
              <Suspense fallback={null}>
                <Experience />
              </Suspense>
            </Canvas>
          </Boundary>
        </div>
      )}
      <div className="glow" ref={glow} aria-hidden="true" />
      <div id="scrollbar" className="scrollbar" aria-hidden="true" />

      <header className="nav">
        <a className="brand" href="#home" onClick={go('home')}>VLS</a>
        <nav aria-label="Sections">
          {SECTIONS.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} onClick={go(s.id)} className={active === i ? 'on' : ''} aria-current={active === i ? 'true' : undefined}>
              {s.label}
            </a>
          ))}
        </nav>
      </header>

      {!webgl && <p className="nogl">3D view unavailable (WebGL is off in this browser). The full portfolio is below.</p>}
      <Overlay />
      <Preloader />
    </>
  )
}

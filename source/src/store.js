// Mutable shared state. High-frequency values live here and are never put in React state.
export const store = {
  progress: 0, // float section index, driven by scroll
  mouse: { x: 0, y: 0 },
  reduced: false,
  tier: { name: 'high', dpr: [1, 2], aa: true, count: 1 },
}

// Vivid, saturated palette for the 3D scene.
export const COLORS = {
  cyan: '#00e5ff',
  magenta: '#ff2fd1',
  yellow: '#ffd400',
  lime: '#b6ff3b',
  orange: '#ff7a1a',
  violet: '#a24bff',
  blue: '#3d7bff',
}

export function detectTier() {
  const mem = navigator.deviceMemory || 4
  const cores = navigator.hardwareConcurrency || 4
  const small = Math.min(window.innerWidth, window.innerHeight) < 500
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let name = 'high'
  if (mem <= 2 || cores <= 2) name = 'low'
  else if (mem <= 4 || cores <= 4 || small) name = 'medium'
  const cfg = {
    low: { dpr: [1, 1], aa: false, count: 0.4 },
    medium: { dpr: [1, 1.5], aa: false, count: 0.7 },
    high: { dpr: [1, 2], aa: true, count: 1 },
  }[name]
  store.tier = { name, ...cfg }
  store.reduced = reduced
  return store.tier
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

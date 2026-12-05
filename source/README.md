# Vignesh L.S. - 3D Portfolio

Scroll-driven 3D portfolio (React 19, Three.js, React Three Fiber, GSAP, Vite).
All content is taken from the supplied master info document (`src/data.js`).

## Run
    npm install
    npm run dev          # development
    npm run build && npm run preview   # judge performance here, never on the dev server

## Edit content
Everything is in `src/data.js`. Section markup is in `src/Overlay.jsx`, the 3D rooms in `src/Scene.jsx`, theme colours in `src/styles.css` (DOM) and `src/store.js` (3D).

## Techniques used
- Real semantic HTML for all content (crawlers and screen readers do not need the 3D bundle); meta tags and JSON-LD injected at build time by `seo-plugin.js`.
- `gl.compileAsync` warm-up while the preloader runs; far rooms are unmounted.
- Procedural wireframe geometry with unlit materials (no textures, no shadows, no real-time lights).
- Counters, preloader bar, scroll bar and cursor glow write to the DOM directly, not through React state.
- Device tiering (`navigator.deviceMemory`, `hardwareConcurrency`, viewport) sets pixel ratio, antialiasing and particle count; `prefers-reduced-motion` freezes 3D animation; a no-WebGL message is shown when WebGL is unavailable.

Architecture pattern follows github.com/ITomPoland/portfolio-itom (MIT); no code or assets were copied from it.

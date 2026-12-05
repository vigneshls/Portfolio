(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* ---------- Flowing colour background (WebGL fragment shader) ---------- */
  (function bg() {
    const cv = $('#bg');
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;
uniform vec2 uRes; uniform float uT; uniform vec2 uM; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a * n(p); p = p * 2.02 + 7.3; a *= .5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = uv * vec2(uRes.x / uRes.y, 1.) * 1.7 + uM * .25;
  float t = uT * .07;
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 2. * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + 2. * q + vec2(8.3, 2.8) - t));
  float f = fbm(p + 2.6 * r);
  vec3 blue = uA, violet = uB, pink = mix(uA, uC, .5), aqua = uC, amber = mix(uB, uC, .5);
  vec3 c = mix(blue, violet, smoothstep(.2, .8, f));
  c = mix(c, pink, smoothstep(.35, .95, r.x));
  c = mix(c, aqua, smoothstep(.4, 1., q.y) * .8);
  c = mix(c, amber, smoothstep(.62, 1., r.y) * .6);
  c = mix(vec3(1.), c, .13);
  c += .05 * (f - .5);
  gl_FragColor = vec4(c, 1.);
}`;
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const v = mk(gl.VERTEX_SHADER, vs), f = mk(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return;
    const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(pr, 'uRes'), uT = gl.getUniformLocation(pr, 'uT'), uM = gl.getUniformLocation(pr, 'uM'), uA = gl.getUniformLocation(pr, 'uA'), uB = gl.getUniformLocation(pr, 'uB'), uC = gl.getUniformLocation(pr, 'uC');
    const rgb = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).split(',').map((x) => parseFloat(x) / 255);
    const setCols = () => { gl.uniform3fv(uA, rgb('--a-rgb')); gl.uniform3fv(uB, rgb('--b-rgb')); gl.uniform3fv(uC, rgb('--c-rgb')); };
    setCols(); addEventListener('themechange', () => { setCols(); draw(performance.now()); });
    const scale = (navigator.deviceMemory && navigator.deviceMemory <= 2) ? 0.3 : 0.45;
    const resize = () => { cv.width = Math.max(2, Math.round(innerWidth * scale)); cv.height = Math.max(2, Math.round(innerHeight * scale)); gl.viewport(0, 0, cv.width, cv.height); };
    resize(); addEventListener('resize', resize);
    let mx = 0, my = 0, tx = 0, ty = 0, last = 0;
    addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = 0.5 - e.clientY / innerHeight; }, { passive: true });
    const draw = (ms) => {
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      gl.uniform2f(uRes, cv.width, cv.height); gl.uniform1f(uT, reduced ? 12 : ms / 1000); gl.uniform2f(uM, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (ms) => { if (ms - last > 38) { last = ms; draw(ms); } requestAnimationFrame(loop); };
    draw(0); cv.classList.add('on');
    if (!reduced) requestAnimationFrame(loop);
  })();

  /* ---------- Theme picker ---------- */
  (function themes() {
    const root = document.documentElement, btns = $$('.themes button');
    const set = (t) => { root.dataset.theme = t; try { localStorage.setItem('theme', t); } catch (e) {} btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === t)); dispatchEvent(new Event('themechange')); };
    btns.forEach((b) => b.addEventListener('click', () => set(b.dataset.t)));
    btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === (root.dataset.theme || 'electric')));
  })();

  /* ---------- Typewriter ---------- */
  (function typer() {
    const el = $('#typed'); if (!el) return;
    const words = ['Assistant Professor, Computer Science and Engineering', 'Head, Faculty of Computing (CSE, IT, AI&DS)', 'Ph.D. Scholar, Quantum Computing and Post-Quantum Cryptography'];
    if (reduced) return;
    let w = 0, i = words[0].length, del = true;
    const tick = () => {
      const word = words[w];
      i += del ? -1 : 1; el.textContent = word.slice(0, i);
      let d = del ? 28 : 55;
      if (!del && i === word.length) { del = true; d = 2000; }
      else if (del && i === 0) { del = false; w = (w + 1) % words.length; d = 350; }
      setTimeout(tick, d);
    };
    setTimeout(tick, 2200);
  })();

  /* ---------- Reveal on scroll (staggered) + count-up ---------- */
  const fmt = (n) => Math.round(n).toLocaleString('en-IN');
  const count = (el) => {
    const target = +el.dataset.count, suffix = el.dataset.suffix || '', approx = el.hasAttribute('data-approx') ? '~' : '';
    if (reduced) { el.textContent = approx + fmt(target) + suffix; return; }
    const t0 = performance.now(), dur = 1500;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = approx + fmt(target * e) + suffix; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target; io.unobserve(el);
      el.classList.add('in');
      const c = el.matches('[data-count]') ? el : $('[data-count]', el); if (c) count(c);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach((el) => {
    const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains('rv')) : [el];
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 0.08 + 's');
    io.observe(el);
  });

  /* ---------- Card tilt + spotlight ---------- */
  if (fine && !reduced) {
    $$('.tilt').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
        c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
    /* magnetic buttons */
    $$('.magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    /* cursor glow */
    const g = $('.cursor-glow');
    addEventListener('pointermove', (e) => { g.classList.add('on'); g.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; }, { passive: true });
  }

  /* ---------- Nav: scroll progress, spy, mobile menu ---------- */
  const nav = $('#nav'), prog = $('#progress'), totop = $('#totop'), tl = $('#timeline');
  const links = $$('#menu a'), secs = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  let tick = false;
  const onScroll = () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      tick = false;
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      nav.classList.toggle('scrolled', y > 20);
      totop.classList.toggle('on', y > 700);
      let cur = secs[0];
      secs.forEach((s) => { if (s.getBoundingClientRect().top <= innerHeight * 0.4) cur = s; });
      links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id));
      if (tl) { const r = tl.getBoundingClientRect(); tl.style.setProperty('--tp', Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height)).toFixed(3)); }
    });
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  const burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  links.forEach((a) => a.addEventListener('click', () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }));
  totop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  /* ---------- Publication filter ---------- */
  const tabs = $$('.tabs button'), pubs = $$('#pubs .pub');
  tabs.forEach((b) => b.addEventListener('click', () => {
    tabs.forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    pubs.forEach((p) => { p.classList.toggle('hide', b.dataset.f !== 'all' && p.dataset.kind !== b.dataset.f); });
  }));

  /* ---------- Copy email ---------- */
  const toast = $('#toast');
  $('#copy').addEventListener('click', async () => {
    const mail = 'lsisreviving@gmail.com';
    try { await navigator.clipboard.writeText(mail); toast.textContent = 'Email address copied'; }
    catch { toast.textContent = mail; }
    toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 2200);
  });

  $('#yr').textContent = new Date().getFullYear();
})();

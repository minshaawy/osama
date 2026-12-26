/* Live 3D objects. One WebGL renderer draws every model, then copies the picture into each small canvas on the page. */
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';

const still = matchMedia('(prefers-reduced-motion: reduce)'), MAX = 1400, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let gl; try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { /* the rendered pictures stay in place */ }
if (gl) start();

function start() {
  gl.setPixelRatio(1); gl.setSize(MAX, MAX, false); gl.setClearColor(0, 0); gl.autoClear = false; gl.setScissorTest(true); gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  const camera = new THREE.PerspectiveCamera(23.9, 1, 1, 40); camera.position.set(0, 2.2, 13.5); camera.lookAt(0, 0, 0);

  /* studio: the same softboxes and graded backdrop the Blender renders used */
  const room = new THREE.Scene(); room.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){float y=p.y*.5+.5,v=mix(.75,.5,smoothstep(0.,.34,y));v=mix(v,.16,smoothstep(.34,.46,y));v=mix(v,.3,smoothstep(.46,.56,y));v=mix(v,.95,smoothstep(.56,.72,y));gl_FragColor=vec4(vec3(v,v,v*1.03)*.8,1.);}' })));
  const box = (x, y, z, w, h, k, c = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  box(-5, 6, 4, 4, 4, 8.5); box(6, 2, 3, 1.2, 6, 11, '#fff2ea'); box(0, -3, 7, 5, 5, 1.1); box(2, 5, -5, 3, 3, 14); box(-6, -1, -1, 1, 6, 10, '#e6edff');
  const pm = new THREE.PMREMGenerator(gl), env = pm.fromScene(room, .008).texture; pm.dispose();

  const std = (color, roughness, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, clearcoat: .6, clearcoatRoughness: .05, envMap: env, ...o });
  /* pearl: pastel hues that travel over the surface as it turns */
  const pearl = shift => { const m = std('#fff', .2, { metalness: 1, clearcoat: 0, iridescence: .5, iridescenceIOR: 1.5, iridescenceThicknessRange: [300, 480] }); m.customProgramCacheKey = () => 'pearl'; m.onBeforeCompile = s => { s.uniforms.uShift = { value: shift };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvW=mat3(modelMatrix)*objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW;uniform float uShift;vec3 hue(float t){t=fract(t)*5.;vec3 a=vec3(1.,.60,.80),b=vec3(.78,.62,1.),c=vec3(.52,.74,1.),d=vec3(.58,1.,.88),e=vec3(1.,.90,.62);return t<1.?mix(a,b,t):t<2.?mix(b,c,t-1.):t<3.?mix(c,d,t-2.):t<4.?mix(d,e,t-3.):mix(e,a,t-4.);}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 wn=normalize(vW);float fc=1.-pow(abs(dot(normalize(vNormal),normalize(vViewPosition))),.84);diffuseColor.rgb*=hue(fc+wn.x*.34+wn.y*.30+uShift);'); }; return m; };
  const kit = { pearl: pearl(0), pearl2: pearl(.35), ink: std('#1c1c1f', .28), white: std('#efeff1', .32) }; kit.pearl2.roughness = .16;

  const scenes = {}, loader = new GLTFLoader(), get = id => scenes[id] ??= loader.loadAsync(`assets/models/${id}.glb`).then(g => {
    const scene = new THREE.Scene(), hold = new THREE.Group(), key = new THREE.DirectionalLight('#fff', 1.1); hold.add(g.scene); g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const n = o.material.name.split('.')[0]; o.material = kit[n] || kit.white; } });
    key.position.set(-4, 7, 7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.normalBias = .03; key.shadow.radius = 5; key.shadow.intensity = .55; Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); scene.add(hold, key); return { scene, hold }; });

  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), home = new THREE.Quaternion(), view = new THREE.Quaternion(), items = [];
  document.querySelectorAll('[data-obj]').forEach(host => {
    const c = document.createElement('canvas'), it = { host, c, ctx: c.getContext('2d'), rot: new THREE.Quaternion(), vx: 0, vy: 0, hx: 0, hy: 0, tx: 0, ty: 0, size: 1, sv: 0, held: null, free: 0, dirty: 8, seen: false, badge: host.closest('.badge'), phase: Math.random() * 6 };
    get(host.dataset.obj).then(m => { it.m = m; host.append(c); it.dirty = 8; }, () => {}); items.push(it);
    new IntersectionObserver(e => { it.seen = e[0].isIntersecting; it.dirty = 4; }, { rootMargin: '80px' }).observe(host); new ResizeObserver(() => it.dirty = 4).observe(host);
    const front = () => !it.badge || (window.orbit?.isFront(it.badge) && it.badge.getAttribute('aria-pressed') !== 'true');
    host.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || it.held) return; const r = host.getBoundingClientRect(); it.tx = clamp((e.clientX - r.left) / r.width - .5, -.5, .5); it.ty = clamp((e.clientY - r.top) / r.height - .5, -.5, .5); it.over = true; });
    host.addEventListener('pointerleave', () => { it.tx = it.ty = 0; it.over = false; });
    host.addEventListener('pointerdown', e => { if (e.button || !front()) return; e.stopPropagation(); window.orbit?.fresh(); it.held = { sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, id: e.pointerId, far: 0, t: performance.now() }; it.vx = it.vy = 0; host.classList.add('held'); });
    const move = e => { const h = it.held; if (!h || h.id !== e.pointerId) return; const dx = e.clientX - h.x, dy = e.clientY - h.y, n = performance.now(), dt = Math.max(8, n - h.t) / 1000, k = 5.2 / host.clientWidth; h.x = e.clientX; h.y = e.clientY; h.t = n; h.far = Math.max(h.far, Math.hypot(e.clientX - h.sx, e.clientY - h.sy)); it.turn(dx * k, dy * k); it.vx += (dx * k / dt - it.vx) * .45; it.vy += (dy * k / dt - it.vy) * .45; it.free = 0; };
    const up = e => { const h = it.held; if (!h || h.id !== e.pointerId) return; if (e.type === 'pointercancel' || performance.now() - h.t > 90) it.vx = it.vy = 0; it.vx = clamp(it.vx, -14, 14); it.vy = clamp(it.vy, -14, 14); it.held = null; it.free = 0; host.classList.remove('held'); if (h.far > 6) window.orbit?.spun(); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    it.turn = (a, b) => { it.rot.premultiply(q.setFromAxisAngle(Y, a)); it.rot.premultiply(q.setFromAxisAngle(X, b)).normalize(); it.dirty = 2; };
  });

  let then = 0; const tilt = new THREE.Quaternion();
  function frame(ms) {
    requestAnimationFrame(frame); const dt = Math.min(.04, (ms - then) / 1000); then = ms; const t = ms / 1000;
    for (const it of items) {
      if (!it.m || !it.seen) continue; const s = it.host, isFront = !it.badge || window.orbit?.isFront(it.badge), lean = it.badge ? window.orbit?.lean(it.badge) || 0 : 0;
      if (!it.held) { it.free += dt; const f = Math.exp(-dt * 1.9); it.vx *= f; it.vy *= f; if (Math.abs(it.vx) + Math.abs(it.vy) > .02) it.turn(it.vx * dt, it.vy * dt); else if (it.free > 1.1 && it.rot.angleTo(home) > .002) { it.rot.slerp(home, 1 - Math.exp(-dt * 2.6)); it.dirty = 2; } }
      const e = 1 - Math.exp(-dt * 7), hx = it.hx, hy = it.hy; it.hx += (it.tx * 1.5 + lean * .75 - it.hx) * e; it.hy += (it.ty * 1.1 - it.hy) * e; if (Math.abs(hx - it.hx) + Math.abs(hy - it.hy) > .0006) it.dirty = 2;
      const goal = it.held ? .95 : it.over ? 1.05 : 1; it.sv += ((goal - it.size) * 190 - it.sv * 15) * dt; it.size += it.sv * dt; if (Math.abs(it.sv) > .002) it.dirty = 2;
      const idle = isFront && !still.matches; if (!idle && it.dirty <= 0) continue; it.dirty--;
      const px = Math.min(MAX, Math.round(s.clientWidth * Math.min(devicePixelRatio || 1, 2))); if (px < 2) continue; if (it.c.width !== px) it.c.width = it.c.height = px;
      const sway = idle && !it.held ? 1 : 0; tilt.setFromAxisAngle(Y, it.hx + Math.sin(t * .7 + it.phase) * .13 * sway); view.setFromAxisAngle(X, it.hy + Math.cos(t * .55 + it.phase) * .05 * sway); const h = it.m.hold; h.quaternion.copy(view).multiply(tilt).multiply(it.rot); h.scale.setScalar(it.size * .93); h.position.y = Math.sin(t * .9 + it.phase) * .05 * sway;
      gl.setViewport(0, 0, px, px); gl.setScissor(0, 0, px, px); gl.clear(); gl.render(it.m.scene, camera); it.ctx.clearRect(0, 0, px, px); it.ctx.drawImage(gl.domElement, 0, MAX - px, px, px, 0, 0, px, px);
      if (!s.classList.contains('live')) s.classList.add('live');
    }
  }
  requestAnimationFrame(frame); window.objectsReady = () => items.filter(i => i.host.classList.contains('live')).length;
}

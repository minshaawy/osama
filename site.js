(() => {
'use strict';
const JOBS = [
  { id: 'tawuniya', name: 'Tawuniya', role: 'Product designer', when: '2025 to now', line: 'Claims, enrolment and the member portal for one of Saudi Arabia’s largest insurers.' },
  { id: 'superpay', name: 'SuperPay by e&', role: 'POS and web dashboard', when: 'fintech', line: 'The payment terminal on the counter, and the dashboard where merchants track sales, refunds and customers.' },
  { id: 'eand', name: 'e& Egypt', role: 'UI/UX designer', when: '2024 to 2025', line: 'Self-service, plan selection and account management for one of Egypt’s largest mobile operators.' },
  { id: 'tqnia', name: 'Tqnia IT', role: 'UI/UX designer', when: '2024', line: 'Six months of admin interfaces, data dashboards and workflow tools.' },
  { id: 'freelance', name: 'Freelance', role: 'UI/UX designer', when: '2023 to 2024', line: 'Wireframes, prototypes and finished screens for remote clients.' },
];
const $ = id => document.getElementById(id), stage = $('stage'), ring = $('ring'), man = $('man'), TAU = Math.PI * 2, N = JOBS.length, STEP = TAU / N;
const still = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

const cards = JOBS.map((j, i) => {
  const b = el('button', 'badge'), inn = el('span', 'in'), face = el('span', 'side face'), foil = el('span', 'side foil'), shot = el('span', 'shot'), im = new Image();
  b.type = 'button'; im.src = `assets/${j.id}.webp`; im.alt = ''; im.draggable = false; shot.dataset.obj = j.id; shot.append(im); face.append(el('span', 'slot'), shot, el('b', '', j.name), el('i', '', j.role));
  const top = el('div'), low = el('div'); top.append(el('b', '', j.name), el('p', '', j.line)); low.append(el('em', '', j.when)); foil.append(el('span', 'shine'), el('span', 'spot'), el('span', 'slot'), top, low);
  inn.append(face, foil, el('span', 'veil')); b.append(el('span', 'shade'), inn); ring.append(b);
  return { b, inn, i, sway: 0, sv: 0, flip: 0, fv: 0, want: 0, rx: 0, ry: 0 };
});

let W, H, cw, rx, ry, cx, cy, wide;
function layout() {
  W = stage.clientWidth; H = stage.clientHeight; wide = W > 820 && W > H; cw = cards[0].b.offsetWidth;
  cx = W / 2; cy = H * (wide ? .6 : H < 740 ? .625 : .66); rx = wide ? Math.min(W * .36, H * .68) : W * .6; ry = H * (wide ? .105 : .075);
  const arc = (id, a, b) => { const p = $(id).firstElementChild, d = []; for (let k = 0; k <= 60; k++) { const t = lerp(a, b, k / 60); d.push((k ? 'L' : 'M') + (cx + Math.cos(t) * rx).toFixed(1) + ' ' + (cy + Math.sin(t) * ry).toFixed(1)); } p.setAttribute('d', d.join('')); };
  arc('pathBack', Math.PI, TAU); arc('pathFront', 0, Math.PI);
}

/* angle: 0 puts badge 0 at the front. turn is where the spring wants to be. */
let angle = still.matches ? 0 : -TAU * 1.15, vel = 0, turn = 0, front = -1, drag = null, moved = 0, born = 0, then = 0, mouse = [.5, .5], m = [.5, .5];
const show = i => { if (i === front) return; if (front >= 0) setFlip(cards[front], 0); front = i; const n = $('now'), first = !n.children[0].textContent; clearTimeout(show.t); if (!first && !still.matches) n.classList.add('swap'); show.t = setTimeout(() => { n.children[0].textContent = JOBS[i].name; n.children[1].textContent = `${JOBS[i].role}, ${JOBS[i].when}`; n.classList.remove('swap'); }, first ? 0 : 150); };
const setFlip = (c, v) => { c.want = v; c.b.setAttribute('aria-pressed', !!v); };
const face = i => { const at = Math.round(turn / STEP), d = ((-i - at) % N + N * 1.5 | 0) % N - (N >> 1); turn = (at + d) * STEP; };
const step = d => { turn = (Math.round(turn / STEP) - d) * STEP; };
$('next').onclick = () => step(1); $('prev').onclick = () => step(-1);
addEventListener('keydown', e => { if (scrollY > hero.offsetHeight - H) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
cards.forEach(c => { c.b.setAttribute('aria-label', `${JOBS[c.i].name}, ${JOBS[c.i].when}. ${JOBS[c.i].line}`); c.b.onclick = e => { if (e.detail && moved > 6) return; if (c.i === front) setFlip(c, c.want ? 0 : 1); else face(c.i); }; });

stage.addEventListener('pointerdown', e => { if (drag || e.button || e.target.closest('.turn')) return; drag = { id: e.pointerId, x: e.clientX, t: performance.now(), a: turn, v: 0 }; moved = 0; });
addEventListener('pointermove', e => {
  mouse = [e.clientX / W, e.clientY / H]; if (!drag || e.pointerId !== drag.id) return; const d = e.clientX - drag.x; moved = Math.max(moved, Math.abs(d)); if (moved > 6) stage.classList.add('drag');
  const n = performance.now(), a = drag.a - d / rx * .95; drag.v = lerp(drag.v, (a - turn) / Math.max(1, n - drag.t) * 1000, .4); drag.t = n; turn = a;
});
const drop = e => { if (!drag || e.pointerId !== drag.id) return; const fling = moved > 6 && e.type === 'pointerup' ? clamp(drag.v * .16, -STEP * 2, STEP * 2) : 0; if (moved > 6) turn = Math.round((turn + fling) / STEP) * STEP; drag = null; stage.classList.remove('drag'); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
/* scrolling through the hero hands over one badge at a time */
const hero = $('hero'); let notch = 0; const onScroll = () => { const span = hero.offsetHeight - H, n = clamp(Math.round(clamp(scrollY / Math.max(1, span)) * (N - 1) * 1.08), 0, N - 1); if (n !== notch) { turn -= (n - notch) * STEP; notch = n; } };
addEventListener('scroll', onScroll, { passive: true });

const spring = (o, p, v, to, k, c, dt) => { o[v] += ((to - o[p]) * k - o[v] * c) * dt; o[p] += o[v] * dt; };
function frame(ms) {
  requestAnimationFrame(frame); if (!born) born = then = ms; const dt = Math.min(.032, (ms - then) / 1000); then = ms; rest(dt); if (scrollY > hero.offsetHeight) return; const t = (ms - born) / 1000, S = still.matches;
  if (S) { angle = turn; vel = 0; } else { const k = drag ? 190 : 42, c = drag ? 26 : 10.5; vel += ((turn - angle) * k - vel * c) * dt; angle += vel * dt; }
  m = m.map((v, i) => S ? .5 : v + (mouse[i] - v) * (1 - Math.exp(-dt * 6)));
  show(((-Math.round(angle / STEP) % N) + N) % N);
  man.style.transform = `translate(calc(-51.6% + ${(.5 - m[0]) * 14}px),${(1 - (S ? 1 : 1 - (1 - clamp(t / 1.3)) ** 4)) * 60 + (m[1] - .5) * 5}px)`; man.style.opacity = S ? 1 : clamp(t / .7);
  for (const c of cards) {
    const a = angle + c.i * STEP + Math.PI / 2, s = Math.sin(a), k = (s + 1) / 2, isF = c.i === front, sc = lerp(.52, 1, k ** 1.25);
    if (!S) { spring(c, 'sway', 'sv', clamp(-vel * 5.5, -16, 16) * (.5 + k * .5), 62, 5.2, dt); spring(c, 'flip', 'fv', c.want, 70, 11, dt); } else { c.sway = 0; c.flip = c.want; }
    const bx = c.b.getBoundingClientRect.call ? cx + Math.cos(a) * rx : 0, by = cy + s * ry, hx = (m[0] * W - bx) / cw, hy = (m[1] * H - by) / (cw * 1.42), near = isF ? clamp(1.35 - Math.hypot(hx, hy) * .75) : 0;
    c.rx += (-hy * 15 * near - c.rx) * (S ? 1 : 1 - Math.exp(-dt * 9)); c.ry += ((isF ? hx * 21 * near : 0) - Math.cos(a) * 24 - c.ry) * (S ? 1 : 1 - Math.exp(-dt * 9));
    const float = S ? 0 : Math.sin(t * 1.1 + c.i * 1.7) * 3.5 * k, depth = Math.round(s > -.02 ? 60 + s * 30 : 20 + (s + 1) * 20);
    c.b.style.zIndex = depth; c.b.style.opacity = S ? 1 : clamp((t - .25 - c.i * .05) / .5);
    c.b.style.transform = `translate(${bx - cw / 2 + (m[0] - .5) * s * 26}px,${by - cw * .71 + float}px) scale(${sc}) rotate(${c.sway + (isF ? 0 : Math.cos(a) * 2.5)}deg)`; c.b.style.transformOrigin = '50% 4%';
    const st = c.inn.style; st.setProperty('--rx', c.rx + 'deg'); st.setProperty('--ry', c.ry + 'deg'); st.setProperty('--flip', c.flip); st.setProperty('--veil', (1 - k) ** 1.5 * .55); if (c.flip > .01) { st.setProperty('--px', clamp(50 + c.ry * 2.6 + hx * 22, 0, 100)); st.setProperty('--py', clamp(50 - c.rx * 2.6, 0, 100)); } c.b.style.setProperty('--sh', .1 + k * .22);
  }
}

/* ---------- below the hero ---------- */
const say = $('say'), words = []; for (const n of [...say.childNodes]) { const box = n.nodeType === 3 ? document.createDocumentFragment() : n, parts = n.textContent.split(/(\s+)/); if (n.nodeType !== 3) n.textContent = ''; parts.forEach(w => { if (!w.trim()) return box.append(w); const q = el('span', '', w); box.append(q); words.push(q); }); if (n.nodeType === 3) n.replaceWith(box); }
const sheet = $('sheet'), swing = { a: 0, v: 0 }, contact = $('contact'); let lastY = scrollY;
function rest(dt) {
  if (still.matches) return; const push = clamp((scrollY - lastY) / Math.max(dt, .008) / 900, -4, 4); lastY = scrollY; if (scrollY < hero.offsetHeight - H * 1.2) return; const mx = mouse[0] - .5;
  let r = say.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) { const p = (H * .86 - r.top) / (r.height + H * .34) * words.length; words.forEach((w, i) => w.style.setProperty('--o', lerp(.16, 1, clamp(p - i)).toFixed(2))); }
  r = sheet.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) { spring(swing, 'a', 'v', push * .55 + mx * .9, 40, 3.4, dt); sheet.style.setProperty('--s', swing.a.toFixed(3) + 'deg'); }
  r = contact.getBoundingClientRect(); if (r.top < H) { contact.style.setProperty('--cx', m[0] = lerp(m[0], mouse[0], .06)); contact.style.setProperty('--cy', m[1] = lerp(m[1], mouse[1], .06)); }
}
window.orbit = { step, flip: () => setFlip(cards[front], 1), isFront: b => cards[front]?.b === b, fresh: () => { moved = 0; }, spun: () => { moved = 99; setTimeout(() => { moved = 0; }, 60); }, lean: b => { const c = cards.find(c => c.b === b); return -Math.cos(angle + c.i * STEP + Math.PI / 2) * .8; } };

/* menu marker, email copy */
const menu = $('menu'), links = [...menu.querySelectorAll('a')]; let here = null;
const place = () => { const y = H * .45, now = links.find(a => { const r = document.querySelector(a.hash).getBoundingClientRect(); return r.top < y && r.bottom > y; }) || null; if (now === here) return; here = now; links.forEach(a => a.setAttribute('aria-current', a === now)); menu.style.setProperty('--mo', now ? 1 : 0); if (now) { menu.style.setProperty('--mx', now.offsetLeft + 'px'); menu.style.setProperty('--mw', now.offsetWidth + 'px'); } };
addEventListener('scroll', place, { passive: true }); addEventListener('resize', () => { here = undefined; place(); }); document.fonts?.ready.then(() => { here = undefined; place(); });
$('copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(document.querySelector('.mail').textContent); } catch { return; } b.classList.add('done'); b.setAttribute('aria-label', 'Copied'); clearTimeout(b.t); b.t = setTimeout(() => { b.classList.remove('done'); b.removeAttribute('aria-label'); }, 1800); };
layout(); addEventListener('resize', layout); { const span = hero.offsetHeight - H; notch = clamp(Math.round(clamp(scrollY / Math.max(1, span)) * (N - 1) * 1.08), 0, N - 1); } requestAnimationFrame(frame);
})();

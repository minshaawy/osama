/* The three things to play with: a payment, the roll-neck, and the box of skills. */
(() => {
'use strict';
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- 1. pay with the card ---------- */
{
  const scr = $('superpay'), pos = $('pos'), card = $('bank'), slip = $('slip'), rows = $('rows'), sales = $('sales'), people = $('people'), hint = $('payhint');
  const PRICES = [85, 120, 64.5, 250, 39, 175, 310, 48.75]; let n = 0, total = 39.12, count = 11, busy = false, touched = false, seen = false, timer = 0, drag = null, at = [0, 0], want = [0, 0], tilt = 0, raf = 0;
  const money = v => v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }), hex = l => Array.from({ length: l }, () => '0123456789abcdef'[Math.random() * 16 | 0]).join('');
  const u = () => scr.clientWidth / 1700, amount = () => PRICES[n % PRICES.length], set = s => { pos.dataset.state = s; }, price = () => { pos.querySelector('b').textContent = money(amount()); };
  const stamp = () => { const d = new Date(); return `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })}, ${d.getFullYear()}, At ${d.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit' })}`; };
  const row = (sum, status, cls) => { const li = document.createElement('li'); [hex(24), stamp(), money(sum), 'CARD', hex(32)].forEach(t => { const s = document.createElement('span'); s.textContent = t; li.append(s); }); const p = document.createElement('em'); p.textContent = status; p.className = cls; li.append(p); return li; };
  const reach = () => { const c = card.offsetLeft + card.offsetWidth / 2, d = card.offsetTop + card.offsetHeight / 2; return [404 * u() - c, 890 * u() - d]; };
  const draw = () => { raf = 0; const k = still.matches ? 1 : drag ? .55 : .14; at = at.map((v, i) => v + (want[i] - v) * k); tilt += ((want[0] - at[0]) * .12 - tilt) * .2; card.style.transform = `translate(${at[0]}px,${at[1]}px) rotate(${clamp(-9 + tilt, -26, 20) * (busy ? .3 : 1)}deg)`; if (Math.abs(want[0] - at[0]) + Math.abs(want[1] - at[1]) + Math.abs(tilt) > .3 || drag) raf = requestAnimationFrame(draw); };
  const move = (x, y) => { want = [x, y]; raf ||= requestAnimationFrame(draw); };
  async function pay() {
    if (busy) return; busy = true; clearTimeout(timer); const sum = amount(); if (!drag) move(...reach()); await wait(still.matches ? 0 : 520); set('reading'); await wait(750); set('paid'); scr.classList.add('paid');
    slip.querySelector('b').textContent = money(sum) + ' EGP'; slip.className = 'slip out'; const from = total, t0 = performance.now(); total += sum; if (n % 2) people.textContent = ++count;
    (function up(t) { const x = still.matches ? 1 : clamp((t - t0) / 900); sales.textContent = money(+lerp(from, total, 1 - (1 - x) ** 3).toFixed(2)) + ' EGP'; if (x < 1) requestAnimationFrame(up); })(t0);
    const li = row(sum, 'PAID', 'ok'); li.className = 'new'; rows.prepend(li); if (rows.children.length > 3) { const last = rows.lastElementChild; last.classList.add('gone'); setTimeout(() => last.remove(), 520); }
    if (!drag) move(0, 0); await wait(2300); slip.className = 'slip torn'; scr.classList.remove('paid'); await wait(550); slip.className = 'slip'; n++; price(); set('idle'); busy = false; if (drag) drag.used = true; again(touched ? 9000 : 2600);
  }
  const again = ms => { clearTimeout(timer); if (seen && !still.matches) timer = setTimeout(() => { if (seen && !drag) pay(); }, ms); };
  card.addEventListener('pointerdown', e => { if (e.button || drag) return; drag = { id: e.pointerId, x: e.clientX - want[0], y: e.clientY - want[1], sx: e.clientX, sy: e.clientY, used: false, far: 0 }; card.setPointerCapture(e.pointerId); touched = true; hint.classList.add('used'); clearTimeout(timer); card.classList.add('held'); });
  card.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy)); const p = [e.clientX - drag.x, e.clientY - drag.y], r = reach(); move(...p); const near = Math.hypot(p[0] - r[0], p[1] - r[1]) < 190 * u(); if (!near) drag.used = false; if (near && !busy && !drag.used) { drag.used = true; pay(); } });
  const drop = e => { if (!drag || e.pointerId !== drag.id) return; card.dataset.moved = drag.far > 6 ? 1 : ''; drag = null; card.classList.remove('held'); move(0, 0); if (!busy) again(6000); }; card.addEventListener('pointerup', drop); card.addEventListener('pointercancel', drop);
  card.addEventListener('click', e => { if (e.detail && card.dataset.moved) return; touched = true; hint.classList.add('used'); pay(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && !busy) again(900); else clearTimeout(timer); }, { threshold: .45 }).observe(scr);
  [[102, 'REFUNDED', 'info'], [11.1, 'PARTIALLY_REFUNDED', 'info'], [2021, 'PENDING', 'warn']].forEach((r, i) => rows.children[i]?.replaceWith(row(...r))); price(); move(0, 0);
}

/* ---------- 2. light moves over the roll-neck ---------- */
{
  const man = $('man'), wear = $('wear'), stage = $('stage'); let p = [.5, .72], q = [...p], own = false, seen = true, power = 0, was = [9, 9];
  const g = wear.getContext('2d'), w = wear.width, h = wear.height, pic = src => { const i = new Image(); i.onload = () => { was = [9, 9]; }; i.src = src; return i; }, folds = pic('assets/folds.webp'), shape = pic('assets/wear.webp'), HUES = [[0, '#ff9fd0'], [.24, '#b9a0ff'], [.44, '#7ec8ff'], [.62, '#8cf3cf'], [.8, '#ffdf8a'], [1, '#ff9fd0']];
  const paint = () => {                                  // colour, times the folds, inside the light, inside the roll-neck
    if (!shape.naturalWidth || !folds.naturalWidth) return; const x = p[0] * w, y = p[1] * h, a = (100 + p[0] * 160 + p[1] * 90) * Math.PI / 180, dx = Math.sin(a) * w * .62, dy = -Math.cos(a) * h * .62, l = g.createLinearGradient(w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy), o = g.createRadialGradient(x, y, 0, x, y, h * .52); HUES.forEach(([k, c]) => l.addColorStop(k, c)); [[0, 1], [.34, 1], [.62, .66], [1, 0]].forEach(([k, v]) => o.addColorStop(k, `rgba(0,0,0,${v})`));
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = l; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.drawImage(folds, 0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.fillStyle = o; g.fillRect(0, 0, w, h); g.drawImage(shape, 0, 0, w, h); };
  if (!still.matches) {
    stage.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = man.getBoundingClientRect(); own = true; q = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; });
    stage.addEventListener('pointerleave', () => { own = false; }); new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) requestAnimationFrame(go); }).observe(stage); let last = 0, run = 0;
    const go = ms => { if (!seen || run === ms) return; run = ms; requestAnimationFrame(go); const dt = Math.min(.04, (ms - last) / 1000); last = ms; const t = ms / 1000; if (!own) q = [.5 + Math.sin(t * .62) * .42, .74 + Math.sin(t * .93) * .15]; const k = 1 - Math.exp(-dt * (own ? 9 : 2.5)); p = p.map((v, i) => v + (q[i] - v) * k); power += ((own ? 1 : .9) - power) * (1 - Math.exp(-dt * 1.6));
      if (Math.abs(p[0] - was[0]) + Math.abs(p[1] - was[1]) > .0012) { was = [...p]; paint(); } wear.style.opacity = power.toFixed(3); wear.style.transform = man.style.transform; };
  }
}

/* ---------- 3. the box of skills ---------- */
{
  const box = $('box'), list = $('skills'), items = [...list.children]; let live = false, wake = () => {};
  const load = () => new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const begin = async () => {
    if (live || still.matches) return; live = true; try { await Promise.all([load(), document.fonts.ready]); } catch { return; }          // without the library the skills stay as a plain list
    const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = window.Matter, engine = Engine.create({ enableSleeping: true }); engine.gravity.y = 1.15; let W = box.clientWidth, H = box.clientHeight, walls = [];
    const sizes = items.map(n => [n.offsetWidth, n.offsetHeight]); box.classList.add('live');
    const fence = () => { Composite.remove(engine.world, walls); const o = { isStatic: true, restitution: .3, friction: .6 }; walls = [Bodies.rectangle(W / 2, H + 60, W * 3, 120, o), Bodies.rectangle(-60, H / 2 - H, 120, H * 4, o), Bodies.rectangle(W + 60, H / 2 - H, 120, H * 4, o), Bodies.rectangle(W / 2, -H * 1.6, W * 3, 120, o)]; Composite.add(engine.world, walls); }; fence();
    const bodies = items.map((n, i) => { const [w, h] = sizes[i], round = n.classList.contains('ball'), x = clamp(W * (.12 + .76 * ((i * .382) % 1)), w / 2 + 8, W - w / 2 - 8), o = { restitution: .42, friction: .35, frictionAir: .012, density: .0012, angle: (Math.random() - .5) * .9, sleepThreshold: 50 }; const b = round ? Bodies.circle(x, -80 - i * 95, w / 2, o) : Bodies.rectangle(x, -80 - i * 95, w, h, { ...o, chamfer: { radius: h * .48 } }); n.style.marginLeft = -w / 2 + 'px'; n.style.marginTop = -h / 2 + 'px'; return b; }); Composite.add(engine.world, bodies);
    let grab = null, seen = false, on = false, last = 0;
    const point = e => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    items.forEach((n, i) => { n.addEventListener('pointerdown', e => { if (e.button || grab) return; e.preventDefault(); const b = bodies[i], p = point(e); Sleeping.set(b, false); const c = Math.cos(-b.angle), s = Math.sin(-b.angle), dx = p.x - b.position.x, dy = p.y - b.position.y; grab = { id: e.pointerId, n, c: Constraint.create({ pointA: p, bodyB: b, pointB: { x: dx, y: dy }, stiffness: .16, damping: .12, length: 0 }) }; Composite.add(engine.world, grab.c); n.setPointerCapture(e.pointerId); n.classList.add('held'); wake(); });
      n.addEventListener('pointermove', e => { if (grab?.id === e.pointerId) { const p = point(e); grab.c.pointA = { x: clamp(p.x, 0, W), y: clamp(p.y, -40, H) }; Sleeping.set(grab.c.bodyB, false); } });
      const end = e => { if (grab?.id !== e.pointerId) return; const b = grab.c.bodyB, s = Math.hypot(b.velocity.x, b.velocity.y); if (s > 38) Body.setVelocity(b, { x: b.velocity.x * 38 / s, y: b.velocity.y * 38 / s }); Composite.remove(engine.world, grab.c); grab.n.classList.remove('held'); grab = null; }; n.addEventListener('pointerup', end); n.addEventListener('pointercancel', end); });
    $('shake').onclick = () => { bodies.forEach(b => { Sleeping.set(b, false); Body.setVelocity(b, { x: (Math.random() - .5) * 26, y: -14 - Math.random() * 16 }); Body.setAngularVelocity(b, (Math.random() - .5) * .4); }); wake(); };
    const tick = ms => { if (!seen) { on = false; return; } requestAnimationFrame(tick); const steps = Math.min(3, Math.max(1, Math.round((ms - last) / 8.33))); last = ms; for (let k = 0; k < steps; k++) Engine.update(engine, 1000 / 120); bodies.forEach((b, i) => { if (b.position.y > H + 200 || b.position.x < -200 || b.position.x > W + 200) { Body.setPosition(b, { x: W / 2, y: 0 }); Body.setVelocity(b, { x: 0, y: 0 }); } items[i].style.transform = `translate(${b.position.x.toFixed(1)}px,${b.position.y.toFixed(1)}px) rotate(${b.angle.toFixed(4)}rad)`; }); };
    wake = () => { if (!on && seen) { on = true; last = performance.now(); requestAnimationFrame(tick); } }; new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(box);
    new ResizeObserver(() => { if (Math.abs(box.clientWidth - W) < 2 && Math.abs(box.clientHeight - H) < 2) return; W = box.clientWidth; H = box.clientHeight; fence(); bodies.forEach(b => { Sleeping.set(b, false); Body.setPosition(b, { x: clamp(b.position.x, 60, W - 60), y: Math.min(b.position.y, H - 60) }); }); wake(); }).observe(box);
  };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); begin(); } }, { rootMargin: '-15% 0px' }).observe(box);
}
})();

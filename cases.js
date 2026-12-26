/* Project pages. Each opens over the site and holds one small thing to play with. */
(() => {
'use strict';
const { cases } = window.SITE, ORDER = ['superpay', 'tawuniya', 'eand', 'tqnia', 'freelance'], still = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, cls, text, draft) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; if (draft) n.dataset.draft = ''; return n; };
const from = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };   // fixed markup only, never data

const DEMOS = {
  superpay: () => { const f = from('<figure class="shotframe"><img src="assets/superpay-dash.webp" alt="The SuperPay merchant dashboard: total sales, refunds and new customers for the day" width="1400" height="545"><figcaption>The real dashboard. To try the terminal, close this page and drag the card.</figcaption></figure>'); return f; },

  tawuniya: () => {
    const d = from(`<div class="phone"><div class="ph"><b>New claim</b><p class="q">What happened?</p><div class="pick" role="group" aria-label="What happened"><button type="button">Car</button><button type="button">Health</button><button type="button">Travel</button></div>
      <label class="slide"><span>Slide to send</span><input type="range" min="0" max="100" value="0" aria-label="Slide to send the claim" disabled></label>
      <ol class="track" hidden><li>Sent<small>We have everything we need.</small></li><li>In review<small>Nothing to do. We will message you.</small></li><li>Approved<small>The money is on its way.</small></li></ol><button type="button" class="redo" hidden>Start again</button></div></div>`);
    const b = [...d.querySelectorAll('.pick button')], r = d.querySelector('input'), s = d.querySelector('.slide'), o = d.querySelector('.track'), l = [...o.children], q = d.querySelector('.q'), t = d.querySelector('b'), redo = d.querySelector('.redo'); let ids = [];
    b.forEach(x => x.onclick = () => { b.forEach(y => y.setAttribute('aria-pressed', y === x)); r.disabled = false; s.classList.add('on'); });
    const send = () => { if (+r.value < 92) return; r.disabled = true; t.textContent = b.find(x => x.getAttribute('aria-pressed') === 'true').textContent + ' claim'; q.textContent = 'You can close the app now.'; d.querySelector('.pick').hidden = s.hidden = true; o.hidden = false; l.forEach((x, i) => ids.push(setTimeout(() => { x.classList.add('ok'); if (i === 2) redo.hidden = false; }, still.matches ? 0 : 250 + i * 1100))); };
    r.oninput = () => { s.style.setProperty('--p', r.value); send(); }; r.onpointerup = r.onpointercancel = () => { if (+r.value < 92) { r.value = 0; s.style.setProperty('--p', 0); } };
    redo.onclick = () => { ids.forEach(clearTimeout); ids = []; l.forEach(x => x.classList.remove('ok')); b.forEach(y => y.setAttribute('aria-pressed', false)); r.value = 0; s.style.setProperty('--p', 0); s.classList.remove('on'); t.textContent = 'New claim'; q.textContent = 'What happened?'; d.querySelector('.pick').hidden = s.hidden = false; o.hidden = redo.hidden = true; b[0].focus(); }; return d; },

  eand: () => {
    const d = from(`<div class="phone"><div class="ph"><b>Your plan</b><p class="q">Turn it until it feels right.</p><div class="dial"><div class="face2"><strong>20</strong><span>GB a month</span></div><i></i></div><input class="range" type="range" min="5" max="100" step="5" value="20" aria-label="Data in gigabytes a month">
      <div class="pick two" role="group" aria-label="Extras"><button type="button" aria-pressed="true">Calls</button><button type="button" aria-pressed="false">Roaming</button></div><button type="button" class="go"><span></span></button></div></div>`);
    const r = d.querySelector('.range'), dial = d.querySelector('.dial'), n = d.querySelector('strong'), g = d.querySelector('.go'), x = [...d.querySelectorAll('.pick button')]; let done;
    const draw = () => { const v = +r.value, price = 60 + v * 3 + (x[0].getAttribute('aria-pressed') === 'true' ? 40 : 0) + (x[1].getAttribute('aria-pressed') === 'true' ? 90 : 0); n.textContent = v; dial.style.setProperty('--a', (v - 5) / 95); clearTimeout(done); g.classList.remove('ok'); g.firstElementChild.textContent = `Switch for ${price} EGP`; r.setAttribute('aria-valuetext', v + ' gigabytes'); };
    r.oninput = draw; x.forEach(b => b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); draw(); }); g.onclick = () => { g.classList.add('ok'); g.firstElementChild.textContent = 'Done. It starts tonight.'; done = setTimeout(draw, 2600); };
    let held = null; const turn = e => { const q = dial.getBoundingClientRect(); let a = Math.atan2(e.clientY - q.top - q.height / 2, e.clientX - q.left - q.width / 2) * 180 / Math.PI - 135; a = (a + 720) % 360; if (a > 315) a = 0; const p = Math.min(1, a / 270); if (held.p != null && Math.abs(p - held.p) > .55) return; held.p = p; r.value = 5 + p * 95; draw(); };
    dial.onpointerdown = e => { held = { id: e.pointerId, p: null }; dial.setPointerCapture(e.pointerId); turn(e); }; dial.onpointermove = e => { if (held?.id === e.pointerId) turn(e); }; dial.onpointerup = dial.onpointercancel = () => { held = null; }; draw(); return d; },

  tqnia: () => {
    const d = from(`<div class="desk"><div class="dh"><b>Today</b><div class="pick" role="group" aria-label="Filter"><button type="button" aria-pressed="true">All</button><button type="button" aria-pressed="false">Late</button><button type="button" aria-pressed="false">Done</button></div></div><div class="bars" aria-hidden="true"></div><ul class="jobs"></ul><p class="left" aria-live="polite"></p></div>`);
    const J = [['Renew office licences', 'late'], ['New laptop for finance', 'open'], ['Reset two passwords', 'late'], ['Back up the mail server', 'open'], ['Check printer on floor two', 'open']].map(([t, s]) => ({ t, s, late: s === 'late' })), b = [...d.querySelectorAll('.pick button')], ul = d.querySelector('.jobs'), bars = d.querySelector('.bars'), left = d.querySelector('.left'); let f = 'All'; const H = [38, 62, 47, 80, 55, 91];
    H.concat(0).forEach(() => bars.append(el('i')));
    const draw = () => { ul.textContent = ''; J.filter(j => f === 'All' || (f === 'Late' ? j.s === 'late' : j.s === 'done')).forEach(j => { const li = el('li'), c = el('button', 'tick'); c.type = 'button'; c.setAttribute('aria-pressed', j.s === 'done'); c.setAttribute('aria-label', (j.s === 'done' ? 'Reopen: ' : 'Finish: ') + j.t); li.className = 's-' + j.s; li.append(c, el('span', '', j.t), el('em', '', j.s === 'done' ? 'Done' : j.late ? 'Late' : 'Open')); c.onclick = () => { j.s = j.s === 'done' ? (j.late ? 'late' : 'open') : 'done'; draw(); }; ul.append(li); }); if (!ul.children.length) ul.append(el('li', 'none', f === 'Late' ? 'Nothing is late. Go home.' : 'Nothing done yet. Tick one off.'));
      const k = J.filter(j => j.s === 'done').length; left.textContent = k === J.length ? 'All done.' : `${J.length - k} left today`; [...H, 12 + k * 17].forEach((v, i) => bars.children[i].style.setProperty('--v', v)); };
    b.forEach(x => x.onclick = () => { f = x.textContent; b.forEach(y => y.setAttribute('aria-pressed', y === x)); draw(); }); draw(); return d; },

  freelance: () => {
    const page = '<div class="site"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i><i class="s5"></i><i class="s6"></i><i class="s7"></i><i class="s8"></i></div>', d = from(`<div class="wipe"><div class="wire">${page}</div><div class="done2">${page}</div><i class="edge" aria-hidden="true"></i><input type="range" min="0" max="100" value="46" aria-label="Slide between wireframe and finished screen"></div>`), r = d.querySelector('input'), draw = () => d.style.setProperty('--w', r.value + '%'); r.oninput = draw; draw(); return d; },
};
const HINT = { tawuniya: 'Pick one, then slide to send.', eand: 'Turn the dial.', tqnia: 'Tick things off.', freelance: 'Slide from wireframe to finished.' };

const dlg = el('dialog', 'case'); dlg.setAttribute('aria-labelledby', 'case-title'); document.body.append(dlg); let open = null, back = null;
function fill(id) {
  const c = cases[id], next = ORDER[(ORDER.indexOf(id) + 1) % ORDER.length], top = el('div', 'ctop'), x = el('button', 'cx'), h = el('h2', '', c.name), body = el('div', 'cbody'), play = el('div', 'cplay'), txt = el('div', 'ctxt'); h.id = 'case-title'; h.tabIndex = -1;
  x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.append(from('<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>')); x.onclick = shut; top.append(h, x);
  const facts = el('ul', 'facts'); c.facts.forEach(f => facts.append(el('li', '', f))); play.append(DEMOS[id]()); if (HINT[id]) play.append(el('p', 'chint', HINT[id]), el('p', 'cnote', 'A sketch made for this page, with made-up numbers.'));
  txt.append(facts, el('p', 'cintro', c.intro)); c.steps.forEach(([t, p]) => { const s = el('section'); s.append(el('h3', '', t, 1), el('p', '', p, 1)); txt.append(s); }); txt.append(el('p', 'cend', c.end, 1)); body.append(play, txt);
  const n = el('button', 'cnext'); n.type = 'button'; n.append(el('span', '', 'Next'), el('em', '', cases[next].name)); n.onclick = () => { location.replace('#case-' + next); }; dlg.replaceChildren(top, body, n); dlg.scrollTop = 0; dlg.dataset.case = id;
}
const shut = () => { if (back) history.back(); else { history.replaceState(null, '', location.pathname + location.search); sync(); } };
function sync() {
  const id = location.hash.startsWith('#case-') ? location.hash.slice(6) : null; if (id && cases[id]) { const was = open; fill(id); open = id; if (!dlg.open) dlg.showModal(); document.documentElement.classList.add('reading'); dlg.querySelector('h2').focus({ preventScroll: true }); if (was && !still.matches) dlg.querySelector('.cbody').animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  else if (open) { const id = open; open = back = null; dlg.close(); document.documentElement.classList.remove('reading'); document.querySelector(`[data-case="${id}"].open`)?.focus({ preventScroll: true }); }
}
dlg.addEventListener('cancel', e => { e.preventDefault(); shut(); }); dlg.addEventListener('close', () => { if (open && !dlg.open) shut(); }); addEventListener('hashchange', sync);
document.querySelectorAll('.open[data-case]').forEach(b => b.addEventListener('click', () => { back = true; }));
sync();
})();

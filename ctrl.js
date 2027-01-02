// How the player steers and fights: three ways to play with fingers, buttons that can be moved about, and keys that can be changed.
const Layers = [];                                         // what is open on top of everything else; the last one closes first, also with the back button
const ACTS = { left: 'เลี้ยวซ้าย', right: 'เลี้ยวขวา', up: 'กระโดด', down: 'มุด', dodge: 'พุ่งหลบ', hit: 'โจมตี', a: 'อาวุธช่อง 1', b: 'อาวุธช่อง 2', nos: 'ไนตรัส', form: 'แปลงร่าง / ไม้ตาย', look: 'มองหลัง', pause: 'หยุดพัก' };
const fingers = () => matchMedia('(pointer:coarse)').matches || /[?&]touch\b/.test(location.search), tallNow = () => innerHeight > innerWidth;

// ---- keys ------------------------------------------------------------------------------------------------------------------
const KEYS0 = { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], dodge: ['ShiftLeft', ''], hit: ['KeyF', 'Enter'], a: ['KeyJ', ''], b: ['KeyK', ''], nos: ['KeyN', ''], form: ['Space', ''], look: ['KeyC', ''], pause: ['KeyP', ''] };
let binds = Object.fromEntries(Object.entries(KEYS0).map(([k, v]) => [k, [...(store.get('keys1', {})[k] || v)]]));
function bindKeys() { for (const c in KEYS) delete KEYS[c]; for (const k in binds) for (const c of binds[k]) if (c) KEYS[c] = k; for (const [id, k] of [['b0', 'a'], ['b1', 'b'], ['bT', 'form'], ['bN', 'nos'], ['cH', 'hit'], ['cG', 'dodge'], ['cU', 'up'], ['cD', 'down']]) $(id).querySelector('kbd').textContent = keyName(binds[k].find(c => c)); paintRules(); }
const KEYN = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Space', ShiftLeft: 'Shift ซ้าย', ShiftRight: 'Shift ขวา', ControlLeft: 'Ctrl ซ้าย', ControlRight: 'Ctrl ขวา', AltLeft: 'Alt ซ้าย', AltRight: 'Alt ขวา', Enter: 'Enter', Backspace: 'Backspace', Tab: 'Tab', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`' };
const keyName = c => !c ? '' : KEYN[c] || c.replace(/^Key|^Digit/, '').replace('Numpad', 'Num ');

// ---- where each button stands ------------------------------------------------------------------------------------------------
// x from the left edge, or from the right when below zero; y from the bottom, or from the top when below zero; then the size. `h` is put away.
const PADS = { cL: 'left', cR: 'right', stick: 'stick', cU: 'up', cD: 'down', cG: 'dodge', cH: 'hit', bT: 'form', bN: 'nos', b0: 'a', b1: 'b', bL: 'look' }, PADN = { ...ACTS, stick: 'จอยเลี้ยว' };
const RIGHT = { cH: [-60, 60, 92], cU: [-58, 152, 78], cD: [-148, 46, 72], cG: [-140, 120, 64], bN: [-230, 50, 76], b0: [-130, 196, 70], b1: [-54, 226, 60], bL: [-30, -84, 48] }, TALLR = { cH: [-58, 62, 88], cU: [-56, 156, 78], cD: [-138, 108, 66], cG: [-132, 184, 62], b0: [-54, 242, 68], b1: [-128, 260, 58], bL: [-30, -150, 46] };
const off = L => Object.fromEntries(Object.entries(L).map(([k, v]) => [k, [...v, 1]]));
const LAY = {
  full: { L: { cL: [56, 58, 92], cR: [156, 58, 92], bT: [58, 156, 80], ...RIGHT, ...off({ stick: [96, 94, 148] }) }, P: { cL: [54, 62, 86], cR: [146, 62, 86], bT: [54, 158, 80], bN: [144, 152, 72], ...TALLR, ...off({ stick: [88, 90, 136] }) } },
  stick: { L: { stick: [98, 96, 152], bT: [220, 52, 80], ...RIGHT, bN: [-234, 50, 76], ...off({ cL: [56, 200, 76], cR: [146, 200, 76] }) }, P: { stick: [90, 92, 140], bT: [54, 214, 78], bN: [140, 206, 70], ...TALLR, ...off({ cL: [54, 300, 76], cR: [144, 300, 76] }) } },
  swipe: { L: { bT: [60, 62, 98], b0: [-64, 60, 100], b1: [-168, 50, 76], bN: [-62, 168, 86], bL: [-30, -84, 48], ...off({ stick: [96, 190, 130], cL: [56, 180, 76], cR: [146, 180, 76], cU: [-150, 150, 70], cD: [-230, 110, 66], cG: [-230, 190, 62], cH: [-262, 46, 76] }) }, P: { bT: [60, 64, 98], b0: [-64, 62, 100], b1: [-164, 52, 74], bN: [-62, 170, 84], bL: [-30, -150, 46], ...off({ stick: [88, 230, 130], cL: [54, 200, 74], cR: [140, 200, 74], cU: [-150, 150, 70], cD: [-54, 270, 66], cG: [-134, 236, 60], cH: [-210, 130, 70] }) } },
  keys: { L: { bT: [66, 66, 88], cH: [-62, 60, 88], b0: [-160, 54, 76], b1: [-62, 158, 68], bN: [-244, 54, 76], bL: [-30, -84, 48], ...off({ cU: [-146, 150, 66], cD: [-220, 142, 66], cG: [-54, 236, 60], cL: [56, 180, 76], cR: [146, 180, 76], stick: [96, 190, 130] }) } }
};
LAY.keys.P = LAY.keys.L;
const fresh3 = () => ({ cur: 0, sets: [0, 1, 2].map(() => ({ mode: 'full', lay: {} })) }); let CTL = store.get('ctl', null); if (!CTL?.sets || CTL.sets.length !== 3) CTL = fresh3();
const ctlSet = () => CTL.sets[CTL.cur], ctlMode = () => fingers() ? ctlSet().mode : 'keys', layKey = () => ctlMode() + '-' + (tallNow() ? 'P' : 'L'), ctlSave = () => store.set('ctl', CTL);
const spotFor = id => { const d = LAY[ctlMode()][tallNow() ? 'P' : 'L'][id] || [-100, 100, 60, 1]; return { x: d[0], y: d[1], s: d[2], h: d[3] || 0, o: 1, ...ctlSet().lay[layKey()]?.[id] }; };
const change = (id, o) => { const L = ctlSet().lay[layKey()] ||= {}; L[id] = { ...L[id], ...o }; ctlSave(); ctlPlace(id); };
let unit = 1; const px = (v, a, b) => v < 0 ? `${b}:calc(var(--${b[0]}) - ${{ r: 16, t: 12 }[b[0]]}px + ${(-v * unit).toFixed(1)}px);${a}:auto` : `${a}:calc(var(--${a[0]}) - ${{ l: 16, b: 14 }[a[0]]}px + ${(v * unit).toFixed(1)}px);${b}:auto`;
function ctlPlace(one) {
  unit = clamp(Math.min(innerWidth, innerHeight) / 390, .8, 1.3); const b = document.body; b.style.setProperty('--u', unit); b.dataset.ctl = ctlMode();
  for (const id in PADS) { if (one && id !== one) continue; const q = spotFor(id), e = $(id); e.style.cssText = `${px(q.x, 'left', 'right')};${px(q.y, 'bottom', 'top')};--s:${(q.s * unit).toFixed(1)}px;--o:${q.o};translate:${q.x < 0 ? '' : '-'}50% ${q.y < 0 ? '-' : ''}50%`; e.classList.toggle('away', !!q.h); }
  if (me) { for (const id in PADS) $(id).p = -1; }
}

// ---- what to tell the player to do, in the words of the way they play ---------------------------------------------------------
function howTo(k) {
  const m = ctlMode(); if (m === 'keys') { if (k === 'steer') return `กด ${keyName(binds.left.find(c => c))} หรือ ${keyName(binds.right.find(c => c))} ค้าง `; if (k === 'a') return `กด ${keyName(binds.a.find(c => c))} หรือ ${keyName(binds.b.find(c => c))} `; return `กด ${keyName(binds[k].find(c => c))} `; }
  if (m === 'swipe') { const s = { steer: 'ลากซ้ายขวา', up: 'ปัดขึ้น', down: 'ปัดลง', hit: 'แตะจอ', dodge: 'ปัดเร็วๆ ไปด้านข้าง' }[k]; if (s) return s; }
  return { steer: m === 'stick' ? 'โยกจอยซ้ายขวา' : 'กดลูกศรค้าง', up: 'กดปุ่มกระโดด', down: 'กดปุ่มมุด', hit: 'กดปุ่มโจมตี', dodge: 'กดปุ่มพุ่งหลบ', a: 'กดปุ่มอาวุธ', b: 'กดปุ่มอาวุธ', nos: 'กดปุ่มไนตรัส', form: 'กดปุ่มแปลงร่าง', look: 'กดปุ่มมองหลังค้าง' }[k];
}

// ---- fingers on the buttons ---------------------------------------------------------------------------------------------------
// One press of the dodge button goes where the car is being steered; with no steering it goes away from danger, or towards the roomier side.
function quickDodge() {
  if (state !== 'race' || !me) return; const k = (held2.right - held2.left + (held2.stick || 0)) * (lookB ? -1 : 1); let d = Math.abs(k) > .15 ? Math.sign(k) : 0;
  if (!d) { const m = edgeOf(me), t = threats.filter(t => !t.wide && t.t < 1.6 && Math.abs(t.x - me.x) < 4).sort((a, b) => a.t - b.t)[0]; d = t && Math.abs(t.x - me.x) > .3 ? -Math.sign(t.x - me.x) : me.x > 0 ? -1 : 1; if (Math.abs(me.x + d * 4) > m) d = -d; } dodge(me, d);
}
let padHint = 0; function padTap() { if (state === 'count') { me.rev = clock; return; } if (++padHint === 4 && !profile.seen.padHint) { profile.seen.padHint = 1; save(); pop('ชอบปัดจอมากกว่า เปลี่ยนได้ในตั้งค่า'); } }
const zap = e => { e.classList.add('dn'); const z = e.querySelector('.zap'); if (z) { z.classList.remove('on'); void z.offsetWidth; z.classList.add('on'); } buzz(9); };
const steerF = new Map(); let stickF = null; const mid = id => { const b = $(id).getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
function steerSum() { const v = [...steerF.values()], l = v.includes('cL'), r = v.includes('cR'); if (held2.left !== +l) held2.left = +l; if (held2.right !== +r) held2.right = +r; $('cL').classList.toggle('dn', l); $('cR').classList.toggle('dn', r); }
function ctlFree() { steerF.clear(); stickF = null; held2.left = held2.right = held2.stick = 0; for (const e of document.querySelectorAll('.cb.dn')) e.classList.remove('dn'); stickShow(0, 0); }
const stickShow = (x, y) => { const k = $('stick').querySelector('.knob'); k.style.transform = `translate(${x}px,${y}px)`; };
for (const id of ['cL', 'cR']) {
  const e = $(id), k = id === 'cL' ? 'left' : 'right';
  e.addEventListener('pointerdown', ev => { if (editing()) return; ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch {} steerF.set(ev.pointerId, id); zap(e); steerSum(); if (state === 'count') me.rev = clock; const t = performance.now(); if (t - (tapped[id] || 0) < 260) { tapped[id] = 0; act(k); } else tapped[id] = t; });
  // the thumb may slide from one arrow to the other without being lifted
  e.addEventListener('pointermove', ev => { if (!steerF.has(ev.pointerId)) return; const a = mid('cL'), b = mid('cR'), d = ([x, y]) => Math.hypot(x - ev.clientX, y - ev.clientY), to = $('cR').classList.contains('away') ? 'cL' : $('cL').classList.contains('away') ? 'cR' : d(a) < d(b) ? 'cL' : 'cR'; if (steerF.get(ev.pointerId) !== to) { steerF.set(ev.pointerId, to); buzz(6); steerSum(); } });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, ev => { if (steerF.delete(ev.pointerId)) steerSum(); });
}
{ const e = $('stick'), move = ev => { const [cx, cy] = stickF.c, R = e.offsetWidth * .3, dx = ev.clientX - cx, dy = ev.clientY - cy, d = Math.hypot(dx, dy), k = d > R ? R / d : 1, v = clamp(dx / R, -1, 1), a = Math.abs(v); stickShow(dx * k, dy * k); held2.stick = a < .14 ? 0 : Math.sign(v) * ((a - .14) / .86) ** 1.25; };
  e.addEventListener('pointerdown', ev => { if (editing()) return; ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch {} stickF = { id: ev.pointerId, c: mid('stick') }; if (state === 'count') me.rev = clock; zap(e); move(ev); });
  e.addEventListener('pointermove', ev => { if (stickF?.id === ev.pointerId) move(ev); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, ev => { if (stickF?.id !== ev.pointerId) return; stickF = null; held2.stick = 0; e.classList.remove('dn'); stickShow(0, 0); }); }
for (const [id, k] of [['cU', 'up'], ['cD', 'down'], ['cG', 'dodge'], ['cH', 'hit']]) $(id).addEventListener('pointerdown', ev => { if (editing()) return; ev.preventDefault(); try { $(id).setPointerCapture(ev.pointerId); } catch {} if (k === 'hit' && me.wind) holdF = true; else if (k === 'dodge') { if (state === 'count') me.rev = clock; quickDodge(); } else act(k); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) $('cH').addEventListener(n, () => holdF = false);
for (const id of ['cU', 'cD', 'cG', 'cH', 'bL', 'bT', 'bN', 'b0', 'b1']) { const e = $(id); e.addEventListener('pointerdown', () => { if (!editing()) zap(e); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture']) e.addEventListener(n, () => e.classList.remove('dn')); }

// ---- what the buttons show during a race: cooling down, ready, the picture of the move ---------------------------------------
const SWORD = 'M42 4 20 26l-4-4L36 4zM12 24l12 12-4 4-4-4-8 8-4-4 8-8-4-4z', setP = (id, v) => { const e = $(id), n = Math.round(clamp(v, 0, 1) * 25) * 4; if (e.p !== n) { e.p = n; e.style.setProperty('--p', n); e.classList.toggle('cool', n < 100); } };
let hitKey = '', homeT = 0; function ctlHud() {
  const r = me; setP('cG', 1 - r.dodgeCd / .62); setP('cD', 1 - r.slide / .68); setP('cH', r.trick ? r.trick.t / r.trick.len : 1 - r.rushCd / .3);
  const key = r.wind ? 'w' : r.robotT > 0 ? 's' : r.id; if (key !== hitKey) { hitKey = key; const T = TRICKS[r.id]; $('cH').querySelector('.ic').innerHTML = svg(key === 's' ? SWORD : T.i); $('cH').querySelector('.lb').textContent = key === 'w' ? 'กดค้าง' : key === 's' ? 'ฟัน' : 'โจมตี'; $('cH').classList.toggle('call', key === 'w'); }
  if (clock - homeT > .08) { homeT = clock; const h = r.air && r.h > 1 && !r.grind && !r.home && !!target(r), e = $('cU'); if (e.hot !== h) { e.hot = h; e.classList.toggle('call', h); e.querySelector('.lb').textContent = h ? 'พุ่งชน' : 'กระโดด'; } }
}

// ---- moving the buttons about -------------------------------------------------------------------------------------------------
let ED = null; const editing = () => !!ED;
const panel = document.createElement('section'); panel.id = 'ed'; panel.hidden = true; panel.setAttribute('aria-label', 'จัดปุ่มเอง'); document.body.append(panel);
panel.innerHTML = `<div id="edTop"><h2>จัดปุ่มเอง</h2><button id="edFold" aria-label="ย่อแผงนี้"><svg viewBox="0 0 24 24"><path d="M4 9l3-3 5 5 5-5 3 3-8 8z"/></svg></button></div><div id="edIn"><div class="edR"><div id="edSets" class="seg3" role="group" aria-label="ชุดปุ่ม"></div></div><div class="edR"><div id="edMode" class="seg3" role="group" aria-label="แบบปุ่ม"></div></div>
<p id="edTip">ลากปุ่มไปวางตรงที่ถนัด แตะปุ่มเพื่อปรับขนาด</p><div id="edOne" hidden><div class="edR"><b id="edName"></b><button id="edHide"></button></div><label>ขนาด<input id="edS" type="range" min="44" max="170"></label><label>ความเข้ม<input id="edO" type="range" min="25" max="100"></label></div>
<div class="edR edEnd"><button id="edFlip">สลับซ้ายขวา</button><button id="edReset">คืนค่าเดิม</button><button id="edDone" class="main">เสร็จแล้ว</button></div></div>`;
const seg = (box, L, now, f) => box.replaceChildren(...L.map(([v, n]) => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', v === now); b.onclick = () => f(v); return b; })), MODES = [['full', 'ปุ่มครบ'], ['stick', 'จอย'], ['swipe', 'ปัดจอ']];
const setMode = m => { ctlSet().mode = m; ctlSave(); ctlPlace(); ctlPaint(); if (ED) { ED.id = null; ED.undo = null; paintEd(); } };
// two buttons on top of each other would be pressed by mistake: both are marked
function overlaps() { const L = Object.keys(PADS).filter(id => !$(id).classList.contains('away')).map(id => { const [x, y] = mid(id); return { id, x, y, r: $(id).offsetWidth / 2 }; }); for (const a of L) $(a.id).classList.toggle('bad', L.some(b => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < (a.r + b.r) * .84)); return L; }
function paintEd() {
  const q = ED.id && spotFor(ED.id); for (const id in PADS) $(id).classList.toggle('pick', id === ED.id); seg($('edSets'), [0, 1, 2].map(i => [i, 'ชุด ' + (i + 1)]), CTL.cur, i => { CTL.cur = i; ctlSave(); ED.id = null; ED.undo = null; ctlPlace(); ctlPaint(); paintEd(); });
  $('edMode').parentNode.hidden = ctlMode() === 'keys'; seg($('edMode'), MODES, ctlMode(), setMode); $('edOne').hidden = !q; $('edTip').hidden = !!q; if (q) { $('edName').textContent = PADN[PADS[ED.id]]; $('edS').value = q.s; $('edO').value = q.o * 100; $('edHide').textContent = q.h ? 'แสดงปุ่มนี้' : 'ซ่อนปุ่มนี้'; }
  $('edReset').textContent = ED.undo ? 'เลิกทำ' : 'คืนค่าเดิม'; overlaps();
}
function openEdit() {
  if (ED) return; ED = { id: null, hud: $('hud').hidden, drag: null }; if (!me) { ED = null; return; } $('hud').hidden = false; document.body.classList.add('edit'); document.body.classList.toggle('editM', state === 'menu'); panel.hidden = false; panel.classList.remove('fold'); panel.dataset.at = ''; hitKey = ''; ctlHud(); paintItems(); ctlPlace(); paintEd(); Layers.push(closeEdit); syncBack(); $('edDone').focus({ preventScroll: true });
}
function closeEdit() { if (!ED) return; $('hud').hidden = ED.hud; ED = null; panel.hidden = true; document.body.classList.remove('edit', 'editM'); paintItems(); for (const id in PADS) $(id).classList.remove('pick', 'bad'); Layers.splice(Layers.indexOf(closeEdit), 1); syncBack(); ctlPaint(); }
{ const H = $('hud'); let D = null;
  H.addEventListener('pointerdown', e => { if (!ED) return; e.preventDefault(); e.stopPropagation(); const b = e.target.closest('.cb'); if (!b) { ED.id = null; panel.dataset.at = ''; paintEd(); return; } ED.id = b.id; ED.undo = null; const [x, y] = mid(b.id); D = { p: e.pointerId, dx: e.clientX - x, dy: e.clientY - y, go: false, x: e.clientX, y: e.clientY }; try { H.setPointerCapture(e.pointerId); } catch {} paintEd(); buzz(8); }, true);
  H.addEventListener('pointermove', e => { if (!ED || !D || D.p !== e.pointerId) return; e.stopPropagation(); if (!D.go && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 6) return; D.go = true; panel.classList.add('thin'); moveTo2(ED.id, e.clientX - D.dx, e.clientY - D.dy); overlaps(); }, true);
  for (const n of ['pointerup', 'pointercancel']) H.addEventListener(n, e => { if (!ED || !D) return; e.stopPropagation(); D = null; panel.classList.remove('thin'); clearOf(ED.id); }, true); }
// the panel steps aside when the chosen button lies under it
function clearOf(id) { const a = $(id).getBoundingClientRect(), hit = () => { const b = panel.getBoundingClientRect(); return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); }; if (!hit()) return; let best = [1e9, '']; for (const s of ['', 'T', 'L', 'R', 'B']) { panel.dataset.at = s; const v = hit(); if (v < best[0] - 1) best = [v, s]; } panel.dataset.at = best[1]; }
// a place on the glass, kept as a distance from the nearest edges, so that it also fits another phone
function moveTo2(id, x, y) {
  const r = $(id).offsetWidth / 2, c = getComputedStyle($('edge')), I = { l: parseFloat(c.paddingLeft) - 16, r: parseFloat(c.paddingRight) - 16, t: parseFloat(c.paddingTop) - 12, b: parseFloat(c.paddingBottom) - 14 }, W = innerWidth, H = innerHeight; x = clamp(x, r + 2, W - r - 2); y = clamp(y, r + 2, H - r - 2);
  change(id, { x: Math.round(x < W / 2 ? Math.max(1, (x - I.l) / unit) : -Math.max(1, (W - x - I.r) / unit)), y: Math.round(y > H / 2 ? Math.max(1, (H - y - I.b) / unit) : -Math.max(1, (y - I.t) / unit)) });
}
{ const d = document.createElement('div'); d.id = 'edge'; document.body.append(d); }
$('edS').oninput = e => { change(ED.id, { s: +e.target.value }); const [x, y] = mid(ED.id); moveTo2(ED.id, x, y); overlaps(); }; $('edO').oninput = e => change(ED.id, { o: e.target.value / 100 });
$('edHide').onclick = () => { change(ED.id, { h: spotFor(ED.id).h ? 0 : 1 }); paintEd(); }; $('edDone').onclick = () => closeEdit(); $('edFold').onclick = () => panel.classList.toggle('fold');
$('edFlip').onclick = () => { const was = Object.fromEntries(Object.keys(PADS).map(id => [id, spotFor(id)])); for (const id in PADS) { const from = { cL: 'cR', cR: 'cL' }[id] || id; change(id, { x: -was[from].x, y: was[from].y, s: was[from].s }); } ED.undo = null; paintEd(); };
$('edReset').onclick = () => { const k = layKey(), S = ctlSet(); if (ED.undo) { S.lay[k] = ED.undo; ED.undo = null; } else { const was = S.lay[k]; delete S.lay[k]; ED.undo = was || null; } ED.id = null; ctlSave(); ctlPlace(); paintEd(); };

// ---- changing keys --------------------------------------------------------------------------------------------------------------
const keyBox = document.createElement('section'); keyBox.id = 'kb'; keyBox.className = 'over'; keyBox.hidden = true; keyBox.setAttribute('role', 'dialog'); keyBox.setAttribute('aria-modal', 'true'); keyBox.setAttribute('aria-label', 'ปุ่มคีย์บอร์ด'); document.body.append(keyBox);
keyBox.innerHTML = '<div class="box"><h2>ปุ่มคีย์บอร์ด</h2><p id="kbTip" role="status"></p><div id="kbL"></div><div class="row"><button id="kbReset">คืนค่าเดิม</button><button id="kbDone" class="on">เสร็จแล้ว</button></div></div>'; let wait = null;
function paintKeys(say = '') { $('kbTip').textContent = wait ? `กดปุ่มที่จะใช้กับ “${ACTS[wait[0]]}” หรือกด Esc เพื่อยกเลิก` : say || 'คลิกช่องที่จะเปลี่ยน แต่ละท่าตั้งได้ 2 ปุ่ม'; $('kbL').replaceChildren(...Object.keys(ACTS).map(k => { const d = document.createElement('div'); d.innerHTML = `<span>${ACTS[k]}</span>`; for (const i of [0, 1]) { const b = document.createElement('button'), on = wait && wait[0] === k && wait[1] === i; b.textContent = on ? 'กดปุ่ม…' : keyName(binds[k][i]) || 'ว่าง'; b.className = on ? 'on' : binds[k][i] ? '' : 'no'; b.setAttribute('aria-label', `${ACTS[k]} ปุ่มที่ ${i + 1}: ${b.textContent}`); b.onclick = () => { wait = [k, i]; paintKeys(); }; d.append(b); } return d; })); }
function openKeys() { wait = null; paintKeys(); keyBox.hidden = false; Layers.push(closeKeys); syncBack(); $('kbDone').focus({ preventScroll: true }); } function closeKeys() { if (wait) { wait = null; paintKeys(); return; } keyBox.hidden = true; Layers.splice(Layers.indexOf(closeKeys), 1); syncBack(); }
addEventListener('keydown', e => {
  if (!wait || keyBox.hidden) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.code === 'Escape') { wait = null; paintKeys(); return; } if (!e.code || /^(Meta|F\d|OS)/.test(e.code)) return; const [k, i] = wait, old = binds[k][i]; let say = '';
  // a key does one thing: whoever had it gets the one that was freed
  for (const o in binds) for (const j of [0, 1]) if (binds[o][j] === e.code && !(o === k && j === i)) { binds[o][j] = o === k ? '' : old; if (o !== k) say = binds[o].some(c => c) ? `สลับปุ่มกับ “${ACTS[o]}” ให้แล้ว` : `“${ACTS[o]}” ยังไม่มีปุ่ม`; }
  binds[k][i] = e.code; wait = null; store.set('keys1', binds); bindKeys(); paintKeys(say);
}, true);
$('kbDone').onclick = () => { wait = null; closeKeys(); }; $('kbReset').onclick = () => { binds = Object.fromEntries(Object.entries(KEYS0).map(([k, v]) => [k, [...v]])); wait = null; store.set('keys1', binds); bindKeys(); paintKeys('คืนค่าเดิมแล้ว'); };

// ---- in the settings -----------------------------------------------------------------------------------------------------------
function ctlPaint() { const t = fingers(); $('ctlPick').hidden = !t; $('ctlKeys').hidden = t && !matchMedia('(any-pointer:fine)').matches; if (t) seg($('ctlPick'), MODES, ctlMode(), setMode); paintRules(); }
$('ctlEdit').onclick = $('ctlEdit2').onclick = openEdit; $('ctlKeys').onclick = openKeys;

// Asked once, before the first race with the new buttons: three pictures, one tap.
const ICONS = { full: '<i style="left:7%;bottom:10%"></i><i style="left:24%;bottom:10%"></i><i class="r" style="right:6%;bottom:9%;--z:1.25"></i><i class="r" style="right:7%;bottom:44%"></i><i class="r" style="right:25%;bottom:8%"></i><i class="r" style="right:25%;bottom:38%;--z:.8"></i>', stick: '<i style="left:7%;bottom:9%;--z:1.9"></i><i class="k" style="left:16%;bottom:22%"></i><i class="r" style="right:6%;bottom:9%;--z:1.25"></i><i class="r" style="right:7%;bottom:44%"></i><i class="r" style="right:25%;bottom:8%"></i>', swipe: '<u>↑</u><u>↓</u><b>↔</b><i class="r" style="right:6%;bottom:9%"></i><i style="left:7%;bottom:9%"></i>' };
const askStyle = () => new Promise(ok => {
  if (!fingers() || store.get('ctlAsked', 0)) return ok(true); const s = document.createElement('section'); s.id = 'ask'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'เลือกแบบปุ่ม'); s.innerHTML = '<h2>อยากบังคับแบบไหน</h2><p>เปลี่ยนและจัดปุ่มเองได้ตลอดในตั้งค่า</p><div></div>'; const end = v => { s.remove(); Layers.splice(Layers.indexOf(no), 1); syncBack(); ok(v); }, no = () => end(false);
  s.lastChild.append(...[['full', 'ปุ่มครบ', 'ลูกศรเลี้ยว และปุ่มของทุกท่า'], ['stick', 'จอย', 'เลี้ยวมากน้อยตามที่โยก'], ['swipe', 'ปัดจอ', 'ลากและปัดเหมือนเดิม']].map(([m, n, d]) => { const b = document.createElement('button'); b.innerHTML = `<span class="ph">${ICONS[m]}</span><b>${n}</b><small>${d}</small>`; b.onclick = () => { store.set('ctlAsked', 1); setMode(m); beep(900, 500, .05, .07, 'square'); end(true); }; return b; })); document.body.append(s); Layers.push(no); syncBack();
});
bindKeys(); ctlPlace(); addEventListener('resize', () => { ctlFree(); ctlPlace(); if (ED) paintEd(); });

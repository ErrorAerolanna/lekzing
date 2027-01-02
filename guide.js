// What the things on the road are for: cards before a race, name tags on the road, a book to look them up in, and a practice road.
// Pictures are taken from the game's own shapes while it runs, so they change by themselves when a shape does.
let practice = false; const GUIDED = new Set(['box', 'pad', 'spring', 'rail', 'hoop', 'wet']);
const ITEMS = {
  box: { g: 0, n: 'กล่องอาวุธ', u: 'สุ่มอาวุธของรถคันที่ขับ ถือได้ 2 ชิ้น', h: () => `ขับชนกล่อง แล้ว${howTo('a')}ตอนที่อยากใช้`, c: 0x8fe8ff, m: [['itembox', 0], ['lid', 0], ['mark', .75]] },
  pen: { g: 0, n: 'จรวดดินสอ', u: 'พุ่งไล่คันหน้าเองทันทีที่เก็บ', h: () => 'เก็บตอนมีคู่แข่งอยู่ข้างหน้า ถ้าไม่มีใครจะได้พลังแทน', m: [['h_pen', 0]], r: [0, .9, -.5] },
  mag: { g: 0, n: 'แม่เหล็กดูด', u: 'ดึงคันหน้าเข้ามาให้ฟัน 2.4 วินาที', h: () => 'เก็บแล้วขับให้ตรงแนวกับคันหน้า พอเข้ามาใกล้รถจะฟันให้เอง', m: [['magnet', 0]] },
  rub: { g: 0, n: 'ยางลบยักษ์', u: 'กันการโจมตีหรือการชนได้ 1 ครั้ง', h: () => 'ลอยรอบรถ 14 วินาที เก็บไว้ก่อนเข้าไปสู้', m: [['h_rub', 0]], r: [.3, .7, 0] },
  glu: { g: 0, n: 'กาวหก', u: 'ทิ้งกองกาวไว้ข้างหลัง ใครเหยียบจะติดหนึบ', h: () => 'เก็บตอนมีคันไล่ตามหลังมา', m: [['h_glu', 0]] },
  tower: { g: 0, n: 'ขวดซอสริมทาง', u: 'ล้มขวางถนนใส่คันข้างหลัง', h: () => 'ไต่ขอบถนนไปเฉี่ยวขวดให้ล้ม', c: 0xff5a4a, m: [['h_bottle', 0]] },
  nos: { g: 1, n: 'ถังไนตรัส', u: 'เติมไนตรัส 40%', h: () => `${howTo('nos')}ค้างเพื่อพุ่ง ปล่อยแล้วส่วนที่เหลือยังอยู่`, m: [['h_nos', 0]] },
  bat: { g: 1, n: 'ถ่านไฟฉาย', u: 'พุ่งเร็วสุดทันที', h: () => 'เก็บแล้วพุ่งเอง 2.6 วินาที เล็งทางโล่งไว้', m: [['h_bat', 0]] },
  spg: { g: 1, n: 'ลานไขสปริง', u: 'ไขลานแล้วดีดรถพุ่งไปข้างหน้า', h: () => `เก็บแล้ว${howTo('hit')}ค้างจนเต็ม แล้วปล่อย`, m: [['h_spg', 0]], r: [.2, 2.5, 0] },
  pad: { g: 1, n: 'แถบเร่ง', u: 'เร่งเร็วขึ้นทันที และเติมไนตรัส 15%', h: () => 'ขับทับตอนล้ออยู่บนพื้น', c: 0xffa21a, m: [['pad', 0]] },
  wet: { g: 1, n: 'ทางน้ำไหล', u: 'เร็วขึ้น แต่ลื่นและเลี้ยวช้าลง', h: () => 'เข้าแบบตรงๆ อย่าหักเลี้ยวแรง', c: 0x7fd8ff, m: [['flow', 0, [1, 1, 7]]] },
  cel: { g: 2, n: 'เติมเกจ', u: 'เกจแปลงร่างเพิ่มเกือบครึ่งขีด', h: () => `เกจเต็มขีดแล้ว${howTo('form')}`, m: [['cell', 0]] },
  ...Object.fromEntries(KINDS.map(k => [k, { g: 2, n: GEAR[k].n, u: GEAR[k].w, h: () => 'เก็บชิ้นส่วนครบ 3 แบบ จะเป็นร่างเต็มสูบ 8 วินาที โดนชนแล้วหลุดได้', c: MINT, m: [['p_' + k, 0]], r: [.15, .6, 0] }])),
  spring: { g: 3, n: 'สปริงดีด', u: 'ดีดรถขึ้นฟ้า ไปหารางหรือห่วง', h: () => 'ขับทับ แล้วคุมรถกลางอากาศ', c: 0xff9a4a, m: [['spring', 0]], r: [0, 2.6, 0] },
  rail: { g: 3, n: 'รางไถ', u: 'ไถไปเร็วๆ ได้พลังตลอดทาง', h: () => 'โดดขึ้นให้ตรงราง รถจะเกาะเอง', c: 0xffd23a, m: [['grindr', 0]], r: [0, .7, 0] },
  hoop: { g: 3, n: 'ห่วงลม', u: 'ลอดแล้วพุ่งเร็วขึ้น', h: () => 'เด้งจากสปริงแล้วเล็งให้ผ่านกลางห่วง', c: 0xffd23a, m: [['hoop', 0]], r: [0, .5, 0] }
}, GROUPS = ['ไว้สู้', 'ไว้เร่ง', 'พลังและชิ้นส่วน', 'ไว้เล่นท่า'];
const hexOf = k => '#' + (ITEMS[k].c ?? HELP[k]?.c ?? 0xffffff).toString(16).padStart(6, '0'), book = () => profile.book ||= {};
// called whenever the player picks something up or uses it
function learn(k) { if (warming || auto || !ITEMS[k]) return; const B = book(), t = learn.at[k] || -9; if (clock - t < .6 && clock >= t) return; learn.at[k] = clock; const first = !B[k]; if (!practice || first) B[k] = (B[k] || 0) + 1; if (first) save(); } learn.at = {};
const kindOfThing = e => e.t === 'help' ? e.kind : e.t === 'gear' ? e.k2 : ITEMS[e.t] && !e.sec ? e.t : null;
// what each course holds: the pickups are the same everywhere except for the streams, the obstacles are its own
const WETS = ['counter', 'fridge', 'nam'], OBS = {
  garden: 'pencil barrel root cloudbar laserl|ruler limbo stal kitebar|balloonb brick cone dice crystalb datab|weight stamp wallb', counter: 'kpin ktinr|kspat krail|kcup kduck ktinb ktom|kiron kmallet kpanb wallb', stove: 'kburn kpin ktinr|krack krail kspat|kcup ktinb ktom|kiron kmallet kpanb wallb', fridge: 'kpop ktinr|kicicle krail|kiceb|kiron kmallet kpanb wallb',
  talad: 'mcane mdrumb mrolls|mhang mlimbo|mcrateb mjarb mmelb|mmortb mpestb mbellb wallb', wat: 'mcane mdrumb|mhang mlimbo|mcrateb mjarb mmelb|mmortb mpestb mbellb wallb', nam: 'kfoam mcane mrolls|mhang mlimbo|mcrateb mjarb mmelb|mmortb mpestb mbellb wallb',
  block: 'tdomb tfenceb tspoolb|tflagb tlimbo|tcapb tcubeb tgiftb|tkeyb tclawb tballb wallb', train: 'tdomb tfenceb tspoolb|tflagb tlimbo|tcapb tcubeb tgiftb|tkeyb tclawb tballb wallb', ruin: 'ropeb rstepb rrollb|rclothb rlimbo|rcrateb rpotb rurnb|rhardb rstampb rballb wallb', bench: 'wcells wspan wrollb|wtape wlimbo|wcapb wgearb wkitb|wboltb wpressb whookb wallb', beach: 'hnood hmoat hrollb|htowel hlimbo|hpailb hcrabb hmelb|hrockb hanchb hbellb wallb', tank: 'qhose qkerb qcanb|qnet qlimbo|qfoodb qpufb qbobb|qstoneb qmagb qairb wallb', loft: 'zbookb zbedb zyrol|zscarf zlimbo|zclkb zpigb zyarb|zrockb zironb zkeyb wallb', rain: 'ytwigb ycatb yacorn|yleafb ylimbo|ybugb yberb ymushb|ystoneb yspadb yconeb wallb', claw: 'tdomb tfenceb tspoolb|tflagb tlimbo|tcapb tcubeb tgiftb|tkeyb wallb' };
const kindsIn = k => Object.keys(ITEMS).filter(q => q !== 'wet' || WETS.includes(TRACKS[k].id));
const blocksIn = k => (OBS[TRACKS[k].id] || '').split('|').map(L => [...new Set(L.split(' ').map(q => CALLED[q]?.[0]).filter(Boolean))].join(' '));

// ---- pictures --------------------------------------------------------------------------------------------------------------------
const PICS = {}; let stand3 = null, taking = null;
function shotOf(k) {
  if (!stand3) { const s = new THREE.Scene(), L = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); s.add(l); }; s.environment = scene.environment; L(0xfff0d8, 3.4, -4, 9, 7); L(0xbfd4ff, 1.8, 7, 4, -4); s.add(new THREE.HemisphereLight(0xd0deff, 0x3a4666, 1.3)); stand3 = { s, c: new THREE.PerspectiveCamera(24, 1, .1, 200), t: new THREE.WebGLRenderTarget(200, 200, { type: THREE.FloatType, samples: 4 }) }; }
  const { s, c, t } = stand3, I = ITEMS[k], g = new THREE.Group(), box = new THREE.Box3(), one = new THREE.Matrix4(); for (const [n, y, z] of I.m) { const T = things[n]; if (!T) continue; const m = new THREE.InstancedMesh(T.geometry, T.material, 1); m.frustumCulled = false; one.makeScale(...(z || [1, 1, 1])).setPosition(0, y, 0); m.setMatrixAt(0, one); g.add(m); T.geometry.computeBoundingBox(); box.union(T.geometry.boundingBox.clone().applyMatrix4(one)); }
  const flat = k === 'pad' || k === 'wet', mid = box.getCenter(V3()), r = box.getSize(V3()).length() / 2, spin = new THREE.Group(); g.position.copy(mid).negate(); spin.add(g); spin.rotation.set(...(I.r || [0, .55, 0])); s.add(spin); const d = r / Math.sin(12 * Math.PI / 180) * (flat ? .8 : .94); c.position.set(0, d * (flat ? .62 : .3), d * (flat ? .78 : .95)); c.lookAt(0, 0, 0); s.updateMatrixWorld(true); c.updateMatrixWorld();
  const old = renderer.getRenderTarget(), cc = renderer.getClearColor(new THREE.Color()).clone(), ca = renderer.getClearAlpha(), px = new Float32Array(200 * 200 * 4); try { renderer.setRenderTarget(t); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(s, c); renderer.readRenderTargetPixels(t, 0, 0, 200, 200, px); } finally { renderer.setRenderTarget(old); renderer.setClearColor(cc, ca); spin.removeFromParent(); g.children.forEach(m => m.dispose()); }
  const e = document.createElement('canvas'); e.width = e.height = 200; const x = e.getContext('2d'), D = x.createImageData(200, 200), o = D.data, film = v => { v = Math.max(0, v); v = v * (2.51 * v + .03) / (v * (2.43 * v + .59) + .14); return 255 * Math.min(1, v) ** .4545; };
  for (let j = 0; j < 200; j++) for (let i = 0; i < 200; i++) { const a = ((199 - j) * 200 + i) * 4, b = (j * 200 + i) * 4, lum = Math.max(px[a], px[a + 1], px[a + 2]), w = Math.max(px[a + 3], flat ? Math.min(1, lum) : 0); if (w < .004) continue; const q = .74 / Math.min(1, w); o[b] = film(px[a] * q); o[b + 1] = film(px[a + 1] * q); o[b + 2] = film(px[a + 2] * q); o[b + 3] = Math.min(1, w) * 255; } x.putImageData(D, 0, 0); return e.toDataURL('image/webp', .9);
}
const pics = L => taking = (async () => { await taking; for (const k of L) if (!PICS[k]) { try { PICS[k] = shotOf(k); } catch (e) { console.warn('pic', k, e); PICS[k] = ''; } await new Promise(r => setTimeout(r, 0)); } })();
const picTag = k => `<img alt="" src="${PICS[k] || 'data:,'}">`;

// ---- on the road: names over things never picked up yet, and what is working on the car right now -------------------------------------
const TAGS = [0, 1].map(() => { const e = document.createElement('div'); e.hidden = true; e.innerHTML = '<b></b><span></span>'; $('tags').append(e); return e; }); let tagL = [], tagT = 0; const tagP = {}, tagV = V3(); let tagX = [0, 0];
const LASTS = [['rub', () => me.shield, 14], ['mag', () => me.pull, 2.4], ['bat', () => me.hyper, 2.6]], CHIPS = LASTS.map(([k]) => { const e = document.createElement('i'); e.hidden = true; e.innerHTML = '<img alt=""><u></u>'; $('fxs').append(e); return e; });
function guideHud() {
  if (clock - tagT > .1 || clock < tagT) { tagT = clock; tagL = []; if (state === 'race' && !auto && !lesson && !me.ult && !lookB && !(practice && coach.i < STEPS.length)) for (const e of thingsOn(me.rail, me.lap)) { const d = e.s - me.s; if (d < 9) continue; if (d > 92 || tagL.length > 1) break; const k = kindOfThing(e); if (!k || book()[k] || e.dead > clock || tagL.some(q => q[1] === k)) continue; tagL.push([e, k]); } }
  TAGS.forEach((T, i) => { const q = tagL[i]; let on = !!q && q[0].s - me.s > 7 && !cine; if (on) { const [e, k] = q, a = me.rail.at(e.s, e.x, 0, tagP); tagV.copy(a.p).addScaledVector(a.u, (e.h || 0) + (k === 'tower' ? 9 : e.t === 'gear' ? 6.6 : 4.6)).project(camera); on = tagV.z < 1 && Math.abs(tagV.x) < .9 && Math.abs(tagV.y) < .92; if (i && on && !TAGS[0].hidden && Math.abs(tagV.x - tagX[0]) * innerWidth < 440 && Math.abs(tagV.y - tagX[1]) * innerHeight < 120) on = false; if (on && !i) tagX = [tagV.x, tagV.y]; if (on) { if (T.k !== k) { T.k = k; T.firstChild.textContent = ITEMS[k].n; T.lastChild.textContent = ITEMS[k].u; T.style.setProperty('--c', hexOf(k)); } T.style.transform = `translate(${((tagV.x * .5 + .5) * innerWidth).toFixed(1)}px,${((.5 - tagV.y * .5) * innerHeight).toFixed(1)}px) translate(-50%,-100%) scale(${clamp(1.15 - (e.s - me.s) / 200, .72, 1.1).toFixed(3)})`; } } if (T.hidden === on) T.hidden = !on; });
  LASTS.forEach(([k, f, max], i) => { const v = f() || 0, e = CHIPS[i], on = v > .05; if (e.hidden === on) { e.hidden = !on; if (on) { e.firstChild.src = PICS[k] || 'data:,'; e.style.setProperty('--c', hexOf(k)); } } if (on) { const n = Math.round(clamp(v / max, 0, 1) * 50) * 2, s = v > 3 ? Math.ceil(v) : v.toFixed(1); if (e.v !== n) { e.v = n; e.style.setProperty('--p', n); } if (e.n !== s) { e.n = s; e.lastChild.textContent = s; } } });
}

// ---- before a race: what this course holds --------------------------------------------------------------------------------------------
const gk = document.createElement('section'); gk.id = 'gk'; gk.hidden = true; gk.setAttribute('role', 'dialog'); gk.setAttribute('aria-modal', 'true'); gk.setAttribute('aria-label', 'ของในสนาม'); document.body.append(gk);
gk.innerHTML = '<header><h2></h2><button class="x" aria-label="ปิด"><svg viewBox="0 0 24 24"><path d="M5 2l7 7 7-7 3 3-7 7 7 7-3 3-7-7-7 7-3-3 7-7-7-7z"/></svg></button></header><div class="cards"></div><footer><button class="keep" role="switch"><i></i>แสดงก่อนแข่งทุกครั้ง</button><button class="go"></button></footer>';
async function cards(k, race) {
  const B = book(), L = kindsIn(k).filter(q => !race || store.get('cards', false) || !B[q]), O = blocksIn(k); await pics(L); L.sort((a, b) => !!B[a] - !!B[b] || ITEMS[a].g - ITEMS[b].g); gk.querySelector('h2').textContent = 'ของใน' + TRACKS[k].name; const C = gk.querySelector('.cards'); C.innerHTML = (O.length > 1 ? `<article class="obs" style="--c:#fff"><h3>สิ่งกีดขวาง</h3>${[['#2f7bff', 'กระโดด'], ['#ffc21a', 'มุด'], ['#ff4a3a', 'โจมตีให้พัง'], ['#9aa6b8', 'หลบ']].map(([c, n], i) => O[i] ? `<p><i style="background:${c}">${n}</i>${O[i]}</p>` : '').join('')}</article>` : '') + L.map(q => { const I = ITEMS[q]; return `<article style="--c:${hexOf(q)}">${B[q] ? '' : '<em>ยังไม่เคยเก็บ</em>'}${picTag(q)}<h3>${I.n}</h3><p>${I.u}</p><small>${I.h()}</small></article>`; }).join(''); C.scrollTo(0, 0);
  const keep = gk.querySelector('.keep'), go = gk.querySelector('.go'), paint = () => keep.setAttribute('aria-checked', !!store.get('cards', false)); paint(); keep.onclick = () => { store.set('cards', !store.get('cards', false)); paint(); }; go.textContent = race ? 'ลุย' : 'เข้าใจแล้ว'; gk.hidden = false;
  return new Promise(ok => { const end = v => { gk.hidden = true; Layers.splice(Layers.indexOf(no), 1); syncBack(); ok(v); }, no = () => end(false); Layers.push(no); syncBack(); gk.querySelector('.x').onclick = no; go.onclick = () => { beep(150, 45, .28, .3, 'sine'); end(true); }; go.focus({ preventScroll: true }); });
}

// ---- the book ---------------------------------------------------------------------------------------------------------------------------
const bk = document.createElement('section'); bk.id = 'bk'; bk.hidden = true; bk.setAttribute('role', 'dialog'); bk.setAttribute('aria-modal', 'true'); bk.setAttribute('aria-label', 'คู่มือของ'); document.body.append(bk);
bk.innerHTML = '<header><button class="x" aria-label="กลับ"><svg viewBox="0 0 24 24"><path d="M15 4l3 3-5 5 5 5-3 3-8-8z"/></svg></button><h2>คู่มือของ</h2><button class="prac">สนามฝึก</button></header><div class="list"></div><div class="one"></div>'; let openK = 'box';
function bookOne(k) {
  openK = k; const I = ITEMS[k], n = book()[k] || 0, O = bk.querySelector('.one'); O.style.setProperty('--c', hexOf(k)); O.innerHTML = `<div class="clip">${picTag(k)}<img class="mov" alt="ตัวอย่างการใช้${I.n}" hidden></div><div class="txt"><h3>${I.n}</h3><p>${I.u}</p><p class="how">${I.h()}</p><small>${n ? `เก็บแล้ว ${n} ครั้ง` : 'ยังไม่เคยเก็บ'}</small><button class="try">ลองในสนามฝึก</button></div>`; const m = O.querySelector('.mov'); m.onload = () => { if (openK === k) m.hidden = false; }; m.src = `assets/use-${k}.webp`; O.querySelector('.try').onclick = () => Guide.practice(k); for (const b of bk.querySelectorAll('.list button')) b.setAttribute('aria-current', b.dataset.k === k);
}
async function openBook() {
  if (!bk.hidden) return; bk.hidden = false; Layers.push(closeBook); syncBack(); const B = book(), L = bk.querySelector('.list'), draw = () => { L.innerHTML = GROUPS.map((n, g) => `<h4>${n}</h4><div>${Object.keys(ITEMS).filter(k => ITEMS[k].g === g).map(k => `<button data-k="${k}" style="--c:${hexOf(k)}" class="${B[k] ? '' : 'new'}">${picTag(k)}<span>${ITEMS[k].n}</span></button>`).join('')}</div>`).join(''); for (const b of L.querySelectorAll('button')) b.onclick = () => { beep(900, 500, .05, .07, 'square'); bookOne(b.dataset.k); }; }; draw(); bookOne(openK); await pics(Object.keys(ITEMS)); if (bk.hidden) return; draw(); bookOne(openK); bk.querySelector('.x').focus({ preventScroll: true });
}
function closeBook() { if (bk.hidden) return; bk.hidden = true; bk.querySelector('.one').innerHTML = ''; Layers.splice(Layers.indexOf(closeBook), 1); syncBack(); }
bk.querySelector('.x').onclick = () => closeBook(); bk.querySelector('.prac').onclick = () => Guide.practice();

// ---- the practice road: one thing to try at a time, then everything, with two cars that never attack -----------------------------------------
const P0 = { laps: 0, keep: '', want: null, road: null }, coach = { i: 0, t: 0, ok: 0, x: 0, was: 0 };
const STEPS = [
  { n: 'เลี้ยว', how: 'steer', b: ['cL', 'cR', 'stick'], say: 'ไปซ้ายบ้างขวาบ้าง', ok: () => (coach.x += Math.abs(me.vx) * coach.dt) > 16 },
  { n: 'กระโดดข้ามของสีฟ้า', how: 'up', b: ['cU'], lay: 'low', ok: () => me.air && me.actAt > coach.at },
  { n: 'มุดใต้ของสีเหลือง', how: 'down', b: ['cD'], lay: 'high', ok: () => me.slide > 0 && me.actAt > coach.at },
  { n: 'พุ่งหลบ', how: 'dodge', b: ['cG'], say: 'ตอนพุ่งไม่มีอะไรโดนตัว', ok: () => me.dodge > 0 },
  { n: 'โจมตีของสีแดง', how: 'hit', b: ['cH'], lay: 'block', ok: () => !!me.trick || me.rush > 0 },
  { n: 'เก็บกล่องอาวุธ', how: '', say: 'ขับชนกล่องได้เลย', lay: 'box', ok: () => me.items.length > 0 },
  { n: 'ใช้อาวุธ', how: 'a', b: ['b0', 'b1'], ok: () => { const n = me.items.length, o = coach.was > n; coach.was = n; return o; } },
  { n: 'ไนตรัส', how: 'nos', b: ['bN'], say: 'กดค้างไว้', go: () => me.nos = 100, ok: () => me.nosOn },
  { n: 'แปลงร่างเป็นหุ่น', how: 'form', b: ['bT'], go: () => me.energy = 200, ok: () => me.robotT > 0 },
  { n: 'ปล่อยไม้ตาย', how: 'form', b: ['bT'], say: 'กดอีกครั้งตอนเป็นหุ่น', go: () => me.energy = 200, keep: () => { me.energy = Math.max(me.energy, 100); if (me.robotT > 0) me.robotT = Math.max(me.robotT, 4); }, ok: () => !!me.ult },
  { n: 'มองหลัง', how: 'look', b: ['bL'], ok: () => lookB }
];
const pr = document.createElement('div'); pr.id = 'pr'; pr.hidden = true; $('hud').append(pr);
function practiceRoad() { return P0.road ||= Object.fromEntries(COURSE.all.map(R => [R.id, []])); }
const roomAt = (R, s) => s > 20 && s < R.len - 40 && R.lim(s) >= 1 && !R.gap(s) && !R.hole(s) && !R.marks.some(m => ['loop', 'twist', 'flip', 'leap', 'dive'].includes(m.name) && s > m.a - 30 && s < m.b + 30);
function lay(k, rail, s, x) {
  const put = (t, ds = 0, o = {}) => { const L = practiceRoad()[rail.id], e = { t, s: s + ds, x, lane: x / LANE, dead: 0, tray: lay.tray, ...o }; let i = L.findIndex(q => q.s > e.s); L.splice(i < 0 ? L.length : i, 0, e); }, W = setFor(rail);
  if (k === 'low') put('low', 0, { k: W.low[0] }); else if (k === 'high') put('high', 0, { k: W.high[0] }); else if (k === 'block') put('block', 0, { k: W.block[0] }); else if (HELP[k]) put('help', 0, { kind: k }); else if (GEAR[k]) put('gear', 0, { k2: k }); else if (k === 'tower') put('tower', 0, { k: 'h_bottle' }); else if (k === 'wet') put('wet', 0, { len: 34 });
  else if (k === 'rail') { put('spring'); put('rail', 32, { len: 72, on: rail }); } else if (k === 'hoop') { put('spring'); put('hoop', 18, { h: 8.2 }); put('hoop', 36, { h: 10 }); put('hoop', 54, { h: 7.4 }); } else put(k);
}
// put one thing on the road ahead of the car; farther on if there is no room right there
function dropAhead(k, d = 62) { const far = { rail: 120, hoop: 90, wet: 40 }[k] || 0; for (let q = d; q < d + 420; q += 12) { const o = walk(me, q), R = o.rail; if (roomAt(R, o.s) && (!far || roomAt(R, o.s + far))) { lay(k, R, o.s, clamp(me.tx, -5, 5)); return true; } } return false; }
function fillRoad() { const L = Object.keys(ITEMS).filter(k => k !== 'rail' && k !== 'hoop'), r = Math.random; let i = r() * L.length | 0; for (const R of COURSE.all) for (let s = 70; s < R.len - 60; s += 46) { if (R === me.rail && Math.abs(s - me.s) < 150 || !roomAt(R, s)) continue; const k = L[i++ % L.length]; if (i % 11 === 0 && roomAt(R, s + 120)) { lay(i % 2 ? 'rail' : 'hoop', R, s, (r() - .5) * 8); s += 110; } else lay(k, R, s, (r() - .5) * 9); } }
function coachPaint() {
  const S = STEPS[coach.i]; pr.classList.toggle('free', !S); document.body.classList.toggle('coach', !!S); if (S) { pr.innerHTML = `<p><small>${coach.i + 1}/${STEPS.length}</small><b>${S.n}</b><span>${[S.how && howTo(S.how), S.say].filter(Boolean).join(' ')}</span></p><button class="skip">ข้าม</button><button class="all">ไปลองของ</button>`; pr.querySelector('.skip').onclick = () => coachGo(coach.i + 1); pr.querySelector('.all').onclick = () => coachGo(STEPS.length); }
  else { pr.innerHTML = `<div class="tray">${Object.keys(ITEMS).map(k => `<button data-k="${k}" aria-label="วาง${ITEMS[k].n}ข้างหน้า" style="--c:${hexOf(k)}">${picTag(k)}</button>`).join('')}</div><p class="say">แตะของที่อยากลอง แล้วมันจะโผล่ข้างหน้ารถ</p>`; for (const b of pr.querySelectorAll('.tray button')) b.onclick = () => { trayGo(b.dataset.k); }; }
  for (const id in PADS) $(id).classList.toggle('show', !!S?.b?.includes(id));
}
function trayGo(k) { const P = practiceRoad(); for (const id in P) P[id] = P[id].filter(e => !e.tray); lay.tray = true; dropAhead(k); lay.tray = false; beep(900, 500, .05, .07, 'square'); const p = pr.querySelector('.say'); if (p) p.innerHTML = `<b>${ITEMS[k].n}</b> ${ITEMS[k].u} · ${ITEMS[k].h()}`; for (const b of pr.querySelectorAll('.tray button')) b.classList.toggle('on', b.dataset.k === k); pr.querySelector(`[data-k="${k}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
function coachGo(i) { coach.i = i; coach.t = coach.ok = coach.x = 0; coach.at = clock; coach.was = me.items.length; STEPS[i]?.go?.(); if (i === 6 && !me.items.length) { me.items.push('F'); paintItems(); coach.was = 1; } if (i >= STEPS.length) { fillRoad(); if (!profile.seen.prac) { profile.seen.prac = 1; save(); } } coachPaint(); }
function practiceOn() { document.body.classList.toggle('prac', practice); pr.hidden = !practice; if (!practice) return; P0.road = null; me.nos = 100; coachGo(P0.want || profile.seen.prac ? STEPS.length : 0); if (P0.want) { const k = P0.want; P0.want = null; later(1.2, () => trayGo(k)); } }
function practiceEnd() { if (!practice) return; practice = false; LAPS = P0.laps; const { seen, book } = profile, was = JSON.parse(P0.keep); for (const k in profile) if (!(k in was)) delete profile[k]; Object.assign(profile, was, { seen, book }); save(); P0.road = null; LAYOUT = []; pr.hidden = true; document.body.classList.remove('prac', 'coach'); for (const id in PADS) $(id).classList.remove('show'); }
function practiceStep(raw) {
  if (!practice) return; me.hp = Math.max(me.hp, 60); coach.dt = raw; const S = STEPS[coach.i];
  // the road goes round for ever: once everybody is over the line, the lap is taken back
  if (racers.every(r => r.wrap > 0)) { for (const r of racers) r.wrap--; for (const L of Object.values(practiceRoad())) for (const e of L) { e.got = undefined; e.near = false; e.hitBy = null; } }
  if (!S) return; coach.t += raw; if (coach.ok) { if ((coach.ok += raw) > .9) coachGo(coach.i + 1); return; } S.keep?.();
  if (S.lay && !(me.stun > 0)) { const o = practiceRoad(); let n = false; for (const R of [me.rail, ...waysTo(me.rail, me.lap)]) for (const e of o[R.id]) if (e.t === S.lay && e.dead < clock && (R !== me.rail || e.s > me.s + 2)) n = true; if (!n) dropAhead(S.lay, 78); }
  if (S.ok()) { coach.ok = .01; pr.classList.remove('yes'); void pr.offsetWidth; pr.classList.add('yes'); beep(700, 1400, .16, .2, 'triangle'); buzz(20); pop('เยี่ยม!'); }
}
window.Guide = {
  async before() { if (!await askStyle()) return false; if (profile.seen['i_' + TRACK.id] && !store.get('cards', false)) { await pics(['rub', 'mag', 'bat']); return true; } const go = await cards(COURSE.k, true); if (go) { profile.seen['i_' + TRACK.id] = 1; save(); } return go; },
  show: k => cards(k, false), book: openBook,
  async practice(k = null) { if (moving || !me || $('start').disabled) return; if (!await askStyle()) return; while (Layers.length) Layers[Layers.length - 1](); if (state === 'pause') { snd.ctx?.resume?.(); } if (!practice) { P0.keep = JSON.stringify(profile); P0.laps = LAPS; practice = true; LAPS = 99; } P0.want = k; await pics(Object.keys(ITEMS)); start(); }
};
$('lkBook').onclick = () => openBook(); $('book2').onclick = () => openBook();
$('lkItems').onclick = () => Guide.show(window.Lobby.track ?? COURSE.k);

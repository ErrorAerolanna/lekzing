// Setting the machine up for the course: what the road is made of, what goes on the car for it, the pit, the change before the last lap.
// ---- the ground ------------------------------------------------------------------------------------------------------------
const GROUND = { dry: { n: 'ทางแห้ง', c: '#ff9a3a' }, wet: { n: 'ทางเปียก', c: '#2fa8ff' }, ice: { n: 'น้ำแข็ง', c: '#c4f1ff' }, rough: { n: 'ทางขรุขระ', c: '#b57a45' } }, MADE = { water: 'wet', pipe: 'wet', wetm: 'wet', dock: 'wet', ice: 'ice', snowy: 'ice', pasta: 'rough', railw: 'rough', awnr: 'rough', pave: 'rough', wallr: 'rough', sandr: 'rough', mossr: 'rough', slatr: 'wet' };
// What happens to each course before its last lap. `g` is what the open road turns into; `dark` puts the lights out.
const CHANGE = {
  garden: { n: 'ฝนตกหนัก', g: 'wet' }, counter: { n: 'แป้งหกเต็มทาง', g: 'rough' }, stove: { n: 'น้ำซุปหก', g: 'wet' }, fridge: { n: 'น้ำแข็งละลาย', g: 'wet' }, talad: { n: 'ข้าวสารหก', g: 'rough' },
  wat: { n: 'ไฟดับทั้งงาน', dark: true }, nam: { n: 'น้ำลด เหลือแต่โคลน', g: 'rough' }, block: { n: 'กระบะทรายถล่ม', g: 'rough' }, train: { n: 'หิมะตก', g: 'ice' }, claw: { n: 'ไฟตู้ดับ', dark: true }, ruin: { n: 'ฝนเทกลางป่า', g: 'wet' }, bench: { n: 'น้ำมันเครื่องหก', g: 'wet' }, beach: { n: 'คลื่นซัดขึ้นทาง', g: 'wet' }, tank: { n: 'ตะไคร่ลื่น', g: 'wet' }, loft: { n: 'ขนผ้าห่มฟู', g: 'rough' }, rain: { n: 'ฝนตกลงมาอีก', g: 'wet' }
};
const madeOf = R => R.look === 'ice' || R.look === 'snowy' ? 'ice' : R.flood || R.wet ? 'wet' : R.world === 'cave' ? 'rough' : MADE[R.look] || 'dry';
const turned = (lap, T = TRACK, n = LAPS) => n > 1 && lap >= n - 1 ? CHANGE[T.id] : null;
const groundOf = (R, lap, T = TRACK, n = LAPS) => { const c = turned(lap, T, n); return c?.g && R.world === 'garden' && !R.tube ? c.g : madeOf(R); };
const isDark = lap => !!turned(lap)?.dark;

// ---- what can be put on -----------------------------------------------------------------------------------------------------
const wheelIcon = (n, out, hole = 7) => { const P = []; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, r = i % 2 ? 16 : out; P.push((24 + Math.sin(a) * r).toFixed(1) + ' ' + (24 - Math.cos(a) * r).toFixed(1)); } return `M${P.join('L')}zM24 ${24 - hole}a${hole} ${hole} 0 1 0 0 ${hole * 2} ${hole} ${hole} 0 0 0 0-${hole * 2}z`; };
const FIT = {
  tyre: { n: 'ยาง', o: {
    smooth: { n: 'ยางเรียบ', up: 'เร็วสุดบนทางแห้ง', dn: 'ลื่นเมื่อทางเปียก', i: wheelIcon(24, 17, 8), on: { dry: [1.035, 1.05], wet: [.97, .5], ice: [.96, .42], rough: [.97, .75] } },
    groove: { n: 'ยางร่อง', up: 'เกาะทางเปียก', dn: 'ธรรมดาบนทางแห้ง', i: 'M12 5h24v38H12zM17 9l6 5v5l-6-5zm14 0v5l-6 5v-5zM17 20l6 5v5l-6-5zm14 0v5l-6 5v-5zM17 31l6 5v5l-6-5zm14 0v5l-6 5v-5z', on: { dry: [1, 1], wet: [1.035, 1.15], ice: [.985, .7], rough: [.99, .9] } },
    spike: { n: 'ยางหนาม', up: 'เกาะน้ำแข็งแน่น', dn: 'ช้าบนทางแห้ง', i: wheelIcon(10, 23), on: { dry: [.985, 1.05], wet: [.99, .95], ice: [1.04, 1.3], rough: [1.01, 1] } },
    lug: { n: 'ยางลุย', up: 'เร็วบนทางขรุขระ', dn: 'ลื่นบนน้ำแข็ง', i: 'M19 2h10v6l5 2 4-4 6 7-4 4 2 5h4v9h-5l-2 4 3 4-7 6-4-3-2 1v3H19v-4l-4-2-4 4-7-7 4-4-2-4H2v-9h5l2-5-4-4 6-7 5 4 3-2zM24 16a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', on: { dry: [.985, .95], wet: [1, .9], ice: [.975, .65], rough: [1.04, 1.2] } } } },
  ride: { n: 'ช่วงล่าง', o: {
    mid: { n: 'ปกติ', up: 'ไม่มีจุดอ่อน', dn: 'ไม่มีจุดเด่น', i: 'M5 20h7l6-8h14l6 8h6v9h-5a5 5 0 0 0-10 0H20a5 5 0 0 0-10 0H5zM15 26a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm19 0a4 4 0 1 1 0 8 4 4 0 0 1 0-8z' },
    low: { n: 'โหลดเตี้ย', up: 'เลี้ยวไว เร็วขึ้นบนทางแห้ง', dn: 'สะดุดของแล้วเจ็บกว่า', i: 'M5 22h7l6-7h14l6 7h6v9H5zM22 34h4v5h6l-8 7-8-7h6z' },
    high: { n: 'ยกสูง', up: 'ข้ามของเตี้ยได้ ลุยทางขรุขระ', dn: 'เลี้ยวช้าลง', i: 'M5 20h7l6-7h14l6 7h6v8H5zM12 31h5v8h-5zM31 31h5v8h-5zM24 1l7 7h-4v4h-6V8h-4z' } } },
  cog: { n: 'เฟือง', o: {
    even: { n: 'กลางๆ', up: 'ไม่มีจุดอ่อน', dn: 'ไม่มีจุดเด่น', i: wheelIcon(9, 21) },
    quick: { n: 'เร่งไว', up: 'ออกตัวแรง โดนชนแล้วเร่งกลับไว', dn: 'ความเร็วปลายลดนิดหน่อย', i: 'M26 2 9 27h11l-4 19 23-28H27z' },
    top: { n: 'ความเร็วปลาย', up: 'วิ่งยาวๆ เร็วกว่า', dn: 'โดนชนแล้วเร่งกลับช้า', i: 'M5 12l17 12L5 36zM24 12l17 12-17 12zM41 12h4v24h-4z' } } },
  roll: { n: 'ลูกกลิ้งข้าง', o: {
    guard: { n: 'กันกระแทก', up: 'ชนแล้วเสียความเร็วน้อยลง', dn: 'ไต่ขอบทางไม่เร็วเพิ่ม', i: 'M24 3 42 10v14c0 10-7 17-18 21C13 41 6 34 6 24V10zM24 12l-10 4v8c0 6 4 10 10 13z' },
    push: { n: 'ไถขอบ', up: 'ไต่ขอบแล้วพุ่ง ได้ไนตรัส', dn: 'โดนชนแล้วกระเด็นไกล', i: 'M38 4h6v40h-6zM20 10a14 14 0 1 1 0 28 14 14 0 0 1 0-28zm0 8a6 6 0 1 0 0 12 6 6 0 0 0 0-12z' } } },
  item: { n: 'ของพิเศษ', o: {
    none: { n: 'ไม่ใส่', up: 'รถเบา เร็วขึ้น', dn: 'ไม่มีลูกเล่น', i: 'M24 5a19 19 0 1 1 0 38 19 19 0 0 1 0-38zm0 6a13 13 0 0 0-10.600 20.500L31.500 13.400A13 13 0 0 0 24 11zm10.600 5.500L16.500 34.600A13 13 0 0 0 34.600 16.500z' },
    prop: { n: 'ใบพัดน้ำ', up: 'พุ่งเร็วบนทางเปียก', dn: 'ช้าลงบนทางอื่น', i: 'M24 20a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM21 18C12 14 12 4 22 3c8 0 9 9 5 15zM30 21c4-9 14-9 15 1 0 8-9 9-15 5zM27 30c9 4 9 14-1 15-8 0-9-9-5-15zM18 27c-4 9-14 9-15-1 0-8 9-9 15-5z', c: 0x2fa8ff },
    fire: { n: 'เกราะกันไฟ', up: 'ลุยไฟแล้วได้ไนตรัส', dn: 'ช้าลงนิดเดียว', i: 'M24 3 42 10v14c0 10-7 17-18 21C13 41 6 34 6 24V10zM25 12c1 6-8 9-8 17 0 4 3 7 7 7s8-3 8-7c0-3-2-5-3-8-1 2-2 3-3 3 1-4 1-8-1-12z', c: 0xff7a1e },
    lamp: { n: 'ไฟแรงสูง', up: 'เห็นเส้นลับ ทางลัด', dn: 'ช้าลงนิดเดียว', i: 'M4 15h10l10-7v32l-10-7H4zM29 22h16v4H29zM28 15l14-8 2 4-14 8zM28 33l14 8 2-4-14-8z', c: 0xffe45a },
    mag: { n: 'แม่เหล็ก', up: 'ไต่ผนังและเพดานได้', dn: 'ช้าลงนิดเดียว', i: 'M6 5h12v18a6 6 0 0 0 12 0V5h12v18a18 18 0 0 1-36 0zM6 14h12v4H6zM30 14h12v4H30z', c: 0xff4a4a },
    wing: { n: 'ปีกร่อน', up: 'ร่อนไกล เห็นจุดลง', dn: 'โดนชนแล้วกระเด็นไกล', i: 'M24 8l4 9 18 9v6l-18-4-1 8 5 4v3l-8-2-8 2v-3l5-4-1-8-18 4v-6l18-9z', c: 0xb27bff } } }
}, SLOTK = Object.keys(FIT), fitN = (k, v) => FIT[k].o[v].n;
// Winning a course for the first time brings a piece for it; any piece can also be bought.
const PRIZE = { garden: ['tyre', 'lug'], counter: ['item', 'prop'], stove: ['item', 'fire'], fridge: ['tyre', 'spike'], talad: ['item', 'wing'], wat: ['item', 'lamp'], nam: ['cog', 'top'], block: ['item', 'mag'], train: ['ride', 'high'], claw: ['roll', 'push'] }, KITPRICE = 300;
const wonAt = (k, v) => Object.keys(PRIZE).find(t => PRIZE[t][0] === k && PRIZE[t][1] === v), haveFit = (k, v) => !wonAt(k, v) || !!(profile.kit ||= {})[k + v];
// the ground each car is at home on
const HOME = { vayu: 'dry', asani: 'dry', plerng: 'dry', sila: 'rough', hemant: 'ice', ngao: 'dry', payak: 'rough', kwang: 'rough', naga: 'wet', paksa: 'dry', daohang: 'ice', chang: 'rough', takatan: 'rough', kwad: 'ice', tao: 'wet', tuk: 'wet', sib: 'rough', itim: 'ice', tak: 'rough', tub: 'dry', kob: 'wet', wan: 'wet', lan: 'rough', khang: 'ice', phlu: 'dry', ding: 'dry', sai: 'rough', pu: 'rough', sub: 'wet', phaen: 'dry', hoi: 'wet', muek: 'wet', sawan: 'rough', rom: 'wet', pak: 'wet', jan: 'ice', talap: 'dry', hook: 'dry', klong: 'ice', ka: 'wet', kabong: 'rough', mee: 'rough', chalam: 'wet', dao: 'dry', dinso: 'dry', rotfai: 'rough' };

// ---- what a course asks for ------------------------------------------------------------------------------------------------
// Worked out from the roads themselves. Every stage counts once; where there are several ways, each counts for its share.
const builtOf = {}, roadsOf = k => k === COURSE?.k ? COURSE.stages : builtOf[k] ||= (() => { const S = []; TRACKS[k].build((...r) => { S.push(r); return r; }); return S; })();
function statsOf(k, lap0, lap1, n = LAPS) {
  const T = TRACKS[k], o = { dry: 0, wet: 0, ice: 0, rough: 0, air: 0, wall: 0, fire: 0, hide: 0, bank: 0, dark: 0 }; let sum = 0;
  for (let lap = lap0; lap <= lap1; lap++) for (const st of roadsOf(k)) { const W = st.filter(r => !r.last); for (const R of W) { const w = R.len / W.length, part = L => (L || []).reduce((a, q) => a + Math.min(R.len, q[1]) - q[0], 0) / W.length, fly = part(R.air), walls = R.tube ? part([R.tube]) : part(R.marks.filter(m => /loop|twist|flip/.test(m.name)).map(m => [m.a, m.b])) * .5; sum += w; o[groundOf(R, lap, T, n)] += w - fly; o.air += fly; o.wall += walls; if (R.fire) o.fire += w; if (R.world === 'cave' || R.tube) o.hide += w; if (turned(lap, T, n)?.dark && R.world === 'garden') o.dark += w; if (bankOf(R) !== 'grind' && R.world === 'garden') o.bank += w; } }
  for (const q in o) o[q] /= sum; return o;
}
const pct = v => Math.round(v * 100) + '%';
// How good each choice is, in parts of speed, and the one short reason worth telling.
const WORTH = {
  tyre: (v, S) => { const on = FIT.tyre.o[v].on; let t = 0, top = 'dry'; for (const g in on) { t += S[g] * (on[g][0] - 1 + (on[g][1] - 1) * .025); if (S[g] > S[top]) top = g; } const best = Object.keys(on).filter(g => S[g] > .08).sort((a, b) => S[b] * (on[b][0] - 1) - S[a] * (on[a][0] - 1))[0] || top; return [t, `${GROUND[best].n} ${pct(S[best])}`]; },
  ride: (v, S) => v === 'high' ? [S.rough * .02 + .002, `${GROUND.rough.n} ${pct(S.rough)}`] : v === 'low' ? [S.dry * .01 + .001, 'เลี้ยวไวขึ้น'] : [.0035, 'กลางๆ ปลอดภัย'],
  cog: (v, S) => v === 'top' ? [(S.air + S.wall + S.dry * .5) * .018, 'ทางยาว เร่งได้เต็มที่'] : v === 'quick' ? [.0085, 'โดนชนแล้วเร่งกลับไว'] : [.004, 'กลางๆ ปลอดภัย'],
  roll: (v, S) => v === 'push' ? [S.bank * .03, 'ขอบทางที่นี่พุ่งแรง'] : [.009, 'กันคู่แข่งเบียด'],
  item: (v, S) => ({ none: [.008, 'สนามนี้ไม่ต้องใช้'], prop: [S.wet * .1 - (1 - S.wet) * .008, `${GROUND.wet.n} ${pct(S.wet)}`], fire: [S.fire * .07, 'เตาไฟเยอะ'], lamp: [S.hide * .1 + S.dark * .06, S.dark ? 'ไฟดับทั้งสนาม' : 'มีเส้นลับในถ้ำและท่อ'], mag: [S.wall * .09, 'มีท่อและวงตีลังกา'], wing: [S.air * .12, 'มีช่วงร่อนยาว'] })[v]
};
function bestFit(k, late, all = false, n = LAPS) {
  const S = late ? statsOf(k, n - 1, n - 1, n) : statsOf(k, 0, Math.max(0, n - 2), n), set = {}, why = {}, miss = []; for (const s of SLOTK) { const L = Object.keys(FIT[s].o).map(v => [v, ...WORTH[s](v, S)]).sort((a, b) => b[1] - a[1]), top = L[0], q = all ? top : L.find(e => haveFit(s, e[0])); set[s] = q[0]; why[s] = q[2]; if (q !== top && top[1] - q[1] > .003) miss.push([s, top[0], top[2], top[1] - q[1]]); }
  return { set, why, S, miss: miss.sort((a, b) => b[3] - a[3]) };
}
// What the player races with here: their own choice when they made one, the advised set otherwise.
const fitKey = (k, late) => TRACKS[k].id + (late ? '_b' : '');
function myFit(k, late) { const own = (profile.fits ||= {})[fitKey(k, late)], q = bestFit(k, late).set; if (!own) return q; for (const s of SLOTK) if (FIT[s].o[own[s]] && haveFit(s, own[s])) q[s] = own[s]; return q; }
const byHand = k => !!(profile.fits?.[fitKey(k, false)] || LAPS > 1 && profile.fits?.[fitKey(k, true)]);
// Rivals think about it too. Good ones prepare for both halves of the race, others forget the change or guess.
function rivalFit(i, k) {
  const r = seeded((i * 7919 + k * 104729 + (profile.races + 1) * 31337) % 2147483000 + 1); for (let j = 0; j < 4; j++) r(); const q = r(), good = [.3, .5, .75][DIFF], rnd1 = () => Object.fromEntries(SLOTK.map(s => { const L = Object.keys(FIT[s].o); return [s, L[r() * L.length | 0]]; })), A = bestFit(k, false, true).set, B = bestFit(k, true, true).set;
  return q < good ? { A, B, pit: true } : q < good + .35 ? { A: { ...A, item: rnd1().item }, B: A, pit: false } : { A: rnd1(), B, pit: r() < .5 };
}
const weakOf = (set, k) => { const S = statsOf(k, LAPS - 1, LAPS - 1), on = FIT.tyre.o[set.tyre].on, g = Object.keys(on).filter(g => S[g] > .12 && on[g][1] < .8).sort((a, b) => S[b] * (1 - on[b][1]) - S[a] * (1 - on[a][1]))[0]; return g || null; };

// ---- on the road ---------------------------------------------------------------------------------------------------------------
const PLAIN = { v: 1, add: 0, acc: 2, grip: 1, turn: 1, fall: 1, sink: 1, bank: 0, kick: 1, bad: false, g: 'dry' };
function fitUp(r) { const k = COURSE.k; if (mine(r)) { r.fit = myFit(k, false); r.fitB = LAPS > 1 ? myFit(k, true) : r.fit; r.pits = false; } else { const q = rivalFit(r.pick, k); r.fit = q.A; r.fitB = q.B; r.pits = q.pit; } r.fitV = (r.fitV || 0) + 1; r.tn = { ...PLAIN }; r.pitted = false; r.edgeV = 0; r.slipT = 0; r.glide = 0; r.swapT = 0; }
function fitStep(r, dt) {
  const f = r.fit, t = r.tn, R = r.rail, g = groundOf(R, r.lap), [v, grip] = FIT.tyre.o[f.tyre].on[g], air = r.air || r.grind, wall = R.curl(r.s) > .9 / TUBE || R.marks.some(m => r.s > m.a && r.s < m.b && /loop|twist|flip/.test(m.name)), home = HOME[r.id] === g;
  t.g = g; t.v = v * (home ? 1.015 : 1) * (f.ride === 'low' ? g === 'dry' ? 1.01 : g === 'wet' ? .99 : 1 : f.ride === 'high' && g === 'rough' ? 1.02 : 1) * (f.cog === 'top' ? 1.018 : f.cog === 'quick' ? .994 : 1) * (f.item === 'none' ? 1.008 : f.item === 'prop' && g !== 'wet' ? .99 : f.item === 'prop' || f.item === 'wing' ? 1 : .996);
  t.add = (f.item === 'prop' && g === 'wet' && !air ? 6 : 0) + (f.item === 'mag' && wall ? Math.abs(r.x) > 20 ? 14 : 6 : 0) + (f.item === 'wing' && R.gap(r.s) ? 7 : 0); t.acc = (f.cog === 'quick' ? 3.2 : f.cog === 'top' ? 1.5 : 2) * (1 + (r.motor || 0) * .1);
  const gk = Math.min(1.35, grip + (home ? .12 : 0)); t.bad = gk < .8; t.grip = air ? f.item === 'wing' ? 1.35 : 1 : f.item === 'prop' && g === 'wet' ? Math.max(1, gk) : gk; t.turn = f.ride === 'low' ? 1.14 : f.ride === 'high' ? .88 : 1;
  t.fall = f.item === 'wing' ? .66 : 1; t.sink = f.item === 'mag' ? .1 : 1; t.bank = f.roll === 'push' ? 7 : -1; t.kick = (f.roll === 'guard' ? .55 : 1.25) * (f.item === 'wing' ? 1.2 : 1);
  if (t.bad && !air && !(r.wreck > 0) && !r.done) { r.slipT += dt; if (away(r, me) < 80 && Math.abs(r.vx) > 6 && Math.random() < dt * 40) { const p = pos(r, .15), w = velo(r, .6); sparks.add(p.x + rnd(1.3), p.y, p.z + rnd(1.3), w.x + rnd(3), w.y + 3 + rnd(2), w.z + rnd(3), .17, .34, HDR(g === 'wet' ? 0x9fdcff : g === 'ice' ? 0xe8fbff : 0xe0b070, 1.3), { g: 14 }); } }
  if (f.item === 'prop' && g === 'wet' && !air && away(r, me) < 90 && Math.random() < dt * 90) { const p = V3(rnd(.8), .5, -3.1).applyQuaternion(r.q).add(r.p), w = velo(r, .35).addScaledVector(r.u, 9 + rnd(4)); sparks.add(p.x, p.y, p.z, w.x + rnd(5), w.y, w.z + rnd(5), .2, .5, HDR(0xbff0ff, 1.6), { g: 26 }); }
  if (f.item === 'fire') r.fired = Math.min(r.fired || 0, .3); if (f.roll === 'push' && mine(r) && Math.abs(r.x) > BANK + .9 && r.h < .6 && R.lip(r.s) > .5) me.nos = Math.min(100, me.nos + dt * 9);
  if (r !== me) { const want = clamp((t.v + t.add / 62 - me.tn.v - me.tn.add / 62) * 700 - (me.motor || 0) * 5, -65, 50); r.edgeV += (want - r.edgeV) * (1 - Math.exp(-dt * .7)); } else { fitTell(r); }
  pitStep(r, dt);
}
// how far out a car may go: a magnet holds it all the way round a tube, and lets it down again before the tube opens
const edgeOf = r => { const R = r.rail, m = R.edge(r.s), q = R.tube; return m === 16 && q && r.fit?.item === 'mag' ? lerp(16, 39, ease((r.s - q[0] - 70) / 60) * ease((q[1] - 150 - r.s) / 90)) : m; };
// What only the right piece shows: a line of boosters hidden in caves, tubes and blacked-out roads.
const sees = r => r.fit?.item === 'lamp';
function hideLine(rail, v, L) {
  if (rail.last || rail.home || !(rail.world === 'cave' || rail.tube || isDark(v) && rail.world === 'garden')) return L; const from = rail.open ? 90 : 120, to = rail.len - 110, w = rail.tube ? 9 : 4.6; let n = 0; const mark = s => rail.marks.some(m => s > m.a - 20 && s < m.b + 20 && m.name !== 'under') || rail.gap(s);
  for (let s = from; s < to; s += 58, n++) { if (mark(s)) continue; const x = Math.sin(n * .9 + v) * w, last = s + 58 >= to, t = last ? 'help' : n % 4 === 2 ? 'help' : 'pad'; L.push({ t, s, x, lane: x / LANE, dead: 0, sec: true, ...(t === 'help' ? { kind: last ? 'bat' : 'nos' } : {}) }); } return L.sort((a, b) => a.s - b.s);
}
// Fire and low things, for those who came prepared. True: nothing more to do about it.
function fitTouch(r, e, done) {
  const human = mine(r); if (e.k === 'kburn' && r.fit.item === 'fire' && r.h < 1.5) { done(); if (human) { addNos(30, 'กินไฟ'); gain(6); hiss(700, .35, .7, 0, 4); pop('ลุยไฟ ได้ไนตรัส!'); ringOn(r, 6, HDR(0xff7a1e, 2)); } else boost(r, .5, 18); return true; }
  if (e.t === 'low' && !e.roll && e.k !== 'kburn' && e.k !== 'laserl' && r.fit.ride === 'high' && r.form === 'car' && r.h < 1.5) { done(); r.squash = 1; r.v *= .94; if (!r.air) { r.vh = 9; r.air = true; } if (human) { beep(130, 60, .12, .4, 'sine'); combo('ล้อสูงข้ามได้'); } return true; } return false;
}
// said once per road: a tyre that does not suit it, and with the lamp, where the plank is
function fitTell(r) {
  const R = r.rail, key = R.id + r.lap; if (r.toldG !== key && r.s > 24 && r.t > 2) { r.toldG = key; const bad = r.tn.bad && !auto; if (bad && r.tn.g !== r.lastG) { pop(`${GROUND[r.tn.g].n} ${fitN('tyre', r.fit.tyre)}ลื่น!`); } r.lastG = r.tn.g; }
  const c = R.cut; if (c && sees(r) && r.toldC !== key && r.s > c.s0 - 190 && r.s < c.s0 - 40) { r.toldC = key; pop(`ทางลัดอยู่ขอบ${c.side < 0 ? 'ซ้าย' : 'ขวา'}!`, true); beep(880, 1320, .16, .14, 'triangle'); }
}

// ---- the pit ----------------------------------------------------------------------------------------------------------------------
// It stands on the home straight, once, just before the road changes. Driving through it puts the second set on.
const PIT = { s: 262, side: 1, w: 3.1, m: null, k: -1 }; const pitLap = lap => LAPS > 1 && lap === LAPS - 2, pitOn = (R, lap) => !!R.home && pitLap(lap), sameFit = (a, b) => SLOTK.every(s => a[s] === b[s]), pitX = () => PIT.side * 5.1;
const clearPit = (rail, v, L) => pitOn(rail, v) ? L.filter(e => SAFE.has(e.t) && Math.abs(e.x - pitX()) > 3.4 || e.s < PIT.s - 62 || e.s > PIT.s + 22) : L;
function pitStep(r, dt) {
  if (r.swapT > 0) r.swapT -= dt; if (!pitOn(r.rail, r.lap) || r.pitted || r.wreck > 0 || r.done) return; const d = PIT.s - r.s, human = mine(r), want = human ? auto && !sameFit(r.fit, r.fitB) : r.pits; if (want && d > 0 && d < 130 && !r.air) r.tx = pitX();
  if (human && !r.pitTold && d < 215 && d > 60) { r.pitTold = true; const c = CHANGE[TRACK.id], same = sameFit(r.fit, r.fitB); pop(same ? `รอบหน้า${c.n} ชุดนี้ใช้ต่อได้` : `รอบหน้า${c.n} เข้าพิต${PIT.side < 0 ? 'ซ้าย' : 'ขวา'}!`, true); beep(660, 990, .14, .16, 'triangle'); }
  if (d > 1.5 || d < -4 || Math.abs(r.x - pitX()) > PIT.w || r.h > 4) return; r.pitted = true; const was = r.fit, now = r.fitB; if (sameFit(was, now)) { if (human) pop('ชุดเดิมเหมาะแล้ว'); return; }
  r.fit = now; r.fitV++; r.swapT = .6; r.v *= .84; r.safe = Math.max(r.safe, .7); if (away(r, me) < 110) { ringOn(r, 8, HDR(0xffd23a, 2)); sparkle(pos(r, 1), 34, r, HOT, 16); voice(r, () => { clang(.7); later(.1, () => clang(.9)); later(.22, () => { clang(.5); shiftSound(); }); }); }
  if (human) { const L = SLOTK.filter(s => was[s] !== now[s]); pop(`เปลี่ยนเป็น${L.slice(0, 2).map(s => s === 'item' && now[s] === 'none' ? 'ชุดเบา' : fitN(s, now[s])).join(' ')}`, true); addNos(20); combo('เข้าพิต'); buzz([30, 30, 60]); quake(.3); }
}
function pitKit() {
  if (KIT.pit) return; const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), rod = (r, l, n = 14) => new THREE.CylinderGeometry(r, r, l, n), two = f => [...f(-1), ...f(1)]; PAINTS.pity ||= [0xffb41a, .4, 0, .25]; PAINTS.pitr ||= [0xff4a1e, .4, 0, .2];
  KIT.pit = mergeOf([...two(s => [[box(.7, 6.4, 1.2), 'gun', [s * 3.5, 3.1, 0]], ...[0, 1, 2, 3].map(i => [box(.76, .7, 1.26), 'pity', [s * 3.5, .9 + i * 1.5, 0]]), [rod(.28, 2.2), 'steel', [s * 2.7, 1.1, 0], [0, 0, Math.PI / 2]], [new THREE.TorusGeometry(.62, .24, 8, 20), 'dark', [s * 1.9, 1.1, 0], [0, Math.PI / 2, 0]], [new THREE.TorusGeometry(.85, .32, 8, 20), 'dark', [s * 3.5, .5, 2.1], [Math.PI / 2, 0, 0]], [new THREE.TorusGeometry(.85, .32, 8, 20), 'dark', [s * 3.5, 1.05, 2.1], [Math.PI / 2, 0, 0]], [box(.5, .28, .2), 'mint', [s * 3.5, 6.5, -.55]]]), [box(8, 2.1, 1.1), 'dark', [0, 7.1, 0]], [box(8.3, .26, 1.3), 'pity', [0, 8.2, 0]], [box(8.3, .26, 1.3), 'pity', [0, 6, 0]], ...[-3, -1, 1, 3].map(x => [box(.9, .5, 1.25), 'pitr', [x, 5.62, 0]])]);
  const g = new THREE.CylinderGeometry(1, 1, 1, 8); KIT.pitfloor = mergeOf([[box(6, .06, 26), 'pity', [0, .1, -12]], [box(5.4, .08, 25.400), 'dark', [0, .1, -12]], ...[0, 1, 2, 3].flatMap(i => [[box(2, .06, .7), 'pity', [-.7, .16, -3 - i * 6], [0, .7, 0]], [box(2, .06, .7), 'pity', [.7, .16, -3 - i * 6], [0, -.7, 0]]])]); g.dispose();
  const q = document.createElement('canvas'); q.width = 384; q.height = 96; const x = q.getContext('2d'); x.font = '900 74px "Chakra Petch", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd23a'; x.fillText('พิต', 192, 54); x.fillStyle = '#ff5a1e'; for (const s of [-1, 1]) for (const i of [0, 1]) { const a = 192 + s * (92 + i * 42); x.beginPath(); x.moveTo(a - 16, 26); x.lineTo(a + 16, 26); x.lineTo(a, 74); x.fill(); } const t = new THREE.CanvasTexture(q); t.colorSpace = THREE.SRGBColorSpace;
  const G = PIT.m = new THREE.Group(), a = new THREE.Mesh(KIT.pit, toyMat), b = new THREE.Mesh(KIT.pitfloor, toyMat), c = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.85), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide })); a.castShadow = true; c.position.set(0, 7.1, -.6); c.rotation.y = Math.PI; G.add(a, b, c); G.visible = false; scene.add(G);
}
function drawPit() { pitKit(); const H = COURSE.stages[COURSE.stages.length - 1][0]; if (PIT.k !== COURSE.k) { PIT.k = COURSE.k; PIT.side = COURSE.k % 2 ? -1 : 1; } const on = pitLap(me.lap) && me.rail === H && me.s < PIT.s + 40; PIT.m.visible = on; if (on && PIT.at !== COURSE.k) { PIT.at = COURSE.k; const a = H.at(PIT.s, pitX(), 0, {}); PIT.m.position.copy(a.p); basis(a, PIT.m.quaternion); } }

// ---- the change before the last lap ------------------------------------------------------------------------------------------------
const WEATHER = { lap: -1, gloom: 0 }; const WXTO = V3();
function weather(dt) {
  const c = turned(me.lap), open = me.rail.world === 'garden' && !me.rail.tube && state !== 'menu', g = c && open ? c.g : ''; WXTO.set(g === 'wet' ? 1 : 0, g === 'ice' ? 1 : 0, g === 'rough' ? 1 : 0); WX.value.lerp(WXTO, me.rail.world !== 'garden' ? 1 : 1 - Math.exp(-dt * 1.6));
  if (c && WEATHER.lap !== me.lap && me.lap > 0 && state === 'race') { later(2.6, () => { pop(c.n + '!', true); c.dark ? beep(420, 60, .7, .25, 'sawtooth') : hiss(c.g === 'rough' ? 700 : 1600, .9, .6, 0, .6); }); } WEATHER.lap = me.lap;
  const dim = c?.dark && open ? sees(me) ? .3 : 1 : 0; WEATHER.gloom = lerp(WEATHER.gloom, dim, 1 - Math.exp(-dt * 2)); if (WEATHER.gloom > .01) { film.uniforms.exposure.value *= 1 - .7 * WEATHER.gloom; HAZE.k.value += .002 * WEATHER.gloom; }
  if (!g || calm || state !== 'race' && state !== 'end') return; const n = dt * [70, 110, 170][TIER]; for (let i = Math.random() < n % 1 ? -1 : 0; i < (n | 0); i++) {
    const a = spot(me, 6 + Math.random() * 62, rnd(20), g === 'rough' ? .4 + Math.random() * 3 : 8 + Math.random() * 12), v = velo(me, .35), snow = g === 'ice'; if (g === 'rough') sparks.add(a.x, a.y, a.z, v.x + rnd(6), 1 + rnd(2), v.z + rnd(6), .12, .7, HDR(0xf0d8a0, .75), { drag: .6 }); else sparks.add(a.x, a.y, a.z, v.x + rnd(snow ? 5 : 1), snow ? -9 : -62, v.z + rnd(snow ? 5 : 1), snow ? .2 : .07, snow ? 1.1 : .3, snow ? HDR(0xffffff, 1.1) : HDR(0xb8e0ff, 1), { drag: 0 }); }
}

// ---- how it looks: on the car, and on the robot it becomes ----------------------------------------------------------------------------
// car: [shape, place]; robot: [bone, shape, place, turn]
const WEAR = {
  prop: { car: ['f_prop', [0, .98, -2.75]], bot: [['torso', 'f_prop', [0, .55, -1.3], [0, 0, 0]]] }, fire: { car: ['f_fire', [0, 0, 0]], bot: [['torso', 'f_fireb', [0, .72, .7], [0, 0, 0]]] }, lamp: { car: ['f_lamp', [0, 1.62, -.2]], bot: [['torso', 'f_lampb', [0, 1.25, -.1], [0, 0, 0]]] },
  mag: { car: ['f_mag', [0, .36, 2.3]], bot: [['forearm_L', 'f_magb', [0, -.75, .1], [0, 0, 0]], ['forearm_R', 'f_magb', [0, -.75, .1], [0, 0, 0]]] }, wing: { car: ['f_wing', [0, 1.25, -.5]], bot: [['torso', 'f_wingb', [0, .8, -.8], [0, 0, 0]]] }
}, BOOT = { spike: 'f_bspike', lug: 'f_blug', groove: 'f_bgroove', smooth: 'f_bsmooth' }; let fitShow = false; const dressing = () => state !== 'menu' || tuning || fitShow;
function fitKit() {
  if (KIT.f_prop) return; const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), rod = (r, l, n = 16, r2 = r) => new THREE.CylinderGeometry(r2, r, l, n), H = Math.PI / 2, two = f => [...f(-1), ...f(1)], round = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 6.2832, i)).flat(), ring = (r, t, a = 24) => new THREE.TorusGeometry(r, t, 8, a), plate = (p, d) => new THREE.ExtrudeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(...q))), { depth: d, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1 }).translate(0, 0, -d / 2);
  Object.assign(PAINTS, { pity: [0xffb41a, .4, 0, .25], f_blue: [0x2f8cff, .3, .1, .1], f_red: [0xe8262c, .28, .1, .05], f_lens: [0xfff2c0, .2, 0, 2.4], f_vio: [0x8a5cf0, .3, .1, .06], f_rub: [0x15181f, .8, 0, 0], f_fl: [0xffb41a, .35, 0, .7] });
  KIT.f_prop = mergeOf([[ring(1.02, .11, 30), 'f_blue'], [ring(1.02, .05, 30), 'white', [0, 0, -.14]], [rod(.2, .5, 14, .12), 'brass', [0, 0, -.1], [-H, 0, 0]], ...round(4, a => [[box(.34, .85, .07), 'brass', [Math.sin(a) * .5, Math.cos(a) * .5, 0], [0, .55, -a]]])]).scale(.8, .8, .8);
  const flame = plate([[-.28, -.5], [.28, -.5], [.36, 0], [.1, .55], [0, .15], [-.14, .4], [-.34, 0]], .06); KIT.f_fire = mergeOf([...two(s => [[plate([[-1.7, -.3], [1.5, -.3], [1.75, .1], [1.2, .5], [-1.3, .5], [-1.8, .1]], .1), 'copper', [s * 1.55, .72, 0], [0, -H, 0]], [box(.06, .09, 3), 'hot', [s * 1.64, .6, 0]], ...[-1, 0, 1].map(z => [flame.clone(), 'f_fl', [s * 1.63, .84, z * .9], [0, H, 0]])]), [plate([[-1.3, -.3], [1.3, -.3], [1, .25], [-1, .25]], .1), 'copper', [0, .62, 2.72], [-.35, 0, 0]]]);
  KIT.f_fireb = mergeOf([[plate([[-.85, .6], [.85, .6], [.7, -.35], [0, -.85], [-.7, -.35]], .14), 'copper'], [plate([[-.6, .42], [.6, .42], [.48, -.24], [0, -.58], [-.48, -.24]], .2), 'f_red'], [flame.clone(), 'f_fl', [0, 0, .17]], ...two(s => [[plate([[-.4, -.3], [.4, -.3], [.3, .4], [-.3, .4]], .12), 'copper', [s * 1.25, .55, -.35], [0, s * .5, s * -.3]]])]);
  const lampAt = (x, y, r = .24) => [[rod(r, .3, 18, r * .8), 'dark', [x, y, 0], [-H, 0, 0]], [rod(r * .84, .06, 18), 'f_lens', [x, y, .17], [H, 0, 0]]]; KIT.f_lamp = mergeOf([[box(2.2, .12, .2), 'gun', [0, -.2, 0]], ...[-.81, -.27, .27, .81].flatMap(x => lampAt(x, .06)), ...two(s => [[box(.12, .5, .16), 'gun', [s * 1, -.45, 0]]])]); KIT.f_lampb = mergeOf(two(s => [...lampAt(s * 1.05, .1, .34).map(q => q), [box(.2, .5, .2), 'gun', [s * 1.05, -.3, -.05]]]));
  const shoe = k => [[new THREE.TorusGeometry(.5 * k, .2 * k, 8, 20, Math.PI), 'f_red', [0, 0, 0], [H, 0, Math.PI]], ...two(s => [[box(.38 * k, .38 * k, .45 * k), 'f_red', [s * .5 * k, 0, .2 * k]], [box(.4 * k, .4 * k, .26 * k), 'steel', [s * .5 * k, 0, .52 * k]]])]; KIT.f_mag = mergeOf([...shoe(.95), [box(1.7, .1, .1), 'gun', [0, -.05, -.5]]]); KIT.f_magb = mergeOf(shoe(.85));
  const wing = (s, k, up) => [[plate([[0, -.7], [2.7 * k, -1.2], [2.9 * k, -.75], [.5, .9], [0, .9]].map(([x, y]) => [x * s, y]), .08), 'f_vio', [s * .55, 0, 0], [H, 0, 0].map((v, i) => i === 1 ? -s * up : v)], [plate([[0, .62], [.5, .62], [2.9 * k, -.95], [2.8 * k, -1.1], [.5, .45], [0, .45]].map(([x, y]) => [x * s, y]), .12), 'white', [s * .55, 0, 0], [H, -s * up, 0]]]; KIT.f_wing = mergeOf([...wing(1, .85, .12), ...wing(-1, .85, .12), [box(1.3, .16, .7), 'gun', [0, -.05, 0]]]);
  const bw = s => [[plate([[0, 0], [1.1, 1.5], [2.6, 2.3], [2.2, 1.1], [1.9, .3], [.9, -.5]].map(([x, y]) => [x * s, y]), .08), 'f_vio', [s * .25, 0, 0], [0, s * .35, 0]], [plate([[0, .1], [1.1, 1.6], [2.6, 2.4], [2.55, 2.2], [1.15, 1.38], [.1, 0]].map(([x, y]) => [x * s, y]), .13), 'white', [s * .25, 0, 0], [0, s * .35, 0]]]; KIT.f_wingb = mergeOf([-1, 1].map(s => { const q = new THREE.Matrix4().makeRotationZ(-s * .75); return bw(s).map(([g, m, p, a]) => { g.rotateY(a[1]).translate(...p).applyMatrix4(q); return [g, m]; }); }).flat());
  // boots: the tyre of the set, on a foot
  const sole = m => [[box(.56, .12, 1.05), 'f_rub', [0, 0, 0]], [box(.6, .05, 1.1), m, [0, .07, 0]]], low = g => g.translate(0, -.44, .2); KIT.f_bspike = low(mergeOf([...sole('steel'), ...[-.2, .2].flatMap(x => [-.36, 0, .36].map(z => [new THREE.ConeGeometry(.08, .3, 5), 'steel', [x, -.16, z], [Math.PI, 0, 0]])), ...[-.18, .18].map(x => [new THREE.ConeGeometry(.09, .5, 5), 'steel', [x, .04, .74], [H, 0, 0]])])); KIT.f_blug = low(mergeOf([...sole('pity'), ...[-.38, 0, .38].map(z => [box(.74, .2, .22), 'f_rub', [0, -.1, z]])])); KIT.f_bgroove = low(mergeOf([...sole('f_blue'), ...[-.3, 0, .3].map(z => [box(.62, .05, .08), 'f_blue', [0, -.07, z]])])); KIT.f_bsmooth = low(mergeOf(sole('hot')));
  const corner = (m, t) => two(s => [-2, 2].flatMap(z => [[rod(.19, .13, 18), m, [s * 1.5, .40, z * 1.08]], [rod(.08, .17, 10), t, [s * 1.5, .40, z * 1.08]], [box(.42, .05, .09), 'steel', [s * 1.3, .40, z * 1.04]]])); KIT.f_guard = mergeOf(corner('f_rub', 'hot')); KIT.f_push = mergeOf(corner('steel', 'mint'));
}
const HEADBEAM = 'void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 1.6), k = smoothstep(0., .9, u.y); gl_FragColor = vec4(color * f * k * k * fade, 1.); }';
const wear = (r, n) => (r.wearM ||= {})[n] ||= (() => { const m = new THREE.Mesh(KIT[n.split('/')[0]], toyMat); m.castShadow = true; m.userData.keep = true; m.visible = false; return m; })(), seat = (m, home, p, a) => { if (m.parent !== home) home.add(m); m.position.set(...p); m.rotation.set(...a); };
function fitLook(r, dt) {
  const b = r.body; if (!b.lean || !r.fit) return; fitKit(); tyreKit(); const robot = b.m > .72, mid = b.m > .1 && b.m < .72, W = r.wearM ||= {}, human = mine(r), show = !mid && !(r.cloak > 0) && !(r.wreck > 0) && (human || away(r, me) < 70), key = r.fitV + (robot ? 'r' : 'c'); if (r.fitV !== r.worn) { r.wornAt = clock; r.worn = r.fitV; }
  for (const n in W) W[n].visible = false; if (show && dressing()) {
    const pulse = r.swapT > 0 ? 1 + Math.sin(r.swapT / .6 * Math.PI) * .6 : 1, put = (n, home, p, a = [0, 0, 0]) => { if (!home) return null; const m = wear(r, n); seat(m, home, p, a); m.visible = true; m.scale.setScalar(pulse); return m; }, I = WEAR[r.fit.item];
    const T = b.car?.kit?.tops, deep = r.fit.ride === 'high' ? .38 : r.fit.ride === 'low' ? -.15 : 0; if (I && !robot) { const at = [...I.car[1]]; at[1] += deep; if (T && r.fit.item === 'lamp') at[1] = Math.max(at[1], T.roof + .42 + deep); if (T && r.fit.item === 'prop') at[2] = Math.min(at[2], T.back - .35); if (T && r.fit.item === 'mag') at[2] = Math.max(at[2], T.front - .1); const m = put(I.car[0], b.lean, at); if (r.fit.item === 'prop') m.rotation.z = clock * (r.tn.g === 'wet' ? 30 : 6); } else if (I) I.bot.forEach(([bone, g, p, a], i) => { const m = put(g + '/' + i, b.robot.by[bone], p, a); if (m && r.fit.item === 'prop') m.rotation.z = clock * 14; });
    if (human) { if (robot) for (const s of ['L', 'R']) put(`${BOOT[r.fit.tyre]}/${s}`, b.robot.by['foot_' + s], [0, 0, 0]); else { for (const s of ['front_L', 'front_R', 'rear_L', 'rear_R']) { const n = 'wheels_' + s, w = b.car.kit?.wheels?.[n]; if (!w) continue; const m = put(`ty_${r.fit.tyre}/${s}`, b.car.by[n], [0, 0, 0]), k = TYRESIZE[r.fit.tyre] * pulse; m.scale.set(w.w * pulse, w.r * k, w.r * k); } put(r.fit.roll === 'push' ? 'f_push' : 'f_guard', b.lean, [0, 0, 0]); } }
  }
  if (human) { const on = show && !cine && sees(r) && (NIGHT.value > .45 || r.rail.world === 'cave' || r.rail.world === 'garden' && isDark(r.lap)); let m = r.beam; if (!m && (on || warming)) { m = r.beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, 5.4, 30, 20, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 17), energy(HEADBEAM)); m.material.uniforms.color.value.copy(HDR(0xfff0b8, .5)); m.renderOrder = 6; r.root.add(m); } if (m) { m.visible = on; m.position.set(0, robot ? 4 : 1.5, 0); m.rotation.x = .045; } }
}
// the body rides higher or lower; the wheels stay where the road is
function fitRide(r) { if (!r.fit || r.body.m > 0 || !r.body.car) return; if (!dressing()) return; const d = r.fit.ride === 'high' ? .38 : r.fit.ride === 'low' ? -.15 : 0, W = r.body.car.kit?.wheels, up = W?.wheels_rear_L ? W.wheels_rear_L.r * (TYRESIZE[r.fit.tyre] - 1) : 0; for (const b of r.body.car.bones) b.position.y += b.name.startsWith('wheels') ? up : d + up; }
// with wings: where the jump will come down
function drawLanding(put) { const r = me; if (!r.air || r.fit?.item !== 'wing' || r.h < 1.2 || r.rail.gap(r.s) || r.cut || r.done) return; const g = GRAV * .66, t = (r.vh + Math.sqrt(Math.max(0, r.vh * r.vh + 2 * g * r.h))) / g, o = walk(r, r.v * t, r.tx), a = o.rail.at(o.s, o.x, .15, ptmp); put('h_ring', a.p, basis(a, Q4), 1.5 + Math.sin(clock * 12) * .15); }
// everything a set-up can show, made before the race so that nothing is prepared during it
function fitRehearse() { fitKit(); pitKit(); const was = me.fit, vis = PIT.m.visible; for (const v in FIT.item.o) { me.fit = { ...was, item: v }; fitLook(me, 0); } for (const v in TYRE3) { me.fit = { ...was, tyre: v }; fitLook(me, 0); } PIT.m.visible = true; meet(); PIT.m.visible = vis; me.fit = was; }

// ---- after the race ---------------------------------------------------------------------------------------------------------------------
let fitNews = ''; function fitWon(place) { fitNews = ''; const q = PRIZE[TRACK.id]; if (place !== 1 || !q || haveFit(...q)) return; (profile.kit ||= {})[q[0] + q[1]] = 1; fitNews = `ได้${fitN(...q)}แล้ว ใส่ได้ในหน้าจูนรถ`; }
function fitAdvice() { if (fitNews) return fitNews; if (me.slipT < 5) return ''; const k = COURSE.k, late = LAPS > 1 && !me.pitted && !sameFit(me.fit, me.fitB), n = Math.round(me.slipT); if (late) return `ลื่นไป ${n} วินาที รอบหน้าลองเข้าพิต`; const q = bestFit(k, false), m = q.miss.find(e => e[0] === 'tyre'); return m ? `ลื่นไป ${n} วินาที ${fitN(m[0], m[1])}จะช่วยได้` : byHand(k) ? `ลื่นไป ${n} วินาที ลองกดจัดให้อัตโนมัติ` : ''; }
// the small mark by the gauges: what is under the wheels, and whether the tyres like it
function fitHud() { const t = me.tn, b = $('grd'), key = t.g + t.bad + (me.fit.item) + me.fitV; if (b.v === key) return; b.v = key; b.dataset.bad = t.bad ? 1 : ''; b.style.setProperty('--g', GROUND[t.g].c); b.innerHTML = `${svg(FIT.tyre.o[me.fit.tyre].i)}<span>${GROUND[t.g].n}</span>`; }

// ---- the set-up screen ------------------------------------------------------------------------------------------------------------------
const Fit = (() => {
  let k = 0, late = false, slot = 'tyre'; const rivalsAt = () => { nextUp = upNext(); return nextUp; }, bar = S => `<i class="fxBar">${Object.keys(GROUND).filter(g => S[g] > .01).map(g => `<u style="flex:${S[g].toFixed(3)};background:${GROUND[g].c}"></u>`).join('')}</i>`, keyOf = S => Object.keys(GROUND).filter(g => S[g] > .04).sort((a, b) => S[b] - S[a]).map(g => `<span style="--g:${GROUND[g].c}">${GROUND[g].n} ${pct(S[g])}</span>`).join('');
  const first = () => statsOf(k, 0, Math.max(0, LAPS - 2));
  function open(t) { k = t; if (LAPS < 2) late = false; slot = 'tyre'; spinA = 2.3; paint(); }
  // the strip under a course in the list, and the button that leads here
  function chip(t) { const A = myFit(t, false); $('lkFitI').innerHTML = ['tyre', 'ride', 'item'].map(s => svg(FIT[s].o[A[s]].i)).join(''); $('lkFitT').textContent = byHand(t) ? 'จูนเอง' : 'อัตโนมัติ'; }
  const strip = t => bar(statsOf(t, 0, Math.max(0, LAPS - 2)));
  function paint() {
    const S = first(), c = CHANGE[TRACKS[k].id], A = myFit(k, late), best = bestFit(k, late), hand = !!profile.fits?.[fitKey(k, late)], me2 = CARS[profile.pick];
    $('fxTrack').innerHTML = `<h3>${TRACKS[k].name}</h3>${bar(S)}<p class="fxKey">${keyOf(S)}</p>${LAPS > 1 ? `<p class="fxTurn"><small>รอบสุดท้าย</small><b>${c.n}</b></p>` : ''}<p class="fxCar">${me2.name}ถนัด${GROUND[HOME[me2.id]].n}</p>`;
    $('fxRivals').innerHTML = rivalsAt().map(i => { const q = rivalFit(i, k), on = late && q.pit ? q.B : q.A, w = weakOf(q.pit && LAPS > 1 ? q.B : q.A, k); return `<li aria-label="${CARS[i].name} ${fitN('tyre', on.tyre)} ${w ? 'แพ้' + GROUND[w].n : 'พร้อมทุกช่วง'}"><img src="${carImg(CARS[i])}" alt="">${svg(FIT.tyre.o[on.tyre].i)}<small class="${w ? 'weak' : ''}">${w ? `แพ้${GROUND[w].n.replace('ทาง', '')}` : 'พร้อม'}</small></li>`; }).join('');
    wearNow(A); $('fxTabs').hidden = LAPS < 2; [...$('fxTabs').children].forEach((b, i) => b.setAttribute('aria-selected', !!i === late)); $('fxAuto').setAttribute('aria-pressed', !hand);
    $('fxSlots').replaceChildren(...SLOTK.map(s => { const b = document.createElement('button'), o = FIT[s].o[A[s]]; b.innerHTML = `<small>${FIT[s].n}</small>${svg(o.i)}<b>${o.n}</b>`; b.setAttribute('aria-pressed', s === slot); b.onclick = () => { beep(900, 500, .05, .07, 'square'); slot = s; paint(); }; return b; }));
    const L = $('fxOpts'), keep = L.scrollLeft, same = L.dataset.s === slot; L.dataset.s = slot; L.replaceChildren(...Object.entries(FIT[slot].o).map(([v, o]) => { const b = document.createElement('button'), own = haveFit(slot, v), rec = best.set[slot] === v, from = wonAt(slot, v); b.innerHTML = `${svg(o.i)}<b>${o.n}</b><span class="up">${o.up}</span><span class="dn">${o.dn}</span>${own ? '' : `<span class="lock">ชนะ${TRACKS.find(t => t.id === from).name}<br>หรือซื้อ ${nutTag(KITPRICE)}</span>`}${rec ? '<em>แนะนำ</em>' : ''}`; b.className = own ? '' : 'off'; b.setAttribute('aria-pressed', A[slot] === v); b.onclick = () => own ? pick(v) : buy(v, b); return b; })); L.scrollLeft = same ? keep : 0;
    const m = best.miss[0]; $('fxWhy').innerHTML = `<b>${hand ? 'คุณจัดเอง' : 'จัดให้แล้ว'}</b> ${hand && A[slot] !== best.set[slot] ? `ช่องนี้แนะนำ${fitN(slot, best.set[slot])} เพราะ${best.why[slot]}` : `${fitN(slot, A[slot])}: ${hand && A[slot] !== best.set[slot] ? '' : best.why[slot]}`}${m ? `<small>ถ้ามี${fitN(m[0], m[1])}จะดีกว่านี้ (${m[2]})</small>` : ''}`; chip(k);
  }
  function pick(v) { const A = myFit(k, late); A[slot] = v; (profile.fits ||= {})[fitKey(k, late)] = A; save(); beep(620, 820, .07, .12, 'triangle'); paint(); }
  let asking = ''; const wearNow = A => { if (me) { me.fit = A; me.fitV = (me.fitV || 0) + 1; me.swapT = .6; } };
  // a locked part is tried on at the first tap, whether or not there is money for it
  function buy(v, b) { const key = slot + v; wearNow({ ...myFit(k, late), [slot]: v }); if (profile.coins < KITPRICE) { toast(`ขาดอีก ${KITPRICE - profile.coins} น็อต`); beep(200, 140, .15, .2); return; } if (asking !== key) { asking = key; b.querySelector('.lock').textContent = `แตะอีกครั้งเพื่อซื้อ ${KITPRICE} น็อต`; setTimeout(() => { if (asking === key) { asking = ''; if (window.Lobby?.at === 'fit') paint(); } }, 2600); return; } asking = ''; profile.coins -= KITPRICE; (profile.kit ||= {})[key] = 1; ready(); paintTop(); pick(v); toast(`ได้${fitN(slot, v)}แล้ว`); }
  function auto2() { if (profile.fits) { delete profile.fits[fitKey(k, false)]; delete profile.fits[fitKey(k, true)]; } save(); ready(); paint(); toast('จัดชุดที่เหมาะกับสนามให้แล้ว'); }
  $('fxAuto').onclick = auto2; [...$('fxTabs').children].forEach((b, i) => b.onclick = () => { late = !!i; beep(900, 500, .05, .07, 'square'); paint(); });
  // the car stands beside the choices, turned to the side that shows the slot being chosen; it can be turned by hand
  let spinA = 2.3, spin = 0, held = null; const FACE = { tyre: .95, ride: 1.35, cog: 2.5, roll: .8, item: 2.45 }, turnTo = () => slot === 'item' && myFit(k, late).item === 'mag' ? .5 : FACE[slot];
  const turn = () => { if (held === null) { spinA += (turnTo() + Math.sin(clock * .7) * .16 - spinA) * .06; } return spinA + spin; };
  function look() { if (me.swapT > 0) me.swapT = Math.max(0, me.swapT - 1 / 60); const [w, h] = view, tall = h > w, p = me.p, d = tall ? 20.5 : 11.8; camera.up.set(0, 1, 0); camera.position.set(p.x, p.y + d * .27, p.z + d * .96); camera.lookAt(p.x + (tall ? 0 : 6.1 * w / h / 2.16), p.y + (tall ? -3.9 : 1.75), p.z); camera.fov = 50; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
  { const T = $('fxCarPad'); T.addEventListener('pointerdown', e => { held = e.clientX; try { T.setPointerCapture(e.pointerId); } catch {} }); T.addEventListener('pointermove', e => { if (held === null) return; spin += (e.clientX - held) * .011; held = e.clientX; }); for (const n of ['pointerup', 'pointercancel']) T.addEventListener(n, () => held = null); }
  return { open, chip, strip, turn, look };
})();

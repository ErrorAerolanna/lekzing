// All sound is made here, live: engine, turbo, tyres, crashes, weapons, crowd and music.
const snd = { on: store.get('sound', true), music: store.get('music', true) };
function audioStart() {
  if (snd.ctx) { if (snd.ctx.state !== 'running') snd.ctx.resume?.(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';   // iPhone: play even with the ringer switch off
    const c = snd.ctx = new C(), out = snd.out = c.createGain(), comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; out.gain.value = snd.on ? .85 : 0; out.connect(comp).connect(c.destination);
    const nb = snd.noise = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const lp = snd.lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2; const eg = snd.eg = c.createGain(); eg.gain.value = 0; lp.connect(eg).connect(out);
    snd.o = [['sawtooth', 1], ['square', .5], ['sawtooth', 1.008]].map(([t, k]) => { const o = c.createOscillator(); o.type = t; o.k = k; o.connect(lp); o.start(); return o; });
    const loop = (type, f, q) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return { b, g }; };
    snd.tyre = loop('bandpass', 1500, 5); snd.wind = loop('highpass', 1800, .5); snd.jet = loop('bandpass', 500, .8); snd.crowd = loop('bandpass', 950, .7);
    const w = snd.whine = c.createOscillator(), wg = snd.wg = c.createGain(); w.type = 'triangle'; wg.gain.value = 0; w.connect(wg).connect(out); w.start();
    snd.mus = c.createGain(); snd.mus.gain.value = snd.music ? .3 : 0; snd.mus.connect(out); snd.step = 0; snd.next = 0;
    if (c.state !== 'running') c.resume?.();
  } catch { snd.ctx = null; }
}
addEventListener('pointerup', () => { if (snd.ctx && snd.ctx.state !== 'running' && !document.hidden) snd.ctx.resume?.(); });
function beep(f0, f1, len, vol = .25, type = 'square', at = 0, bus) { const c = snd.ctx, n = bus ? 1 : near(); if (!c || n < .03) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol * n, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(bus || snd.out); o.start(t); o.stop(t + len); }
function hiss(f, len, vol = .4, at = 0, to = .4, bus) { const c = snd.ctx, n = bus ? 1 : near(); if (!c || n < .03) return; const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at; s.buffer = snd.noise; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f * to, t + len); g.gain.setValueAtTime(vol * n, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b).connect(g).connect(bus || snd.out); s.start(t, Math.random() * .5); s.stop(t + len); }
const buzz = ms => { if (warming) return; if (store.get('vib', true)) try { navigator.vibrate?.(ms); } catch {} };
const boostSound = () => { hiss(500, .25, .9, 0, 6); hiss(2600, 1.3, .5, .12, .25); beep(160, 1500, .5, .16, 'sawtooth'); beep(70, 38, .5, .7, 'sine'); beep(1500, 2600, .9, .05, 'triangle', .2); };
const blowoff = () => { hiss(4200, .22, .4); hiss(3000, .2, .3, .1); };
const shiftSound = () => { for (let i = 0; i < 6; i++) { beep(700 + i * 180, 420 + i * 90, .045, .14, 'square', i * .055); hiss(5200, .03, .35, i * .055); } beep(140, 640, .34, .14, 'sawtooth'); hiss(1500, .16, .8, .4); beep(420, 180, .3, .22, 'triangle', .4); beep(95, 45, .25, .8, 'sine', .4); };
const clang = (k = 1) => { for (const f of [523, 787, 1240, 1873]) beep(f, f * .96, .22, .09 * k, 'triangle'); hiss(3200, .1, .5 * k); };
const crashSound = k => { hiss(900, .4, .9 * k, 0, .2); hiss(4200, .16, .6 * k); beep(150, 36, .3, .9 * k, 'sine'); clang(k); };
const clash = () => { clang(1); beep(240, 70, .14, .5, 'square'); };
const boom = (k = 1) => { beep(130, 26, .8, k, 'sine'); hiss(700, .9, .9 * k, 0, .1); hiss(2600, .25, .5 * k); };
const thunder = () => { hiss(6000, .1, .9); hiss(1200, .7, .8, .04, .1); beep(90, 30, .5, .7, 'sawtooth'); };
const sliceSound = m => { const b = m === 'final' || m === 'spin' || m === 'dive'; hiss(b ? 2600 : 3800, b ? .34 : .2, .8, 0, 2); hiss(7000, .1, .4, .04); beep(b ? 1700 : 1300, 320, b ? .26 : .15, .1, 'sawtooth'); };
const ultSound = () => { beep(110, 880, 1.3, .16, 'sawtooth'); beep(111.5, 890, 1.3, .16, 'sawtooth'); hiss(400, 1.4, .5, 0, 9); for (const [i, n] of [[0, 392], [.18, 523], [.36, 659], [.54, 784]]) for (const k of [1, 1.5, 2]) beep(n * k, n * k, i === .54 ? .9 : .17, .09, 'sawtooth', i); };
let ear = 1; const near = () => ear;     // 1 for the player's own sounds, less for things far away
const heard = (p, f) => { ear = clamp(1 - (p.p || p).distanceTo(me.p) / 90, 0, 1) * .55; f(); ear = 1; };
const windSound = () => { hiss(500, .7, .9, 0, 7); hiss(5200, .5, .35, .05, .4); beep(70, 34, .5, .8, 'sine'); };
const cutSound = () => { hiss(9000, .12, .8, 0, .5); beep(3100, 900, .32, .1, 'sawtooth'); beep(4200, 3900, .5, .05, 'sine'); beep(95, 30, .4, .9, 'sine'); hiss(500, .5, .7, .03, .2); };
const whirl = () => { for (let i = 0; i < 7; i++) hiss(1500 + (i % 2) * 900, .12, .4, i * .11, 1.8); };
let coinN = 0, coinT = 0; const coinSound = () => { coinN = clock - coinT < .5 ? Math.min(12, coinN + 1) : 0; coinT = clock; const f = 1175 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][coinN] / 24); beep(f, f, .06, .1, 'square'); beep(f * 1.5, f * 1.5, .16, .09, 'square', .05); }, boxSound = () => [784, 988, 1319, 1568].forEach((f, i) => beep(f, f, .1, .12, 'triangle', i * .05)), warpSound = () => { hiss(300, 1, .9, 0, 14); beep(120, 1900, .7, .16, 'sawtooth'); beep(60, 30, .8, .8, 'sine'); }, fanfare = () => [[0, 523], [.12, 659], [.24, 784], [.36, 1047], [.6, 880], [.72, 1047]].forEach(([t, f]) => { for (const k of [1, 1.5, 2]) beep(f * k, f * k, t === .72 ? .9 : .14, .08, 'sawtooth', t); });
const ready = () => { beep(988, 988, .09, .1, 'sine'); beep(1480, 1480, .22, .1, 'sine', .08); };
function musicBus() {      // room echo and a low-pass filter that opens with speed
  const c = snd.ctx, n = c.sampleRate * 1.8, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6; }
  const v = c.createConvolver(), w = snd.wet = c.createGain(), f = snd.filt = c.createBiquadFilter(); v.buffer = ir; w.gain.value = .35; f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 3; f.connect(snd.mus); f.connect(w); w.connect(v).connect(snd.mus);
}
function note(h, len, vol, at, spread = 7, type = 'sawtooth') { const c = snd.ctx, t = c.currentTime + at, g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + len); g.connect(snd.filt); for (const d of [-spread, 0, spread]) { const o = c.createOscillator(); o.type = type; o.frequency.value = h; o.detune.value = d; o.connect(g); o.start(t); o.stop(t + len); } }
function sing() {
  if (!snd.ctx || !snd.o || snd.ctx.state !== 'running') return; const c = snd.ctx, t = c.currentTime, R = me, on = state === 'race' || state === 'count' ? 1 : 0, live = state === 'race' && !R.ult && !(R.wreck > 0), u = clamp(R.v / 98, 0, 1), gear = Math.min(4, Math.floor(u * 5)), rev = state === 'count' ? .25 + Math.abs(Math.sin(clock * 5)) * .5 : u * 5 - gear, bot = R.form === 'robot';
  if (!snd.filt) musicBus();
  const f = (bot ? 40 : 52) + gear * 13 + rev * 74 + (R.boost > 0 ? 45 : 0); for (const o of snd.o) o.frequency.setTargetAtTime(f * o.k, t, .03); snd.lp.frequency.setTargetAtTime(300 + rev * 900 + u * 1100, t, .04);
  snd.eg.gain.setTargetAtTime(on * (R.ult ? .04 : R.wreck > 0 ? 0 : .13), t, .06); snd.tyre.g.gain.setTargetAtTime(live && R.slide > 0 && !R.air ? .34 : live && R.rub > 0 ? .22 : 0, t, .04); snd.tyre.b.frequency.setTargetAtTime(1100 + Math.abs(R.beta) * 900, t, .05); snd.wind.g.gain.setTargetAtTime(live ? u * u * .2 : 0, t, .1);
  const b = live && (R.boost > 0 || R.dash); snd.jet.g.gain.setTargetAtTime(b ? .5 : bot && live ? .14 : 0, t, .05); snd.jet.b.frequency.setTargetAtTime(b ? 900 : 300, t, .3); snd.wg.gain.setTargetAtTime(live ? (b ? .04 : u * .012) : 0, t, .08); snd.whine.frequency.setTargetAtTime(900 + u * 1500 + (b ? 900 : 0), t, .1); snd.crowd.g.gain.setTargetAtTime(0, t, .2); if (snd.was && !b && live) blowoff(); snd.was = b;
  if (state !== 'race' || !snd.music) { snd.next = 0; return; } if (!snd.next || snd.next < t - .3) snd.next = t + .05;
  snd.filt.frequency.setTargetAtTime(R.ult ? 350 : 700 + u * 2600 + (b ? 2500 : 0), t, .25);
  const len = 60 / 152 / 4, hz = n => 55 * 2 ** (n / 12); while (snd.next < t + .16) {
    const n = snd.step++, i = n % 16, bar = Math.floor(n / 16), at = snd.next - t, root = [10, 5, 7, 2][Math.floor(bar / 2) % 4], m = snd.mus, full = bar % 16 > 7 || R.robotT > 0 || LAPS > 1 && R.lap >= LAPS - 1;
    if (i % 4 === 0) { beep(170, 40, .16, 1.1, 'sine', at, m); hiss(3500, .012, .5, at, .8, m); } if (i % 8 === 4) { hiss(1700, .19, .9, at, .5, m); hiss(5200, .1, .5, at + .01, .7, m); beep(200, 120, .09, .35, 'triangle', at, m); } if (i % 4 === 2) hiss(9500, .07, .4, at, .9, m); else if (full) hiss(10500, .025, .2, at, .9, m);
    if (i % 4) note(hz(root) * (i % 8 === 7 ? 2 : 1), len * 1.5, .26, at, 9); if (i === 0 && bar % 2 === 0) for (const k of [12, 19, 24, 27 + (root === 7 ? 0 : 1)]) note(hz(root + k), len * 30, .05, at, 14);
    if (full) { const arp = [24, 28, 31, 36, 31, 28, 36, 40], hook = [36, -1, 36, 38, -1, 40, -1, 43, 41, -1, 40, -1, 38, -1, 36, -1, 34, -1, 36, 38, -1, 41, -1, 40, 38, -1, 36, -1, 33, -1, 36, -1][n % 32]; if (hook > 0) note(hz(hook + 12), len * 2.4, .085, at, 4, 'square'); if (i % 2 === 0 || i % 16 === 7) note(hz(root + arp[(n >> 1) % 8]), len * 2, .08, at, 5); } snd.next += len;
  }
}

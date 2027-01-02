// Each place plays its own song from a file. The race song in five layers (build/music.js) is the spare: it is only fetched and heard if a file cannot be played.
const MUSIC = .46, song = { L: {}, ok: false, heat: 0, was: '' };
async function songLoad() {
  if (song.asked || !snd.ctx) return; song.asked = true;
  try { const D = await json('assets/song.json'), c = snd.ctx; song.pre = D.pre; song.len = D.len; for (const k in D.L) { const s = atob(D.L[k]), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); D.L[k] = null; song.L[k] = { buf: await new Promise((y, n) => { const p = c.decodeAudioData(b.buffer, y, n); p?.catch?.(n); }), g: c.createGain() }; song.L[k].g.gain.value = 0; song.L[k].g.connect(snd.filt); } song.ok = true; }
  catch (e) { console.warn('song', e); setTimeout(() => { song.asked = false; }, 15000); }
}
// All layers start on the same sample, so they can never drift apart.
function songFrom(bar, wait = .03) { const c = snd.ctx, t = c.currentTime + wait; for (const k in song.L) { const l = song.L[k]; try { l.s?.stop(t); } catch {} const s = l.s = c.createBufferSource(); s.buffer = l.buf; s.loop = true; s.loopStart = song.pre; s.loopEnd = song.pre + song.len; s.playbackRate.value = 1; s.connect(l.g); s.start(t, song.pre + bar * 1.5); } }
// Which song belongs where: place -> a .json holding { a: base64 audio, from, to } (the part that repeats, in seconds).
// build/suno.py makes these files: it evens out the loudness and finds where the song can jump back on the beat.
const SONGS = Object.fromEntries(['title', 'menu', 'garden', 'kitchen', 'market', 'toy', 'ruin', 'boss', 'win'].map(n => [n, `assets/song-${n}.json`]));
const MIX = { menu: { base: .3, phin: .8, cut: 2400, rate: 1 }, garden: { base: 1, gtr: 1, phin: .85, hot: 1, fin: 1, rate: 1 }, kitchen: { base: .95, gtr: .3, phin: 1.15, hot: .9, fin: 1, rate: 1 }, market: { base: 1.05, gtr: .55, phin: 1.15, hot: 1, fin: 1.1, rate: 1.0595 }, toy: { base: .85, gtr: 0, phin: 1.2, hot: .9, fin: .9, rate: 1.1225 }, boss: { base: 1.1, gtr: 1.15, phin: .5, hot: 1.1, fin: .9, all: true, rate: 1.0595 } }; MIX.title = MIX.win = MIX.menu; MIX.ruin = MIX.garden;
const PICKS = [['', 'ตามสนาม'], ['garden', 'โต๊ะเรียน'], ['kitchen', 'โลกครัว'], ['market', 'ตลาดและงานวัด'], ['toy', 'ร้านของเล่น'], ['ruin', 'เมืองโบราณ'], ['boss', 'บอส']]; let songPick = clamp(store.get('songPick', 0), 0, PICKS.length - 1), opening = true;
// The title song is the first thing heard and goes on over the main menu, until the player goes anywhere else.
const raceSong = () => PICKS[songPick][0] || (SONGS[TRACK.world] ? TRACK.world : ({ bench: 'garden', beach: 'market', tank: 'kitchen', loft: 'toy', rain: 'garden' })[TRACK.world] || 'kitchen');
function placeNow() {
  const at = window.Lobby?.at; if (state !== 'load' && (state !== 'menu' || tuning || at === 'pick' || at === 'setup')) opening = false;
  if (state === 'menu' || state === 'load') return song.try > 0 && PICKS[songPick][0] ? PICKS[songPick][0] : opening ? 'title' : 'menu';
  if (BOSS && !BOSS.end && state === 'race') return 'boss'; return (state === 'end' || me.done) && me.place === 1 ? 'win' : raceSong();
}
// Unpacked songs are big, so at most two are kept: the one playing and the one most likely to be next.
const tapes = new Map();
function tape(place) {
  let m = tapes.get(place); if (m) { tapes.delete(place); tapes.set(place, m); return m; } const c = snd.ctx; m = { bad: 0 }; tapes.set(place, m); for (const k of tapes.keys()) if (tapes.size > 2 && k !== song.F?.place && k !== place) tapes.delete(k);
  m.wait = (async () => {
    const D = await json(SONGS[place]), s = atob(D.a), b = new Uint8Array(s.length); D.a = null; for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i);
    const open = (q, d) => new Promise((y, n) => { const p = q.decodeAudioData(d, y, n); p?.catch?.(n); }); let buf;      // unpacked at the file's own 32 kHz it takes a third less memory
    try { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; buf = await open(new O(2, 32000, 32000), b.buffer.slice(0)); } catch { buf = await open(c, b.buffer); } m.buf = buf; m.from = D.from || 0; m.to = D.to || buf.duration; return m;
  })(); m.wait.catch(e => { console.warn('song', place, e); m.bad = performance.now(); }); return m;
}
function songStop(F, t = .35) { const c = snd.ctx; if (!F?.s) return; F.g.gain.cancelScheduledValues(c.currentTime); F.g.gain.setTargetAtTime(0, c.currentTime, t); setTimeout(() => { try { F.s.stop(); } catch {} F.g.disconnect(); }, t * 6000); }
// The old song goes on until the new one is ready, so a slow connection never leaves silence. Coming back to a song goes past its opening.
function songPlay(place, seen) {
  const m = tape(place); if (m.bad) { if (performance.now() - m.bad > 20000) tapes.delete(place); return; } if (!m.buf || song.F?.place === place) return;
  const c = snd.ctx, F = { place, m, g: c.createGain(), s: c.createBufferSource() }, old = song.F; F.g.gain.value = 0; F.g.connect(snd.filt); F.s.buffer = m.buf; F.s.loop = true; F.s.loopStart = m.from; F.s.loopEnd = m.to; F.s.connect(F.g); F.s.start(c.currentTime + .02, seen ? m.from : 0); song.F = F; songStop(old, place === 'boss' || place === 'win' ? .12 : .35);
}
function songStep(dt) {
  const c = snd.ctx, t = c.currentTime, R = me;
  const race = state === 'race', count = state === 'count', done = state === 'end' || R.done, last = race && LAPS > 1 && R.lap >= LAPS - 1; if (song.try > 0) song.try -= dt;
  const place = placeNow(), M = MIX[place] || MIX.garden, want = !snd.music ? '' : count ? 'count' : race ? 'race' : done && state !== 'menu' ? song.was || 'menu' : 'menu'; if (want !== song.was) { if (!song.ok) ; else if (want === 'race') songFrom(0); else if (want === 'menu') songFrom(16); song.was = want; }
  if (snd.music) { if (song.place !== place) { if (song.place === 'menu' || song.place === 'title' || place === 'menu') song.seen = {}; song.place = place; } songPlay(place, song.seen?.[place]); if (song.F?.place === place) (song.seen ||= {})[place] = true; }
  // get the next song ready: the track's while the race is being set up, the boss's during the countdown, the winner's near the end
  if (snd.music && song.F?.place === place) { const nx = state === 'menu' && window.Lobby?.at === 'setup' ? raceSong() : count && place !== 'boss' ? 'boss' : race && place !== 'boss' && R.place === 1 && R.prog > COURSE.total * LAPS * .9 ? 'win' : ''; if (nx && nx !== place && !tapes.has(nx)) tape(nx); }
  const spare = snd.music && tapes.get(place)?.bad; if (spare && !song.ok) songLoad(); if (song.ok && !song.run) { song.run = true; songFrom(0); } const own = !!song.F && !spare, shown = want === 'menu' && song.try > 0; if (spare && song.F) { songStop(song.F); song.F = null; }
  const hot = race ? M.all ? 1 : clamp(R.combo / 10, 0, 1) * .75 + (R.robotT > 0 ? .35 : 0) + (R.boost > 0 ? .1 : 0) + (last ? .3 : 0) : 0; song.heat += (Math.min(1, hot) - song.heat) * (1 - Math.exp(-dt * (hot > song.heat ? 2.2 : .5))); const h = song.heat, up = (a, b) => ease(clamp((h - a) / (b - a), 0, 1));
  const G = !snd.music || own ? {} : want === 'menu' && !shown ? M : count ? { base: .22 } : done ? { base: .6, gtr: .5, phin: .9 } : { base: M.base, gtr: M.gtr, phin: M.phin * (.8 + .2 * up(.1, .4)), hot: M.hot * (shown ? .6 : up(.12, .5)), fin: M.fin * (last ? 1 : up(.62, .9) * .8) };
  const low = R.wreck > 0 || R.stun > .2, sub = race && R.rail?.mood === 'deep'; for (const k in song.L) { const l = song.L[k]; l.g.gain.setTargetAtTime((G[k] || 0) * (R.ult && race ? .5 : 1), t, count || k === 'base' ? .12 : .35); if (l.s) l.s.playbackRate.setTargetAtTime(M.rate * (last ? 1.0595 : 1), t, .3); }
  if (own) { const quiet = place === 'win' ? 1.35 : count ? 1.1 : want === 'menu' ? .9 : done ? .75 : 1.3 + .25 * h; song.F.g.gain.setTargetAtTime(!snd.music ? 0 : quiet * (R.ult && race ? .5 : 1), t, .25); song.F.s.playbackRate.setTargetAtTime(last && !done ? 1.0595 : 1, t, .5); }
  snd.filt.frequency.setTargetAtTime(want === 'menu' && !shown ? own ? 18000 : M.cut || 2400 : count ? own ? 900 : 260 : race && low ? 420 : sub ? 1500 : done ? place === 'win' ? 18000 : 5000 : 18000, t, low ? .05 : .25);
}
addEventListener('pointerup', () => audioStart(), { once: true });

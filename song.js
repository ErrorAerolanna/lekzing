// The race song in five layers that run side by side (build/music.js makes them). How hot the race is decides which ones are heard.
const MUSIC = .46, song = { L: {}, ok: false, heat: 0, was: '' };
async function songLoad() {
  if (song.asked || !snd.ctx) return; song.asked = true;
  try { const D = await json('assets/song.json'), c = snd.ctx; song.pre = D.pre; song.len = D.len; for (const k in D.L) { const s = atob(D.L[k]), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); D.L[k] = null; song.L[k] = { buf: await new Promise((y, n) => { const p = c.decodeAudioData(b.buffer, y, n); p?.catch?.(n); }), g: c.createGain() }; song.L[k].g.gain.value = 0; song.L[k].g.connect(snd.filt); } song.ok = true; }
  catch (e) { console.warn('song', e); setTimeout(() => { song.asked = false; }, 15000); }
}
// All layers start on the same sample, so they can never drift apart.
function songFrom(bar, wait = .03) { const c = snd.ctx, t = c.currentTime + wait; for (const k in song.L) { const l = song.L[k]; try { l.s?.stop(t); } catch {} const s = l.s = c.createBufferSource(); s.buffer = l.buf; s.loop = true; s.loopStart = song.pre; s.loopEnd = song.pre + song.len; s.playbackRate.value = 1; s.connect(l.g); s.start(t, song.pre + bar * 1.5); } }
// Which song belongs where. A place with a file of its own plays that; until the files come, each place has its own arrangement of the race song.
// SONGS: place -> a .json holding { a: base64 audio, from, to } (the part that repeats, in seconds).
const SONGS = {}, MIX = { menu: { base: .3, phin: .8, cut: 2400, rate: 1 }, garage: { phin: .75, cut: 1500, rate: .944 }, garden: { base: 1, gtr: 1, phin: .85, hot: 1, fin: 1, rate: 1 }, kitchen: { base: .95, gtr: .3, phin: 1.15, hot: .9, fin: 1, rate: 1 }, market: { base: 1.05, gtr: .55, phin: 1.15, hot: 1, fin: 1.1, rate: 1.0595 }, toy: { base: .85, gtr: 0, phin: 1.2, hot: .9, fin: .9, rate: 1.1225 }, boss: { base: 1.1, gtr: 1.15, phin: .5, hot: 1.1, fin: .9, all: true, rate: 1.0595 } };
const PICKS = [['', 'ตามสนาม'], ['garden', 'กีตาร์นำ'], ['kitchen', 'พิณนำ'], ['market', 'จังหวะไว'], ['toy', 'พิณเสียงใส']]; let songPick = clamp(store.get('songPick', 0), 0, PICKS.length - 1);
const placeNow = () => state === 'menu' || state === 'load' ? song.try > 0 ? PICKS[songPick][0] : tuning ? 'garage' : 'menu' : BOSS && !BOSS.end && state === 'race' ? 'boss' : PICKS[songPick][0] || TRACK.world || 'kitchen';
// A song from a file: only the one that is playing is kept, because a whole song takes a lot of memory once unpacked.
async function songFile(place) {
  const c = snd.ctx, F = song.F; if (F && F.place === place) return; song.F = null; if (F?.s) { F.g.gain.setTargetAtTime(0, c.currentTime, .25); setTimeout(() => { try { F.s.stop(); } catch {} F.g.disconnect(); }, 1500); } if (!SONGS[place]) return; const N = song.F = { place, g: c.createGain() }; N.g.gain.value = 0; N.g.connect(snd.filt);
  try { const D = await json(SONGS[place]), s = atob(D.a), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); const buf = await new Promise((y, n) => { const p = c.decodeAudioData(b.buffer, y, n); p?.catch?.(n); }); if (song.F !== N) return; const q = N.s = c.createBufferSource(); q.buffer = buf; q.loop = true; q.loopStart = D.from || 0; q.loopEnd = D.to || buf.duration; q.connect(N.g); q.start(); N.ok = true; } catch (e) { console.warn('song', place, e); }
}
function songStep(dt) {
  const c = snd.ctx, t = c.currentTime, R = me; if (!song.ok) { songLoad(); return; }
  const race = state === 'race', count = state === 'count', done = state === 'end' || R.done, last = race && LAPS > 1 && R.lap >= LAPS - 1; if (song.try > 0) song.try -= dt;
  const place = placeNow(), M = MIX[place] || MIX.garden, want = !snd.music ? '' : count ? 'count' : race ? 'race' : done && state !== 'menu' ? song.was || 'menu' : 'menu'; if (want !== song.was) { if (want === 'race') songFrom(0); else if (want === 'menu') songFrom(16); song.was = want; }
  if (snd.music && song.place !== place) { song.place = place; songFile(place); } const own = song.F?.ok && song.F.place === place, shown = want === 'menu' && song.try > 0;
  const hot = race ? M.all ? 1 : clamp(R.combo / 10, 0, 1) * .75 + (R.robotT > 0 ? .35 : 0) + (R.boost > 0 ? .1 : 0) + (last ? .3 : 0) : 0; song.heat += (Math.min(1, hot) - song.heat) * (1 - Math.exp(-dt * (hot > song.heat ? 2.2 : .5))); const h = song.heat, up = (a, b) => ease(clamp((h - a) / (b - a), 0, 1));
  const G = !snd.music || own ? {} : want === 'menu' && !shown ? M : count ? { base: .22 } : done ? { base: .6, gtr: .5, phin: .9 } : { base: M.base, gtr: M.gtr, phin: M.phin * (.8 + .2 * up(.1, .4)), hot: M.hot * (shown ? .6 : up(.12, .5)), fin: M.fin * (last ? 1 : up(.62, .9) * .8) };
  const low = R.wreck > 0 || R.stun > .2, sub = race && R.rail?.mood === 'deep'; for (const k in song.L) { const l = song.L[k]; l.g.gain.setTargetAtTime((G[k] || 0) * (R.ult && race ? .5 : 1), t, count || k === 'base' ? .12 : .35); if (l.s) l.s.playbackRate.setTargetAtTime(M.rate * (last ? 1.0595 : 1), t, .3); }
  if (own) song.F.g.gain.setTargetAtTime(!snd.music ? 0 : (count ? .3 : want === 'menu' ? .75 : 1) * (R.ult && race ? .5 : 1), t, .3);
  snd.filt.frequency.setTargetAtTime(want === 'menu' && !shown ? own ? 12000 : M.cut || 2400 : count ? 260 : race && low ? 420 : sub ? 1500 : done ? 5000 : 18000, t, low ? .05 : .25);
}
addEventListener('pointerup', () => audioStart(), { once: true });

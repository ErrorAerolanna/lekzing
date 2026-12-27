// The race song in five layers that run side by side (build/music.js makes them). How hot the race is decides which ones are heard.
const MUSIC = .46, song = { L: {}, ok: false, heat: 0, was: '' };
async function songLoad() {
  if (song.asked || !snd.ctx) return; song.asked = true;
  try { const D = await json('assets/song.json'), c = snd.ctx; song.pre = D.pre; song.len = D.len; for (const k in D.L) { const s = atob(D.L[k]), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); D.L[k] = null; song.L[k] = { buf: await new Promise((y, n) => { const p = c.decodeAudioData(b.buffer, y, n); p?.catch?.(n); }), g: c.createGain() }; song.L[k].g.gain.value = 0; song.L[k].g.connect(snd.filt); } song.ok = true; }
  catch (e) { console.warn('song', e); setTimeout(() => { song.asked = false; }, 15000); }
}
// All layers start on the same sample, so they can never drift apart.
function songFrom(bar, wait = .03) { const c = snd.ctx, t = c.currentTime + wait; for (const k in song.L) { const l = song.L[k]; try { l.s?.stop(t); } catch {} const s = l.s = c.createBufferSource(); s.buffer = l.buf; s.loop = true; s.loopStart = song.pre; s.loopEnd = song.pre + song.len; s.playbackRate.value = 1; s.connect(l.g); s.start(t, song.pre + bar * 1.5); } }
function songStep(dt) {
  const c = snd.ctx, t = c.currentTime, R = me; if (!song.ok) { songLoad(); return; }
  const race = state === 'race', count = state === 'count', done = state === 'end' || R.done, last = race && LAPS > 1 && R.lap >= LAPS - 1;
  const want = !snd.music ? '' : count ? 'count' : race ? 'race' : done ? song.was || 'menu' : 'menu'; if (want !== song.was) { if (want === 'race') songFrom(0); else if (want === 'menu') songFrom(16); song.was = want; }
  const hot = race ? clamp(R.combo / 10, 0, 1) * .75 + (R.robotT > 0 ? .35 : 0) + (R.boost > 0 ? .1 : 0) + (last ? .3 : 0) : 0; song.heat += (Math.min(1, hot) - song.heat) * (1 - Math.exp(-dt * (hot > song.heat ? 2.2 : .5))); const h = song.heat, up = (a, b) => ease(clamp((h - a) / (b - a), 0, 1));
  const G = !snd.music ? {} : want === 'menu' ? { base: .3, phin: .8 } : count ? { base: .22 } : done ? { base: .6, gtr: .5, phin: .9 } : { base: 1, gtr: 1, phin: .8 + .2 * up(.1, .4), hot: up(.12, .5), fin: last ? 1 : up(.62, .9) * .8 };
  const low = R.wreck > 0 || R.stun > .2, sub = race && R.rail?.mood === 'deep'; for (const k in song.L) { const l = song.L[k]; l.g.gain.setTargetAtTime((G[k] || 0) * (R.ult && race ? .5 : 1), t, count || k === 'base' ? .12 : .35); if (l.s) l.s.playbackRate.setTargetAtTime(last ? 1.0595 : 1, t, .5); }
  snd.filt.frequency.setTargetAtTime(want === 'menu' ? 2400 : count ? 260 : race && low ? 420 : sub ? 1500 : done ? 5000 : 18000, t, low ? .05 : .25);
}
addEventListener('pointerup', () => audioStart(), { once: true });

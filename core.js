// Shared helpers.
const $ = id => document.getElementById(id), G = 30; let LAPS = 5;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('zgear-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('zgear-' + k, JSON.stringify(v)); } catch {} } };

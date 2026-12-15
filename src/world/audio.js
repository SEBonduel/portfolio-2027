// Petits sons synthétisés (aucun fichier audio à charger).
let ctx = null;
let master = null;
let muted = localStorage.getItem('sd-muted') === '1';

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { dur = 0.15, type = 'sine', vol = 0.3, slide = 0, delay = 0 } = {}) {
  const c = ensure();
  if (!c || muted) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

// Corde pincée (Karplus-Strong simplifié via oscillateurs)
function pluck(freq, delay = 0) {
  tone(freq, { dur: 0.9, type: 'triangle', vol: 0.32, delay });
  tone(freq * 2, { dur: 0.35, type: 'sawtooth', vol: 0.06, delay });
}

export const sfx = {
  unlock: () => ensure(),
  jump: () => tone(380, { dur: 0.16, type: 'square', vol: 0.09, slide: 260 }),
  doubleJump: () => tone(520, { dur: 0.2, type: 'square', vol: 0.09, slide: 420 }),
  land: () => tone(120, { dur: 0.08, type: 'sine', vol: 0.18, slide: -60 }),
  collect: (i = 0) => {
    const f = 660 * Math.pow(2, (i % 8) / 12);
    tone(f, { dur: 0.12, type: 'triangle', vol: 0.22 });
    tone(f * 1.5, { dur: 0.22, type: 'triangle', vol: 0.2, delay: 0.07 });
  },
  squash: () => {
    tone(300, { dur: 0.18, type: 'sawtooth', vol: 0.14, slide: -240 });
    tone(880, { dur: 0.12, type: 'square', vol: 0.07, delay: 0.08 });
  },
  open: () => tone(520, { dur: 0.1, type: 'sine', vol: 0.15, slide: 200 }),
  error: () => tone(160, { dur: 0.35, type: 'sawtooth', vol: 0.14, slide: -60 }),
  fall: () => tone(500, { dur: 0.5, type: 'sine', vol: 0.14, slide: -420 }),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, { dur: 0.3, type: 'triangle', vol: 0.22, delay: i * 0.11 })),
  note: (i) => pluck([164.81, 220, 293.66, 392][i] ?? 220), // mi, la, ré, sol
};

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  localStorage.setItem('sd-muted', muted ? '1' : '0');
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

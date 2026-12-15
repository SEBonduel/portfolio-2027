// Affiches générées pour chaque projet (utilisées sur les cartes, les bornes 3D et les fiches).
// Pour utiliser une vraie capture d'écran, ajoute `image: '/projects/nom.jpg'` au projet dans data.js.
const FONT = '"Bricolage Grotesque Variable", system-ui, sans-serif';
const cache = new Map();

export function drawCover(p, w = 800, h = 500) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  const [a, b] = p.colors;
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);

  // Formes décoratives, déterministes selon le nom
  let seed = [...p.id].reduce((n, ch) => n * 31 + ch.charCodeAt(0), 7) >>> 0;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  x.globalAlpha = 0.16;
  x.fillStyle = '#fff';
  for (let i = 0; i < 5; i++) {
    x.beginPath();
    x.arc(rnd() * w, rnd() * h, (0.12 + rnd() * 0.3) * h, 0, Math.PI * 2);
    x.fill();
  }
  x.globalAlpha = 0.22;
  x.strokeStyle = '#fff';
  x.lineWidth = h * 0.006;
  for (let i = 0; i < 9; i++) {
    x.beginPath();
    x.arc(w * 0.86, h * 0.9, (i + 1) * h * 0.09, Math.PI, Math.PI * 1.5);
    x.stroke();
  }
  x.globalAlpha = 1;

  // Barre de fenêtre
  x.fillStyle = 'rgba(20,24,41,.28)';
  x.fillRect(0, 0, w, h * 0.11);
  ['#ff6b4a', '#ffd23f', '#4fd1c5'].forEach((col, i) => {
    x.fillStyle = col;
    x.beginPath();
    x.arc(h * 0.07 + i * h * 0.062, h * 0.055, h * 0.019, 0, Math.PI * 2);
    x.fill();
  });

  x.fillStyle = '#fff';
  x.textBaseline = 'alphabetic';
  let size = h * 0.21;
  x.font = `800 ${size}px ${FONT}`;
  while (x.measureText(p.name).width > w * 0.86 && size > 20) x.font = `800 ${(size -= 4)}px ${FONT}`;
  x.fillText(p.name, w * 0.07, h * 0.66);
  x.font = `500 ${h * 0.062}px "JetBrains Mono", monospace`;
  x.globalAlpha = 0.9;
  x.fillText(`${p.year} · ${p.stack.join(' · ')}`, w * 0.075, h * 0.79);
  x.globalAlpha = 1;
  return c;
}

export function coverUrl(p) {
  if (p.image) return p.image;
  if (!cache.has(p.id)) cache.set(p.id, drawCover(p, 960, 600).toDataURL('image/jpeg', 0.86));
  return cache.get(p.id);
}

// Badge d'explorateur remis à 100 %, dessiné sur un canvas pour être téléchargé ou partagé.
import { profile } from '../data.js';

const DISPLAY = '"Bricolage Grotesque Variable", system-ui, sans-serif';
const MONO = '"JetBrains Mono", monospace';

export function drawBadge({ time, lang = 'fr' }) {
  const en = lang === 'en';
  const w = 1200;
  const h = 630;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');

  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#141829');
  g.addColorStop(1, '#2a1f4a');
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);

  // Halo et confettis
  const halo = x.createRadialGradient(900, 300, 20, 900, 300, 420);
  halo.addColorStop(0, 'rgba(255,107,74,.55)');
  halo.addColorStop(1, 'rgba(255,107,74,0)');
  x.fillStyle = halo;
  x.fillRect(0, 0, w, h);
  const colors = ['#ff6b4a', '#ffd23f', '#4fd1c5', '#c084fc', '#b8ff5a'];
  let seed = 11;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 46; i++) {
    x.save();
    x.translate(rnd() * w, rnd() * h);
    x.rotate(rnd() * Math.PI);
    x.globalAlpha = 0.35 + rnd() * 0.5;
    x.fillStyle = colors[i % colors.length];
    x.fillRect(-7, -3, 14, 6);
    x.restore();
  }
  x.globalAlpha = 1;

  // Bip, le robot
  const rx = 900;
  const ry = 318;
  const round = (px, py, pw, ph, r) => { x.beginPath(); x.roundRect(px, py, pw, ph, r); x.fill(); };
  x.fillStyle = '#fff8ec';
  x.fillRect(rx - 4, ry - 196, 8, 50);
  x.fillStyle = '#ffd23f';
  x.beginPath(); x.arc(rx, ry - 204, 16, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#fff8ec';
  round(rx - 120, ry - 150, 240, 180, 46);
  round(rx - 84, ry + 46, 168, 130, 40);
  x.fillStyle = '#141829';
  round(rx - 92, ry - 118, 184, 106, 26);
  x.fillStyle = '#b8ff5a';
  round(rx - 56, ry - 92, 26, 54, 10);
  round(rx + 30, ry - 92, 26, 54, 10);
  x.fillStyle = '#ff6b4a';
  x.beginPath(); x.arc(rx - 124, ry - 60, 20, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(rx + 124, ry - 60, 20, 0, Math.PI * 2); x.fill();
  round(rx - 84, ry + 92, 168, 18, 9);
  x.fillStyle = '#ffd23f';
  x.beginPath(); x.arc(rx, ry + 76, 10, 0, Math.PI * 2); x.fill();

  // Textes
  x.fillStyle = '#ff6b4a';
  x.font = `500 24px ${MONO}`;
  x.fillText(en ? 'EXPLORER BADGE' : 'BADGE D’EXPLORATEUR', 72, 110);
  x.fillStyle = '#fff8ec';
  x.font = `800 190px ${DISPLAY}`;
  x.fillText('100 %', 62, 300);
  x.font = `700 46px ${DISPLAY}`;
  x.fillText(en ? 'Bip’s world fully explored' : 'Le monde de Bip exploré', 72, 372);
  x.font = `500 28px ${DISPLAY}`;
  x.globalAlpha = 0.8;
  x.fillText(en ? `${profile.name}’s portfolio` : `Portfolio de ${profile.name}`, 72, 420);
  x.globalAlpha = 1;

  x.font = `500 24px ${MONO}`;
  x.fillStyle = '#ffd23f';
  const date = new Date().toLocaleDateString(en ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  x.fillText(`${en ? 'TIME' : 'TEMPS'} ${time}   ·   ${date.toUpperCase()}`, 72, 520);
  x.fillStyle = 'rgba(255,248,236,.6)';
  x.fillText(profile.site.replace(/^https?:\/\//, '').replace(/\/$/, ''), 72, 562);
  return c;
}

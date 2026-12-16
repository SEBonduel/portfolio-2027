// Mini-défis proposés sur les bornes de projets. Trois variantes, attribuées à tour de rôle.
import { t } from '../i18n.js';
import { projects, skillGroups } from '../data.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const CHALLENGE_KINDS = ['stack', 'deploy', 'typo'];
export const challengeKind = (index) => CHALLENGE_KINDS[index % CHALLENGE_KINDS.length];

/** Lance le défi du projet dans `box`. Appelle onWin une seule fois en cas de réussite. */
export function startChallenge(box, index, { onWin, onTry }) {
  const p = projects[index];
  const kind = challengeKind(index);
  let won = false;
  const win = (el) => {
    if (won) return;
    won = true;
    el.innerHTML = `<p class="ch-win">${t('Défi réussi !', 'Challenge complete!')}</p>`;
    onWin();
  };
  ({ stack, deploy, typo })[kind](box, p, win, onTry);
}

/* 1. Retrouver les technologies du projet parmi des intrus. */
function stack(box, p, win, onTry) {
  const all = new Set([...skillGroups.flatMap((g) => g.items), ...projects.flatMap((x) => x.stack)]);
  const decoys = shuffle([...all].filter((s) => !p.stack.includes(s))).slice(0, Math.max(3, 7 - p.stack.length));
  const options = shuffle([...p.stack, ...decoys]);
  box.innerHTML = `
    <p class="eyebrow">${t('Défi · La bonne stack', 'Challenge · The right stack')}</p>
    <h2>${t(`Avec quoi est fait ${esc(p.name)} ?`, `What is ${esc(p.name)} built with?`)}</h2>
    <p>${t(`Sélectionne les ${p.stack.length} technologies du projet.`, `Pick the ${p.stack.length} technologies used in the project.`)}</p>
    <div class="ch-options">${options.map((o) => `<button type="button" class="ch-opt" aria-pressed="false">${esc(o)}</button>`).join('')}</div>
    <div class="ch-foot"><button type="button" class="btn primary ch-go">${t('Valider', 'Check')}</button><p class="ch-msg" role="status"></p></div>`;
  const msg = box.querySelector('.ch-msg');
  box.querySelector('.ch-options').addEventListener('click', (e) => {
    const b = e.target.closest('.ch-opt');
    if (b) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
  });
  box.querySelector('.ch-go').addEventListener('click', () => {
    const picked = [...box.querySelectorAll('.ch-opt[aria-pressed="true"]')].map((b) => b.textContent);
    const good = picked.filter((s) => p.stack.includes(s)).length;
    if (good === p.stack.length && picked.length === p.stack.length) return win(box);
    onTry();
    msg.textContent = t(`${good} bonne(s) sur ${p.stack.length}, ${picked.length - good} intrus. Réessaie.`, `${good} right out of ${p.stack.length}, ${picked.length - good} wrong. Try again.`);
  });
}

/* 2. Arrêter le curseur dans la zone verte, trois fois de suite. */
function deploy(box, p, win, onTry) {
  const sizes = [26, 20, 14];
  let round = 0;
  let zone = 0;
  let pos = 0;
  let dir = 1;
  let last = performance.now();
  box.innerHTML = `
    <p class="eyebrow">${t('Défi · Mise en production', 'Challenge · Ship it')}</p>
    <h2>${t(`Déploie ${esc(p.name)} au bon moment`, `Deploy ${esc(p.name)} at the right time`)}</h2>
    <p>${t('Arrête le curseur dans la zone verte, trois fois.', 'Stop the cursor inside the green zone, three times.')}</p>
    <div class="ch-bar"><i class="ch-zone"></i><b class="ch-cursor"></b></div>
    <div class="ch-foot"><button type="button" class="btn primary ch-go">${t('Déployer', 'Deploy')}</button><p class="ch-msg" role="status"></p></div>`;
  const zoneEl = box.querySelector('.ch-zone');
  const cursor = box.querySelector('.ch-cursor');
  const msg = box.querySelector('.ch-msg');
  const go = box.querySelector('.ch-go');
  const place = () => {
    zone = 8 + Math.random() * (84 - sizes[round]);
    zoneEl.style.left = `${zone}%`;
    zoneEl.style.width = `${sizes[round]}%`;
    msg.textContent = t(`Déploiement ${round + 1} sur 3`, `Deploy ${round + 1} of 3`);
  };
  place();
  const loop = (now) => {
    if (!cursor.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    pos += dir * dt * (70 + round * 22);
    if (pos > 100) { pos = 100; dir = -1; }
    if (pos < 0) { pos = 0; dir = 1; }
    cursor.style.left = `${pos}%`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  go.addEventListener('click', () => {
    if (pos >= zone && pos <= zone + sizes[round]) {
      if (++round >= sizes.length) return win(box);
      place();
    } else {
      onTry();
      msg.textContent = t('Raté, le build a cassé. Recommence.', 'Missed, the build broke. Try again.');
    }
  });
  go.focus({ preventScroll: true });
}

/* 3. Trouver la faute de frappe dans une grille de mots-clés. */
function typo(box, p, win, onTry) {
  const words = [['function', 'fucntion'], ['return', 'retrun'], ['const', 'cosnt'], ['import', 'improt'], ['async', 'asnyc'], ['await', 'awiat'], ['export', 'exprot'], ['class', 'calss']];
  const picks = shuffle([...words]).slice(0, 3);
  let round = 0;
  const draw = (note = '') => {
    const [ok, bad] = picks[round];
    const cells = shuffle([bad, ...Array(11).fill(ok)]);
    box.innerHTML = `
      <p class="eyebrow">${t('Défi · Chasse à la coquille', 'Challenge · Typo hunt')}</p>
      <h2>${t(`Une faute traîne dans ${esc(p.name)}`, `There is a typo in ${esc(p.name)}`)}</h2>
      <p>${t('Trouve le mot mal écrit. Trois grilles à nettoyer.', 'Find the misspelled word. Three grids to clean.')}</p>
      <div class="ch-grid">${cells.map((c) => `<button type="button" class="ch-cell" data-bad="${c === bad}">${c}</button>`).join('')}</div>
      <p class="ch-msg" role="status">${note || t(`Grille ${round + 1} sur 3`, `Grid ${round + 1} of 3`)}</p>`;
  };
  draw();
  box.addEventListener('click', (e) => {
    const c = e.target.closest('.ch-cell');
    if (!c || !c.isConnected) return;
    if (c.dataset.bad === 'true') {
      if (++round >= picks.length) return win(box);
      draw();
    } else {
      onTry();
      draw(t('Celui-là est correct. Regarde mieux.', 'That one is fine. Look closer.'));
    }
  });
}

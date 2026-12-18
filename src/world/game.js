import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createRobot } from './robot.js';
import { buildLevel, ZONES, labels } from './level.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { coverUrl } from '../covers.js';
import { profile, projects, milestones, bugNames, skillGroups } from '../data.js';
import { t, lang, setLang } from '../i18n.js';
import { startChallenge } from './challenges.js';
import { drawBadge } from './badge.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export async function createGame({ onExit }) {
  await document.fonts.ready;
  const canvas = $('#world-canvas');
  const isTouch = matchMedia('(pointer: coarse)').matches;

  /* ---------- Rendu ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffc9a3, 55, 190);
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 600);

  // Ciel en dégradé
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(400, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        top: { value: new THREE.Color(0x2b3f9e) },
        mid: { value: new THREE.Color(0xff9d7a) },
        bottom: { value: new THREE.Color(0xffdcae) },
      },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec3 vDir; uniform vec3 top; uniform vec3 mid; uniform vec3 bottom;
        void main(){ float h = vDir.y; vec3 c = mix(mid, top, smoothstep(0.02, 0.7, h)); c = mix(c, bottom, smoothstep(0.12, -0.25, h)); gl_FragColor = vec4(c, 1.0); }`,
    }),
  );
  scene.add(sky);

  scene.add(new THREE.HemisphereLight(0xcfdcff, 0xff9d76, 1.05));
  const sun = new THREE.DirectionalLight(0xffe4bd, 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 120 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  const level = buildLevel(scene);
  const { platforms, colliders, interactables, chips, marks, pads } = level;

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.45, 0.6, 1.2);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize() {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.fov = w < h ? 68 : 52;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);

  /* ---------- Joueur ---------- */
  const robot = createRobot();
  scene.add(robot.group);
  const SPAWN = new THREE.Vector3(0, 0, 4);
  const player = {
    pos: SPAWN.clone(), vel: new THREE.Vector3(), grounded: true, jumps: 0, coyote: 0, facing: Math.PI,
    spin: 0, safe: SPAWN.clone(), safeT: 0, landed: false, happy: 0,
  };
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: 0x1a1030, transparent: true, opacity: 0.35, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  scene.add(blob);

  const cam = { yaw: 0, pitch: 0.42, dist: 10.5, target: new THREE.Vector3(0, 1, 4) };

  let hit = null; // dernière plateforme trouvée par groundAt
  function groundAt(x, z, maxY) {
    let best = -Infinity;
    hit = null;
    for (const p of platforms) {
      if (p.y > maxY || p.y <= best) continue;
      const dx = x - p.x;
      const dz = z - p.z;
      if (p.kind === 'c') {
        if (dx * dx + dz * dz <= p.r * p.r) { best = p.y; hit = p; }
      } else if (Math.abs(dx * p.cos - dz * p.sin) <= p.w / 2 && Math.abs(dx * p.sin + dz * p.cos) <= p.d / 2) { best = p.y; hit = p; }
    }
    return best;
  }

  /* ---------- Particules ---------- */
  const PN = 500;
  const pPos = new Float32Array(PN * 3).fill(-999);
  const pCol = new Float32Array(PN * 3);
  const pVel = new Float32Array(PN * 3);
  const pLife = new Float32Array(PN);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.24, vertexColors: true, transparent: true, depthWrite: false }));
  points.frustumCulled = false;
  scene.add(points);
  let pNext = 0;
  const tmpColor = new THREE.Color();
  function burst(x, y, z, color, n = 18, speed = 4, up = 3) {
    for (let i = 0; i < n; i++) {
      const k = pNext++ % PN;
      tmpColor.set(Array.isArray(color) ? color[i % color.length] : color);
      pPos.set([x, y, z], k * 3);
      pCol.set([tmpColor.r * 2.2, tmpColor.g * 2.2, tmpColor.b * 2.2], k * 3);
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.6);
      pVel.set([Math.cos(a) * s, up * (0.5 + Math.random()), Math.sin(a) * s], k * 3);
      pLife[k] = 0.7 + Math.random() * 0.6;
    }
  }
  function updateParticles(dt) {
    for (let k = 0; k < PN; k++) {
      if (pLife[k] <= 0) continue;
      pLife[k] -= dt;
      const i = k * 3;
      if (pLife[k] <= 0) { pPos[i + 1] = -999; continue; }
      pVel[i + 1] -= 9 * dt;
      pPos[i] += pVel[i] * dt;
      pPos[i + 1] += pVel[i + 1] * dt;
      pPos[i + 2] += pVel[i + 2] * dt;
    }
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.color.needsUpdate = true;
  }

  /* ---------- Bugs à écraser ---------- */
  const bugMat = new THREE.MeshStandardMaterial({ color: 0xd6336c, roughness: 0.4, flatShading: true });
  const bugEye = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const bugPupil = new THREE.MeshBasicMaterial({ color: 0x141829 });
  const bugs = bugNames.map((name, i) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), bugMat);
    body.scale.set(1, 0.72, 1.15);
    body.position.y = 0.36;
    body.castShadow = true;
    g.add(body);
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), bugEye);
      eye.position.set(s * 0.16, 0.5, 0.36);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), bugPupil);
      pupil.position.set(s * 0.16, 0.5, 0.46);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 5), bugPupil);
      ant.position.set(s * 0.14, 0.78, 0.2);
      ant.rotation.z = -s * 0.4;
      g.add(eye, pupil, ant);
    }
    const a = (i / bugNames.length) * Math.PI * 2;
    g.position.set(ZONES.projects.x + Math.sin(a) * 4.5, 0, ZONES.projects.z + Math.cos(a) * 4.5);
    scene.add(g);
    return { name, g, tx: g.position.x, tz: g.position.z, wait: Math.random() * 2, dead: 0, phase: i };
  });

  function updateBugs(dt, now) {
    const Zp = ZONES.projects;
    for (const b of bugs) {
      if (b.dead > 0) {
        b.dead += dt;
        b.g.scale.set(1 + Math.min(b.dead * 4, 0.6), Math.max(0.05, 1 - b.dead * 8), 1 + Math.min(b.dead * 4, 0.6));
        if (b.dead > 0.8) b.g.visible = false;
        continue;
      }
      const p = b.g.position;
      const dxp = p.x - player.pos.x;
      const dzp = p.z - player.pos.z;
      const dp = Math.hypot(dxp, dzp);
      let speed = 1.5;
      if (dp < 4.2 && Math.abs(player.pos.y) < 3) {
        // fuite
        b.tx = p.x + (dxp / (dp || 1)) * 3;
        b.tz = p.z + (dzp / (dp || 1)) * 3;
        speed = 2.7;
        b.wait = 0;
      } else if ((b.wait -= dt) < 0 && Math.hypot(b.tx - p.x, b.tz - p.z) < 0.3) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * 6.5;
        b.tx = Zp.x + Math.sin(a) * r;
        b.tz = Zp.z + Math.cos(a) * r;
        b.wait = 0.5 + Math.random() * 2;
      }
      // rester sur la place
      const dc = Math.hypot(b.tx - Zp.x, b.tz - Zp.z);
      if (dc > 7.4) { b.tx = Zp.x + ((b.tx - Zp.x) / dc) * 7.4; b.tz = Zp.z + ((b.tz - Zp.z) / dc) * 7.4; }
      const dx = b.tx - p.x;
      const dz = b.tz - p.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.1) {
        p.x += (dx / d) * speed * dt;
        p.z += (dz / d) * speed * dt;
        b.g.rotation.y = Math.atan2(dx, dz);
        p.y = Math.abs(Math.sin(now * 9 + b.phase)) * 0.16;
      } else p.y = 0;

      // collision avec le joueur
      const stomp = dp < 0.85 && player.vel.y < -0.5 && player.pos.y > 0.2 && player.pos.y < 1.3;
      const spun = dp < 1.5 && player.spin > 0.2 && player.pos.y < 1.2;
      if (stomp || spun) {
        b.dead = 0.001;
        if (stomp) { player.vel.y = 8.5; player.jumps = 1; }
        sfx.squash();
        burst(p.x, 0.5, p.z, [0xd6336c, 0xffd23f, 0xffffff], 26, 5, 4);
        progress.bugs.add(bugs.indexOf(b));
        toast(`<b>${t('Bug résolu', 'Bug fixed')}</b><span>${t(`« ${esc(b.name)} »`, `“${esc(b.name)}”`)}</span>`, 'bug');
        refreshHud();
      }
    }
  }

  /* ---------- Interface ---------- */
  const progress = { skills: new Set(), projects: new Set(), bugs: new Set(), steps: new Set(), challenges: new Set(), melody: false, finale: false, time: 0 };
  const totalSkills = skillGroups.reduce((n, g) => n + g.items.length, 0);
  const questDefs = [
    [t('Compétences', 'Skills'), () => progress.skills.size, totalSkills],
    [t('Projets visités', 'Projects visited'), () => progress.projects.size, projects.length],
    [t('Défis relevés', 'Challenges won'), () => progress.challenges.size, projects.length],
    [t('Bugs résolus', 'Bugs fixed'), () => progress.bugs.size, bugNames.length],
    [t('Étapes du parcours', 'Career steps'), () => progress.steps.size, milestones.length],
    [t('Mélodie retrouvée', 'Melody recovered'), () => (progress.melody ? 1 : 0), 1],
  ];
  const questEl = $('#w-quests');
  // Panneau pliable sur mobile, l'état est mémorisé
  const hudToggle = $('#w-hud-toggle');
  const hudFoldable = matchMedia('(max-width: 640px), (pointer: coarse)');
  function setHudFolded(folded) {
    const on = folded && hudFoldable.matches;
    hudToggle.parentElement.classList.toggle('folded', on);
    hudToggle.setAttribute('aria-expanded', String(!on));
  }
  let hudFolded = false;
  try { hudFolded = localStorage.getItem('bip-hud-folded') === '1'; } catch {}
  setHudFolded(hudFolded);
  hudFoldable.addEventListener('change', () => setHudFolded(hudFolded));
  hudToggle.addEventListener('click', () => {
    if (!hudFoldable.matches) return;
    hudFolded = !hudFolded;
    setHudFolded(hudFolded);
    try { localStorage.setItem('bip-hud-folded', hudFolded ? '1' : '0'); } catch {}
  });
  function refreshHud() {
    let done = 0;
    let total = 0;
    questEl.innerHTML = questDefs
      .map(([label, get, max]) => {
        const v = get();
        done += v;
        total += max;
        return `<li class="${v >= max ? 'done' : ''}"><span>${label}</span><b>${v}/${max}</b><i style="--p:${v / max}"></i></li>`;
      })
      .join('');
    $('#w-percent').textContent = `${Math.round((done / total) * 100)}${t(' %', '%')}`;
    save();
    if (done === total && !progress.finale) {
      progress.finale = true;
      progress.finalTime = progress.time;
      let best = null;
      try { best = Number(localStorage.getItem(BEST_KEY)) || null; } catch {}
      if (!best || progress.time < best) { try { localStorage.setItem(BEST_KEY, String(Math.round(progress.time))); } catch {} }
      save();
      setTimeout(finale, 900);
    }
  }

  /* ---------- Sauvegarde et chrono ---------- */
  const SAVE_KEY = 'bip-save-v1';
  const BEST_KEY = 'bip-best-v1';
  let restoring = false;
  function save() {
    if (restoring) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        skills: [...progress.skills],
        projects: [...progress.projects].map((i) => projects[i].id),
        challenges: [...progress.challenges].map((i) => projects[i].id),
        bugs: [...progress.bugs],
        steps: [...progress.steps],
        melody: progress.melody,
        finale: progress.finale,
        finalTime: progress.finalTime ?? null,
        time: Math.round(progress.time),
      }));
    } catch {}
  }
  const fmtTime = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  const bestTime = () => { try { return Number(localStorage.getItem(BEST_KEY)) || null; } catch { return null; } };
  const timeEl = $('#w-time');
  let shownSec = -1;
  let saveT = 0;
  function updateClock(dt) {
    if (!progress.finale && !panelOpen && $('#w-intro').hidden) progress.time += dt;
    const sec = Math.floor(progress.finale ? progress.finalTime ?? progress.time : progress.time);
    if (sec !== shownSec) { shownSec = sec; timeEl.textContent = fmtTime(sec); }
    if ((saveT += dt) > 5) { saveT = 0; save(); }
  }
  function markStep(i, silent) {
    const m = marks[i];
    if (m.done) return;
    m.done = true;
    m.flag.material = m.flag.material.clone();
    m.flag.material.color.set(0xff6b4a);
    m.ring.material.emissiveIntensity = 2;
    m.ring.material.color.set(0xff6b4a);
    progress.steps.add(i);
    if (silent) return;
    sfx.collect(i);
    burst(m.x, 1, m.z - 1.5, [0xff6b4a, 0xffd23f], 24, 4, 5);
    const ms = milestones[i];
    toast(`<small>${esc(ms.year)}</small><b>${esc(ms.title)}</b><span>${esc(ms.text)}</span>`, 'step', 6500);
    refreshHud();
  }
  function restore() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch {}
    if (!d) return false;
    restoring = true;
    const idx = (id) => projects.findIndex((p) => p.id === id);
    for (const c of chips) if (d.skills?.includes(c.name)) { c.collected = true; c.group3d.visible = false; progress.skills.add(c.name); }
    for (const id of d.projects ?? []) if (idx(id) >= 0) progress.projects.add(idx(id));
    for (const id of d.challenges ?? []) if (idx(id) >= 0) progress.challenges.add(idx(id));
    for (const i of d.bugs ?? []) if (bugs[i]) { bugs[i].dead = 1; bugs[i].g.visible = false; progress.bugs.add(i); }
    for (const i of d.steps ?? []) if (marks[i]) markStep(i, true);
    progress.melody = !!d.melody;
    progress.finale = !!d.finale;
    progress.finalTime = d.finalTime ?? null;
    progress.time = Number(d.time) || 0;
    restoring = false;
    return progress.time > 0;
  }
  function resetSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch {}
    location.reload();
  }

  const toastsEl = $('#w-toasts');
  function toast(html, kind = '', ms = 3600) {
    const el = document.createElement('div');
    el.className = `w-toast ${kind}`;
    el.innerHTML = html;
    toastsEl.append(el);
    while (toastsEl.children.length > 4) toastsEl.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, ms);
  }

  const panel = $('#w-panel');
  const panelBody = $('#w-panel-body');
  let panelOpen = false;
  function openPanel(html) {
    panelBody.innerHTML = html;
    panel.hidden = false;
    panelOpen = true;
    keys.clear();
    sfx.open();
    requestAnimationFrame(() => panel.classList.add('open'));
    panel.querySelector('.w-close').focus({ preventScroll: true });
  }
  function closePanel() {
    if (!panelOpen) return;
    panelOpen = false;
    panel.classList.remove('open');
    setTimeout(() => { if (!panelOpen) panel.hidden = true; }, 250);
    canvas.focus({ preventScroll: true });
  }
  panel.addEventListener('click', (e) => {
    if (e.target === panel || e.target.closest('.w-close')) return closePanel();
    const ch = e.target.closest('[data-challenge]');
    if (ch) return openChallenge(Number(ch.dataset.challenge));
    if (e.target.closest('[data-badge-share]')) return shareBadge(e.target.closest('[data-badge-share]'));
  });
  function openChallenge(i) {
    const box = document.createElement('div');
    box.className = 'ch-box';
    panelBody.replaceChildren(box);
    startChallenge(box, i, {
      onTry: () => sfx.error(),
      onWin: () => {
        progress.challenges.add(i);
        sfx.win();
        player.happy = 2.5;
        burst(player.pos.x, player.pos.y + 2, player.pos.z, [0xff6b4a, 0xffd23f, 0x4fd1c5], 40, 6, 6);
        toast(`<b>${t('Défi réussi', 'Challenge won')}</b><span>${esc(projects[i].name)}</span>`, 'step');
        refreshHud();
        setTimeout(() => { if (panelOpen && box.isConnected) closePanel(); }, 1100);
      },
    });
  }

  const links = `
    <div class="w-links">
      <a class="btn primary" href="mailto:${profile.email}">${t('Écrire un e-mail', 'Send an email')}</a>
      <a class="btn" href="${profile.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>
      <a class="btn" href="${profile.github}" target="_blank" rel="noopener">GitHub ↗</a>
      <a class="btn" href="/cv.html" target="_blank">${t('Voir le CV ↗', 'View CV ↗')}</a>
    </div>`;
  const panels = {
    about: () => `
      <div class="w-about"><img src="/profile.jpg" alt="Sébastien Demange" width="120" height="120">
      <div><p class="eyebrow">${esc(profile.status)}</p><h2>${esc(profile.name)}</h2><p class="lead">${esc(profile.title)} · ${esc(profile.location)}</p></div></div>
      ${profile.about.map((p) => `<p>${esc(p)}</p>`).join('')}${links}`,
    contact: () => `
      <p class="eyebrow">Contact</p><h2>${t('On en discute ?', 'Shall we talk?')}</h2>
      <p>${t('Une question, une opportunité ou juste envie de parler guitare, je réponds volontiers.', 'A question, an opportunity or just fancy a chat about guitars, I’m always happy to reply.')}</p>
      <p class="w-mail">${esc(profile.email)}</p>${links}`,
    project: (i) => {
      const p = projects[i];
      return `
      <img class="w-shot" src="${coverUrl(p)}" alt="">
      <p class="eyebrow">${t('Projet', 'Project')} · ${esc(p.year)}</p><h2>${esc(p.name)}</h2><p>${esc(p.text)}</p>
      <ul class="chips">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      <div class="w-links">${p.offline ? `<span class="btn off">${t('Site hors ligne pour le moment', 'Site offline for now')}</span>` : `<a class="btn primary" href="${p.url}" target="_blank" rel="noopener">${esc(p.linkLabel ?? t('Ouvrir le site', 'Open the site'))} ↗</a>`}
      ${progress.challenges.has(i) ? `<span class="btn off ok">${t('Défi réussi ✓', 'Challenge won ✓')}</span>` : `<button type="button" class="btn" data-challenge="${i}">${t('Relever le défi ⚡', 'Take the challenge ⚡')}</button>`}</div>`;
    },
    milestone: (i) => {
      const m = milestones[i];
      return `<p class="eyebrow">${t('Parcours', 'Career path')} · ${esc(m.year)}</p><h2>${esc(m.title)}</h2><p>${esc(m.text)}</p>`;
    },
  };

  function rewardHtml() {
    const time = progress.finalTime ?? progress.time;
    const best = bestTime();
    const url = drawBadge({ time: fmtTime(time), lang }).toDataURL('image/png');
    return `<p class="eyebrow">${t('100 % · Bravo !', '100% · Well done!')}</p><h2>${t('Vous avez tout exploré.', 'You explored everything.')}</h2>
      <p>${t('Compétences, projets, parcours, défis, et même les bugs. Voici votre badge d’explorateur.', 'Skills, projects, career path, challenges, even the bugs. Here is your explorer badge.')}</p>
      <img class="w-badge" src="${url}" alt="${t('Badge d’explorateur', 'Explorer badge')}">
      <p class="w-times">${t('Temps', 'Time')} <b>${fmtTime(time)}</b>${best ? ` · ${t('Record', 'Best')} <b>${fmtTime(best)}</b>` : ''}</p>
      <div class="w-links">
        <a class="btn primary" href="${url}" download="badge-explorateur-bip.png">${t('Télécharger le badge', 'Download the badge')}</a>
        <button type="button" class="btn" data-badge-share>${t('Partager', 'Share')}</button>
        <a class="btn" href="mailto:${profile.email}">${t('Me contacter', 'Contact me')}</a>
      </div>`;
  }
  async function shareBadge(btn) {
    const text = t(`J’ai exploré à 100 % le portfolio 3D de ${profile.name}.`, `I explored 100% of ${profile.name}’s 3D portfolio.`);
    try {
      if (navigator.share) await navigator.share({ title: profile.name, text, url: profile.site });
      else {
        await navigator.clipboard.writeText(`${text} ${profile.site}`);
        btn.textContent = t('Lien copié ✓', 'Link copied ✓');
      }
    } catch {}
  }
  function finale() {
    sfx.win();
    for (let i = 0; i < 6; i++)
      setTimeout(() => burst(player.pos.x + (Math.random() - 0.5) * 5, player.pos.y + 2.5, player.pos.z + (Math.random() - 0.5) * 5, [0xff6b4a, 0xffd23f, 0x4fd1c5, 0xc084fc, 0xffffff], 60, 7, 7), i * 220);
    player.happy = 4;
    openPanel(rewardHtml());
  }

  /* ---------- Jeu de mémoire (Studio) ---------- */
  const simon = { state: 'idle', seq: [], idx: 0, round: 0, timer: 0, showIdx: 0 };
  const ROUNDS = [3, 4, 5];
  function simonStart(round = 0) {
    simon.round = round;
    simon.seq = [];
    let last = -1;
    for (let i = 0; i < ROUNDS[round]; i++) {
      let n;
      do n = Math.floor(Math.random() * 4); while (n === last);
      simon.seq.push((last = n));
    }
    simon.state = 'show';
    simon.showIdx = 0;
    simon.timer = 1;
    toast(`<b>${t('Manche', 'Round')} ${round + 1}/${ROUNDS.length}</b><span>${t('Mémorise la suite de notes…', 'Memorise the sequence of notes…')}</span>`, 'music', 2600);
  }
  function hitPad(i) {
    pads[i].flash = 1;
    sfx.note(i);
    burst(pads[i].x, 0.3, pads[i].z, pads[i].mat.color.getHex(), 10, 3, 3);
  }
  function simonPress(i) {
    if (simon.state === 'show') return;
    hitPad(i);
    if (simon.state !== 'input') return;
    if (simon.seq[simon.idx] !== i) {
      simon.state = 'idle';
      setTimeout(() => sfx.error(), 250);
      toast(`<b>${t('Fausse note !', 'Wrong note!')}</b><span>${t('Reparle à l’ampli pour réessayer.', 'Talk to the amp again to retry.')}</span>`, 'music');
      return;
    }
    if (++simon.idx < simon.seq.length) return;
    if (simon.round + 1 < ROUNDS.length) {
      simon.state = 'wait';
      setTimeout(() => simonStart(simon.round + 1), 1100);
    } else {
      simon.state = 'idle';
      setTimeout(() => sfx.win(), 400);
      player.happy = 3;
      burst(ZONES.studio.x, 2, ZONES.studio.z, [0xff6b4a, 0xffd23f, 0x4fd1c5, 0xc084fc], 80, 7, 8);
      toast(`<b>${t('Mélodie retrouvée !', 'Melody recovered!')}</b><span>${t('Oreille absolue, ou presque.', 'Perfect pitch, or near enough.')}</span>`, 'music', 5000);
      progress.melody = true;
      refreshHud();
    }
  }
  function updateSimon(dt) {
    if (simon.state === 'show' && (simon.timer -= dt) <= 0) {
      if (simon.showIdx < simon.seq.length) {
        hitPad(simon.seq[simon.showIdx++]);
        simon.timer = 0.62;
      } else {
        simon.state = 'input';
        simon.idx = 0;
        toast(`<b>${t('À toi !', 'Your turn!')}</b><span>${t('Saute sur les dalles dans le même ordre.', 'Jump on the pads in the same order.')}</span>`, 'music', 2600);
      }
    }
    // dalle sous le joueur
    let on = -1;
    if (player.grounded)
      for (let i = 0; i < 4; i++) if (Math.hypot(player.pos.x - pads[i].x, player.pos.z - pads[i].z) < 1.35) on = i;
    if (on !== simon.on) {
      simon.on = on;
      if (on >= 0) simonPress(on);
    }
  }

  /* ---------- Interactions ---------- */
  const promptEl = $('#w-prompt');
  let current = null;
  function interact() {
    if (panelOpen) return closePanel();
    if (!current) return;
    const it = current;
    if (it.id === 'project') {
      progress.projects.add(it.index);
      refreshHud();
      openPanel(panels.project(it.index));
    } else if (it.id === 'milestone') openPanel(panels.milestone(it.index));
    else if (it.id === 'simon') { if (simon.state === 'idle') simonStart(0); }
    else if (it.id === 'teleport') {
      burst(player.pos.x, 1, player.pos.z, 0x4fd1c5, 30, 4, 5);
      player.pos.copy(SPAWN);
      player.vel.set(0, 0, 0);
      cam.target.copy(SPAWN);
      sfx.win();
    } else openPanel(panels[it.id]());
  }
  promptEl.addEventListener('click', interact);

  function updateInteractions() {
    let best = null;
    let bd = Infinity;
    for (const it of interactables) {
      const d = Math.hypot(player.pos.x - it.x, player.pos.z - it.z);
      if (d < it.r && d < bd && player.pos.y < 2) { best = it; bd = d; }
    }
    if (best?.id === 'simon' && simon.state !== 'idle') best = null;
    if (best !== current) {
      current = best;
      promptEl.hidden = !best;
      if (best) promptEl.innerHTML = `<kbd>${isTouch ? t('Toucher', 'Tap') : 'E'}</kbd> ${esc(best.prompt)}`;
    }
    // Étapes du parcours : validation automatique
    marks.forEach((m, i) => {
      if (!m.done && Math.hypot(player.pos.x - m.x, player.pos.z - m.z) <= 2.4) markStep(i);
    });
    // Puces de compétences
    for (const c of chips) {
      if (c.collected) continue;
      const dy = c.group3d.position.y - (player.pos.y + 0.7);
      if (Math.hypot(player.pos.x - c.x, player.pos.z - c.z) < 1 && Math.abs(dy) < 1.2) {
        c.collected = true;
        c.group3d.visible = false;
        progress.skills.add(c.name);
        sfx.collect(progress.skills.size);
        burst(c.x, c.group3d.position.y, c.z, c.color, 20, 4, 4);
        toast(`<i style="background:${c.color}"></i><b>${esc(c.name)}</b><span>${esc(c.group)}</span>`, 'skill', 2600);
        refreshHud();
      }
    }
  }

  // Nom de la zone à l'arrivée
  const zoneEl = $('#w-zone');
  let zoneKey = null;
  const hints = { projects: false };
  function updateZone() {
    let key = null;
    for (const k of ['hub', 'projects', 'skills', 'studio']) {
      const z = ZONES[k];
      if (Math.hypot(player.pos.x - z.x, player.pos.z - z.z) < z.r + 0.5) key = k;
    }
    if (!key && player.pos.x < -12) key = 'path';
    if (!key || key === zoneKey) return;
    zoneKey = key;
    zoneEl.innerHTML = `<b>${ZONES[key].name}</b><span>${ZONES[key].sub}</span>`;
    zoneEl.classList.remove('show');
    void zoneEl.offsetWidth;
    zoneEl.classList.add('show');
    if (key === 'projects' && !hints.projects) {
      hints.projects = true;
      setTimeout(() => toast(`<b>${t('Des bugs traînent ici…', 'Bugs are lurking here…')}</b><span>${t(`Saute dessus${isTouch ? '' : ' ou fais une pirouette (F)'} pour les résoudre.`, `Jump on them${isTouch ? '' : ' or do a spin (F)'} to fix them.`)}</span>`, 'bug', 6000), 1800);
    }
  }

  /* ---------- Entrées ---------- */
  const keys = new Set();
  const joy = { x: 0, y: 0 };
  let jumpQueued = 0;
  function doSpin() {
    if (player.spin <= 0) { player.spin = 1; sfx.doubleJump(); }
  }
  function onKey(e) {
    if (!running) return;
    if (e.type === 'keydown') {
      if (e.code === 'Escape') return closePanel();
      if (panelOpen) { if (e.code === 'KeyE') closePanel(); return; }
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      sfx.unlock();
      if (e.code === 'Space') jumpQueued = 0.14;
      if (e.code === 'KeyE' || e.code === 'Enter') interact();
      if (e.code === 'KeyF') doSpin();
      keys.add(e.code);
    } else keys.delete(e.code);
  }
  addEventListener('keydown', onKey);
  addEventListener('keyup', onKey);
  addEventListener('blur', () => keys.clear());

  // Caméra à la souris / au doigt
  let drag = null;
  // Écoute sur la fenêtre, pour que le glissé continue même si la capture du pointeur échoue. Tous les boutons de souris tournent la caméra.
  canvas.addEventListener('pointerdown', (e) => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    sfx.unlock();
  });
  canvas.addEventListener('dragstart', (e) => e.preventDefault());
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    cam.yaw -= (e.clientX - drag.x) * 0.0055;
    cam.pitch = THREE.MathUtils.clamp(cam.pitch + (e.clientY - drag.y) * 0.004, 0.12, 1.15);
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  const endDrag = (e) => { if (drag?.id === e.pointerId) drag = null; };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);
  addEventListener('blur', () => (drag = null));
  canvas.addEventListener('wheel', (e) => { cam.dist = THREE.MathUtils.clamp(cam.dist + e.deltaY * 0.01, 6, 18); e.preventDefault(); }, { passive: false });

  // Commandes tactiles
  const stick = $('#w-stick');
  const knob = stick.firstElementChild;
  let stickId = null;
  const moveStick = (e) => {
    const r = stick.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
    let y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    joy.x = x;
    joy.y = -y;
    knob.style.transform = `translate(${x * 34}px, ${y * 34}px)`;
  };
  stick.addEventListener('pointerdown', (e) => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); moveStick(e); sfx.unlock(); });
  stick.addEventListener('pointermove', (e) => e.pointerId === stickId && moveStick(e));
  const endStick = (e) => { if (e.pointerId !== stickId) return; stickId = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  stick.addEventListener('pointerup', endStick);
  stick.addEventListener('pointercancel', endStick);
  $('#w-jump').addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.unlock(); jumpQueued = 0.14; });
  $('#w-spin').addEventListener('pointerdown', (e) => { e.preventDefault(); doSpin(); });

  $('#w-mute').addEventListener('click', (e) => { e.currentTarget.setAttribute('aria-pressed', String(!toggleMute())); });
  $('#w-mute').setAttribute('aria-pressed', String(!isMuted()));
  $('#w-help').addEventListener('click', () => { refreshSaveBox(); $('#w-intro').hidden = false; });
  $('#w-lang').addEventListener('click', () => { save(); setLang(lang === 'fr' ? 'en' : 'fr'); });
  $('#w-exit').addEventListener('click', () => onExit());
  $('#w-start').addEventListener('click', () => { $('#w-intro').hidden = true; sfx.unlock(); sfx.open(); canvas.focus({ preventScroll: true }); });

  /* ---------- Boucle ---------- */
  const fwd = new THREE.Vector3();
  const camPos = new THREE.Vector3();
  const tmpV = new THREE.Vector3();
  function updatePlayer(dt) {
    const p = player;
    let ix = 0;
    let iy = 0;
    const frozen = panelOpen || !$('#w-intro').hidden;
    if (!frozen) {
      if (keys.has('KeyW') || keys.has('ArrowUp')) iy += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) iy -= 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
      ix += joy.x;
      iy += joy.y;
    }
    const mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; }
    const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const max = sprint ? 9 : 6;
    const sin = Math.sin(cam.yaw);
    const cos = Math.cos(cam.yaw);
    const tx = (-sin * iy + cos * ix) * max;
    const tz = (-cos * iy - sin * ix) * max;
    const k = Math.min(1, dt * (p.grounded ? 12 : 5));
    p.vel.x += (tx - p.vel.x) * k;
    p.vel.z += (tz - p.vel.z) * k;

    // Saut et double saut
    jumpQueued -= dt;
    p.coyote -= dt;
    if (jumpQueued > 0 && !frozen) {
      if (p.grounded || p.coyote > 0) {
        p.vel.y = 9.6; p.grounded = false; p.coyote = 0; p.jumps = 1; jumpQueued = 0; sfx.jump();
      } else if (p.jumps < 2) {
        p.vel.y = 8.6; p.jumps = 2; p.spin = 1; jumpQueued = 0; sfx.doubleJump();
        burst(p.pos.x, p.pos.y + 0.1, p.pos.z, 0xfff8ec, 10, 2.5, 0.5);
      }
    }
    p.vel.y -= 26 * dt;
    if (p.vel.y < -30) p.vel.y = -30;
    if (p.spin > 0) p.spin = Math.max(0, p.spin - dt * 2.4);

    const prevY = p.pos.y;
    const ox = p.pos.x;
    const oz = p.pos.z;
    p.pos.x += p.vel.x * dt;
    p.pos.z += p.vel.z * dt;
    p.pos.y += p.vel.y * dt;

    // Garde-fou : en marchant, on ne tombe pas dans le vide (il faut sauter pour ça)
    if (p.grounded && groundAt(p.pos.x, p.pos.z, prevY + 0.4) === -Infinity) {
      groundAt(ox, oz, prevY + 0.4);
      const from = hit;
      if (from?.kind === 'c') {
        const dx = p.pos.x - from.x;
        const dz = p.pos.z - from.z;
        const d = Math.hypot(dx, dz) || 1;
        p.pos.x = from.x + (dx / d) * (from.r - 0.02);
        p.pos.z = from.z + (dz / d) * (from.r - 0.02);
      } else if (groundAt(p.pos.x, oz, prevY + 0.4) > -Infinity) p.pos.z = oz;
      else if (groundAt(ox, p.pos.z, prevY + 0.4) > -Infinity) p.pos.x = ox;
      else { p.pos.x = ox; p.pos.z = oz; }
    }

    // Obstacles
    for (const c of colliders) {
      const dx = p.pos.x - c.x;
      const dz = p.pos.z - c.z;
      const min = c.r + 0.36;
      const d2 = dx * dx + dz * dz;
      if (d2 < min * min && p.pos.y < 2.2 && d2 > 1e-6) {
        const d = Math.sqrt(d2);
        p.pos.x = c.x + (dx / d) * min;
        p.pos.z = c.z + (dz / d) * min;
      }
    }

    // Sol
    const g = groundAt(p.pos.x, p.pos.z, prevY + 0.4);
    p.landed = false;
    if (p.vel.y <= 0 && p.pos.y <= g) {
      if (!p.grounded) {
        p.landed = true;
        if (p.vel.y < -6) { sfx.land(); burst(p.pos.x, g + 0.1, p.pos.z, 0xfff8ec, 8, 2.5, 0.6); }
      }
      p.pos.y = g;
      p.vel.y = 0;
      p.grounded = true;
      p.jumps = 0;
    } else if (p.grounded) {
      p.grounded = false;
      p.coyote = 0.12;
      p.jumps = 1;
    }
    if (p.grounded && (p.safeT -= dt) < 0) {
      // ne mémoriser que des positions éloignées du vide
      if (groundAt(p.pos.x + p.vel.x * 0.15, p.pos.z + p.vel.z * 0.15, p.pos.y + 0.4) > -Infinity) p.safe.copy(p.pos);
      p.safeT = 0.3;
    }
    if (p.pos.y < -16) {
      sfx.fall();
      p.pos.copy(p.safe);
      p.pos.y += 0.5;
      p.vel.set(0, 0, 0);
      toast(`<b>${t('Oups !', 'Oops!')}</b><span>${t('Le vide, ça ne se débugge pas.', 'You can’t debug the void.')}</span>`, '', 2400);
    }

    const hs = Math.hypot(p.vel.x, p.vel.z);
    if (hs > 0.4) {
      const want = Math.atan2(p.vel.x, p.vel.z);
      let d = want - p.facing;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      p.facing += d * Math.min(1, dt * 12);
    }
    robot.group.position.copy(p.pos);
    robot.group.rotation.y = p.facing;
    p.happy = Math.max(0, p.happy - dt);
    robot.update(dt, { speed: hs, grounded: p.grounded, vy: p.vel.y, landed: p.landed, spin: p.spin, wave: p.happy > 0, happy: p.happy > 0 });

    const gy = groundAt(p.pos.x, p.pos.z, p.pos.y + 0.4);
    blob.visible = gy > -Infinity;
    blob.position.set(p.pos.x, gy + 0.04, p.pos.z);
    const sc = THREE.MathUtils.clamp(1 - (p.pos.y - gy) * 0.12, 0.35, 1);
    blob.scale.setScalar(sc);
  }

  function updateCamera(dt) {
    const p = player.pos;
    const k = 1 - Math.exp(-dt * 7);
    cam.target.x += (p.x - cam.target.x) * k;
    cam.target.z += (p.z - cam.target.z) * k;
    cam.target.y += (Math.max(p.y, -4) + 1.1 - cam.target.y) * (1 - Math.exp(-dt * 4));
    const cp = Math.cos(cam.pitch);
    camPos.set(cam.target.x + Math.sin(cam.yaw) * cp * cam.dist, cam.target.y + Math.sin(cam.pitch) * cam.dist, cam.target.z + Math.cos(cam.yaw) * cp * cam.dist);
    camera.position.copy(camPos);
    camera.lookAt(cam.target);
    sky.position.copy(camera.position);
    for (const l of labels) {
      l.getWorldPosition(tmpV);
      const d = tmpV.distanceTo(camera.position);
      const k = Math.min(1, d / 11); // taille apparente plafonnée de près
      l.scale.set(l.userData.base[0] * k, l.userData.base[1] * k, 1);
      l.material.opacity = THREE.MathUtils.clamp((d - 2.5) / 2, 0, 1);
    }
    sun.position.set(cam.target.x - 22, 38, cam.target.z + 18);
    sun.target.position.copy(cam.target);
  }

  const clock = new THREE.Clock();
  let running = false;
  let raf = 0;
  let time = 0;
  function frame() {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    tick(Math.min(clock.getDelta(), 0.05));
  }
  function tick(dt) {
    time += dt;
    updatePlayer(dt);
    updateBugs(dt, time);
    updateSimon(dt);
    updateInteractions();
    updateZone();
    updateClock(dt);
    for (const fn of level.animated) fn(time, dt);
    updateParticles(dt);
    updateCamera(dt);
    composer.render();
  }

  const resumed = restore();
  refreshHud();
  camera.position.set(0, 6, 16);

  // Reprise d'une partie sauvegardée, remise à zéro, badge
  const saveBox = $('#w-save');
  function refreshSaveBox() {
    if (progress.time < 1 && !progress.finale) { saveBox.hidden = true; return; }
    saveBox.hidden = false;
    saveBox.innerHTML = `<span>${progress.finale ? t('Monde exploré à 100 %.', 'World 100% explored.') : t(`Partie reprise à ${$('#w-percent').textContent}.`, `Game resumed at ${$('#w-percent').textContent}.`)}</span>
      ${progress.finale ? `<button type="button" class="btn small" data-save="badge">${t('Revoir mon badge', 'See my badge')}</button>` : ''}
      <button type="button" class="btn small" data-save="reset">${t('Recommencer à zéro', 'Start over')}</button>`;
  }
  saveBox.addEventListener('click', (e) => {
    const a = e.target.closest('[data-save]')?.dataset.save;
    if (a === 'reset') resetSave();
    if (a === 'badge') { $('#w-intro').hidden = true; openPanel(rewardHtml()); }
  });
  refreshSaveBox();
  if (resumed) $('#w-start').textContent = t('Reprendre', 'Resume');

  const api = {
    resume() {
      if (running) return;
      running = true;
      resize();
      clock.getDelta();
      frame();
    },
    pause() {
      running = false;
      save();
      cancelAnimationFrame(raf);
      keys.clear();
    },
    // Accès pour le débogage dans la console
    debug: { player, progress, save, restore, openChallenge, finale,  cam, chips, bugs, simon, pads, keys, interact, renderer, step: (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) tick(dt); } },
  };
  return api;
}

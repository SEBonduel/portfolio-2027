import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { projects, skillGroups, milestones } from '../data.js';
import { drawCover } from '../covers.js';
import { t } from '../i18n.js';

const FONT = '"Bricolage Grotesque Variable", system-ui, sans-serif';

// Générateur pseudo-aléatoire déterministe : le monde est identique à chaque visite.
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Toutes les étiquettes, pour pouvoir les estomper quand la caméra s'en approche
export const labels = [];

export function makeLabel(text, { size = 64, weight = 700, color = '#141829', bg = '#fff8ec', pad = 30, height = 1 } = {}) {
  const c = document.createElement('canvas');
  const x = c.getContext('2d');
  const font = `${weight} ${size}px ${FONT}`;
  x.font = font;
  const w = Math.ceil(x.measureText(text).width) + pad * 2;
  const h = Math.ceil(size * 1.25) + pad;
  c.width = w;
  c.height = h;
  if (bg) {
    x.fillStyle = bg;
    x.beginPath();
    x.roundRect(0, 0, w, h, h / 2);
    x.fill();
  }
  x.font = font;
  x.fillStyle = color;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, w / 2, h / 2 + size * 0.05);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
  sprite.scale.set((w / h) * height, height, 1);
  sprite.userData.base = [(w / h) * height, height];
  labels.push(sprite);
  return sprite;
}

export const ZONES = {
  hub: { x: 0, z: 0, r: 10, name: t('Camp de base', 'Base camp'), sub: t('Choisis une direction', 'Pick a direction') },
  projects: { x: 0, z: -34, r: 14, name: t('Place des Projets', 'Projects Square'), sub: t('Approche-toi d’une borne', 'Walk up to a kiosk') },
  skills: { x: 34, z: 0, r: 13, name: t('Jardin des Compétences', 'Skills Garden'), sub: t('Attrape toutes les puces', 'Grab every chip') },
  studio: { x: 0, z: 34, r: 11, name: t('Le Studio', 'The Studio'), sub: t('Un petit jeu de mémoire ?', 'Fancy a memory game?') },
  path: { x: -41, z: 0, r: 30, name: t('Sentier du Parcours', 'Career Trail'), sub: t('De 2019 à aujourd’hui', 'From 2019 to today') },
};

export function buildLevel(scene) {
  const rand = rng(2027);
  const platforms = []; // surfaces où l'on peut marcher
  const colliders = []; // obstacles circulaires
  const interactables = [];
  const animated = []; // fonctions (t, dt) appelées à chaque image

  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
  const add = (m, { cast = true, receive = false } = {}) => {
    m.castShadow = cast;
    m.receiveShadow = receive;
    scene.add(m);
    return m;
  };

  /* ---------- Îles & ponts ---------- */
  const rockMat = std(0x5b4a78, { flatShading: true });
  function island(x, z, r, grass, y = 0) {
    const top = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.94, 0.9, 56), std(grass)), { cast: false, receive: true });
    top.position.set(x, y - 0.45, z);
    const geo = new THREE.CylinderGeometry(r * 0.94, r * 0.12, r * 0.95, 14, 3);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const yy = p.getY(i);
      if (yy < r * 0.45) {
        p.setX(i, p.getX(i) * (0.82 + rand() * 0.36));
        p.setZ(i, p.getZ(i) * (0.82 + rand() * 0.36));
      }
    }
    geo.computeVertexNormals();
    const rock = add(new THREE.Mesh(geo, rockMat), { cast: false });
    rock.position.set(x, y - 0.9 - r * 0.475, z);
    platforms.push({ kind: 'c', x, z, r, y });
  }

  const woodMat = std(0xe8c39a);
  const postMat = std(0x7a5a45);
  function bridge(ax, az, bx, bz, width = 3.2) {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    const rot = Math.atan2(-dz, dx);
    const g = new THREE.Group();
    g.position.set((ax + bx) / 2, 0, (az + bz) / 2);
    g.rotation.y = rot;
    const n = Math.max(2, Math.round(len / 1.1));
    for (let i = 0; i < n; i++) {
      const plank = new THREE.Mesh(new RoundedBoxGeometry(len / n - 0.12, 0.22, width, 2, 0.06), woodMat);
      plank.position.set(-len / 2 + (i + 0.5) * (len / n), -0.11, 0);
      plank.receiveShadow = true;
      g.add(plank);
    }
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.9, 8), postMat);
        post.position.set((sx * len) / 2 - sx * 0.3, 0.3, (sz * width) / 2 - sz * 0.12);
        post.castShadow = true;
        g.add(post);
      }
    scene.add(g);
    platforms.push({ kind: 'b', x: g.position.x, z: g.position.z, w: len, d: width, cos: Math.cos(rot), sin: Math.sin(rot), y: 0 });
  }

  const Z = ZONES;
  island(Z.hub.x, Z.hub.z, Z.hub.r, 0x57c98a);
  island(Z.projects.x, Z.projects.z, Z.projects.r, 0x4fb8a8);
  island(Z.skills.x, Z.skills.z, Z.skills.r, 0x8fce6a);
  island(Z.studio.x, Z.studio.z, Z.studio.r, 0xe58ab0);
  bridge(0, -9.3, 0, -20.6);
  bridge(9.3, 0, 21.6, 0);
  bridge(0, 9.3, 0, 23.6);

  // Sentier du parcours : sept îlots reliés
  const steps = [
    [-17, 0], [-25.5, -5], [-34, 0], [-42.5, 5], [-51, 0], [-59.5, -5], [-68, 0],
  ];
  const STEP_R = 3.3;
  steps.forEach(([x, z], i) => {
    island(x, z, STEP_R, i % 2 ? 0xf0c987 : 0xf5d9a0);
    const [px, pz] = i === 0 ? [-9.3, 0] : steps[i - 1];
    const d = Math.hypot(x - px, z - pz);
    const off = i === 0 ? 0 : STEP_R - 0.4;
    const ux = (x - px) / d;
    const uz = (z - pz) / d;
    bridge(px + ux * off, pz + uz * off, x - ux * (STEP_R - 0.4), z - uz * (STEP_R - 0.4), 2.2);
  });

  /* ---------- Décor ---------- */
  const leafMats = [std(0x2f9e78, { flatShading: true }), std(0x3fb58a, { flatShading: true }), std(0xf2a65a, { flatShading: true })];
  function tree(x, z, s = 1, mat = leafMats[0]) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.22 * s, 1.1 * s, 7), postMat);
    trunk.position.y = 0.55 * s;
    trunk.castShadow = true;
    g.add(trunk);
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry((1.05 - i * 0.25) * s, 1.3 * s, 7), mat);
      cone.position.y = (1.4 + i * 0.75) * s;
      cone.rotation.y = rand() * 3;
      cone.castShadow = true;
      g.add(cone);
    }
    g.position.set(x, 0, z);
    scene.add(g);
    colliders.push({ x, z, r: 0.35 * s });
  }
  function rock(x, z, s = 1) {
    const m = add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 * s, 0), std(0x9a8fb5, { flatShading: true })));
    m.position.set(x, 0.3 * s, z);
    m.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    m.scale.y = 0.75;
    colliders.push({ x, z, r: 0.5 * s });
  }
  function scatter(zone, n, avoid) {
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2;
      const rr = zone.r - 1 - rand() * 1.4;
      const x = zone.x + Math.sin(a) * rr;
      const z = zone.z + Math.cos(a) * rr;
      if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue;
      if (rand() < 0.72) tree(x, z, 0.8 + rand() * 0.7, leafMats[Math.floor(rand() * leafMats.length)]);
      else rock(x, z, 0.7 + rand() * 0.8);
    }
  }
  scatter(Z.hub, 16, [[0, -9, 4], [9, 0, 4], [0, 9, 4], [-9, 0, 4]]);
  scatter(Z.projects, 20, [[0, -20, 5]]);
  scatter(Z.skills, 16, [[21, 0, 5]]);
  scatter(Z.studio, 12, [[0, 23, 5], [0, 42, 6]]);

  // Touffes d'herbe / fleurs
  const tuftGeo = new THREE.ConeGeometry(0.06, 0.24, 5);
  const tuftMats = [std(0x2f9e78), std(0xfff3c4), std(0xff8f6b)];
  for (const zone of [Z.hub, Z.projects, Z.skills, Z.studio]) {
    for (let i = 0; i < 45; i++) {
      const a = rand() * Math.PI * 2;
      const rr = Math.sqrt(rand()) * (zone.r - 0.6);
      const t = new THREE.Mesh(tuftGeo, tuftMats[Math.floor(rand() * 3)]);
      t.position.set(zone.x + Math.sin(a) * rr, 0.11, zone.z + Math.cos(a) * rr);
      scene.add(t);
    }
  }

  // Nuages et îlots lointains
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffeee0, flatShading: true, roughness: 1 });
  const clouds = [];
  for (let i = 0; i < 22; i++) {
    const g = new THREE.Group();
    const n = 3 + Math.floor(rand() * 3);
    for (let j = 0; j < n; j++) {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + rand() * 1.6, 1), cloudMat);
      s.position.set(j * 2 - n, rand() * 0.8, rand() * 1.4);
      s.scale.y = 0.7;
      g.add(s);
    }
    const a = rand() * Math.PI * 2;
    const d = 60 + rand() * 70;
    g.position.set(Math.sin(a) * d, -10 + rand() * 30, Math.cos(a) * d);
    g.scale.setScalar(0.8 + rand() * 1.6);
    g.userData.speed = 0.3 + rand() * 0.6;
    scene.add(g);
    clouds.push(g);
  }
  animated.push((t, dt) => {
    for (const c of clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 130) c.position.x = -130;
    }
  });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rand();
    const d = 75 + rand() * 40;
    const r = 3 + rand() * 5;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.1, r * 1.3, 9, 1), rockMat);
    m.position.set(Math.sin(a) * d, -6 + rand() * 22, Math.cos(a) * d);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r, 0.5, 9), std(0x57c98a));
    top.position.y = r * 0.65 + 0.2;
    m.add(top);
    scene.add(m);
    const y0 = m.position.y;
    const ph = rand() * 6;
    animated.push((t) => (m.position.y = y0 + Math.sin(t * 0.4 + ph) * 0.8));
  }

  /* ---------- Camp de base ---------- */
  function signpost(x, z, text) {
    const post = add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.2, 8), postMat));
    post.position.set(x, 1.1, z);
    const l = makeLabel(text, { height: 0.72 });
    l.position.set(x, 2.3, z);
    scene.add(l);
    colliders.push({ x, z, r: 0.3 });
  }
  signpost(-2.4, -8.2, t('↑ Projets', '↑ Projects'), 0);
  signpost(8.2, -2.4, t('Compétences →', 'Skills →'), Math.PI / 2);
  signpost(2.4, 8.2, t('↓ Le Studio', '↓ The Studio'), 0);
  signpost(-8.2, 2.4, t('← Parcours', '← Career'), Math.PI / 2);

  // Panneau « À propos » avec la photo
  {
    const g = new THREE.Group();
    g.position.set(-4.6, 0, -4.2);
    g.rotation.y = 0.55;
    const frame = new THREE.Mesh(new RoundedBoxGeometry(2.7, 2.7, 0.22, 4, 0.12), std(0xff6b4a));
    frame.position.y = 2.25;
    frame.castShadow = true;
    const tex = new THREE.TextureLoader().load('/profile.jpg');
    tex.colorSpace = THREE.SRGBColorSpace;
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: tex }));
    photo.position.set(0, 2.25, 0.12);
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1, 8), postMat);
      leg.position.set(s * 0.9, 0.5, 0);
      leg.castShadow = true;
      g.add(leg);
    }
    g.add(frame, photo);
    scene.add(g);
    const l = makeLabel(t('Qui est Sébastien ?', 'Who is Sébastien?'), { height: 0.5 });
    l.position.set(-4.6, 4.05, -4.2);
    scene.add(l);
    colliders.push({ x: -4.6, z: -4.2, r: 1.2 });
    interactables.push({ id: 'about', x: -4.6, z: -4.2, r: 3.2, prompt: t('Qui est Sébastien ?', 'Who is Sébastien?') });
  }

  // Antenne « Contact »
  {
    const g = new THREE.Group();
    g.position.set(4.8, 0, -4.2);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 2.4, 10), std(0xfff8ec));
    mast.position.y = 1.2;
    mast.castShadow = true;
    const dish = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.6), std(0xff6b4a, { side: THREE.DoubleSide }));
    dish.position.y = 3.25;
    dish.rotation.set(Math.PI - 0.7, 0, 0.3);
    dish.castShadow = true;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffc93c, emissiveIntensity: 3 }));
    tip.position.set(0, 2.9, 0.5);
    g.add(mast, dish, tip);
    scene.add(g);
    animated.push((t) => {
      g.rotation.y = Math.sin(t * 0.5) * 0.5;
      tip.material.emissiveIntensity = 2 + Math.sin(t * 4) * 1.5;
    });
    const l = makeLabel('Contact', { height: 0.5 });
    l.position.set(4.8, 4.5, -4.2);
    scene.add(l);
    colliders.push({ x: 4.8, z: -4.2, r: 0.6 });
    interactables.push({ id: 'contact', x: 4.8, z: -4.2, r: 3, prompt: t('Me contacter', 'Contact me') });
  }

  /* ---------- Place des projets ---------- */
  const plaza = add(new THREE.Mesh(new THREE.CircleGeometry(8.2, 48), std(0xfff3dc)), { cast: false, receive: true });
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(Z.projects.x, 0.02, Z.projects.z);
  projects.forEach((p, i) => {
    const a = THREE.MathUtils.degToRad(40 + (i * 280) / (projects.length - 1));
    const x = Z.projects.x + Math.sin(a) * 9.6;
    const z = Z.projects.z + Math.cos(a) * 9.6;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = a + Math.PI;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.3, 20), std(0x141829, { roughness: 0.4 }));
    base.position.y = 0.15;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.3, 10), std(0x141829, { roughness: 0.4 }));
    post.position.y = 0.9;
    const frame = new THREE.Mesh(new RoundedBoxGeometry(2.7, 1.8, 0.2, 4, 0.1), std(0x141829, { roughness: 0.4 }));
    frame.position.y = 2.2;
    frame.rotation.x = -0.12;
    const tex = p.image ? new THREE.TextureLoader().load(p.image) : new THREE.CanvasTexture(drawCover(p, 800, 500));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.56), new THREE.MeshBasicMaterial({ map: tex }));
    screen.position.set(0, 2.2, 0.11);
    screen.rotation.x = -0.12;
    for (const m of [base, post, frame]) m.castShadow = true;
    g.add(base, post, frame, screen);
    scene.add(g);
    const l = makeLabel(p.name, { height: 0.48 });
    l.position.set(x, 3.6, z);
    scene.add(l);
    colliders.push({ x, z, r: 0.95 });
    interactables.push({ id: 'project', index: i, x, z, r: 3, prompt: t(`Voir « ${p.name} »`, `View “${p.name}”`) });
  });

  /* ---------- Jardin des compétences ---------- */
  const slabMat = std(0xfff8ec, { roughness: 0.5 });
  const slabs = [];
  for (let i = 0; i < 5; i++) {
    const a = THREE.MathUtils.degToRad(-150 + i * 50);
    const x = Z.skills.x + Math.sin(a) * 4.6;
    const z = Z.skills.z + Math.cos(a) * 4.6;
    const y = 1.3 * (i + 1);
    const m = add(new THREE.Mesh(new RoundedBoxGeometry(2.9, 0.4, 2.9, 4, 0.16), slabMat), { receive: true });
    m.position.set(x, y - 0.2, z);
    m.rotation.y = a;
    const trim = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.05, 8, 32), new THREE.MeshStandardMaterial({ color: 0, emissive: 0x4fd1c5, emissiveIntensity: 1.6 }));
    trim.rotation.x = Math.PI / 2;
    trim.position.y = -0.24;
    m.add(trim);
    const ph = i * 1.3;
    platforms.push({ kind: 'b', x, z, w: 2.9, d: 2.9, cos: Math.cos(a), sin: Math.sin(a), y });
    slabs.push({ x, y, z });
    animated.push((t) => (trim.material.emissiveIntensity = 1.4 + Math.sin(t * 2 + ph) * 0.6));
  }

  const all = skillGroups.flatMap((g) => g.items.map((name) => ({ name, group: g.name, color: g.color })));
  const pick = (names) => names.map((n) => all.splice(all.findIndex((s) => s.name === n), 1)[0]);
  const onSlabs = pick(['GitHub / GitLab', 'PHP', 'ReactJS', 'JavaScript', 'Three.js']);
  const onBridge = pick(['HTML', 'CSS', 'VS Code / PhpStorm']);
  const center = all.splice(0, 3);
  const chipGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 6);
  const chips = [];
  function chip(skill, x, y, z) {
    const mat = new THREE.MeshStandardMaterial({ color: skill.color, emissive: skill.color, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.4 });
    const m = add(new THREE.Mesh(chipGeo, mat));
    m.rotation.x = Math.PI / 2;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.add(m);
    const l = makeLabel(skill.name, { height: 0.36, size: 56 });
    l.position.y = 0.72;
    g.add(l);
    scene.add(g);
    chips.push({ ...skill, group3d: g, x, y, z, phase: rand() * 6, collected: false });
  }
  onSlabs.forEach((s, i) => chip(s, slabs[i].x, slabs[i].y + 1, slabs[i].z));
  onBridge.forEach((s, i) => chip(s, 12 + i * 3.4, 1, 0));
  center.forEach((s, i) => {
    const a = (i / 3) * Math.PI * 2;
    chip(s, Z.skills.x + Math.sin(a) * 1.6, 1, Z.skills.z + Math.cos(a) * 1.6);
  });
  all.forEach((s, i) => {
    const a = (i / all.length) * Math.PI * 2 + 0.4;
    const rr = i % 2 ? 9.6 : 8;
    chip(s, Z.skills.x + Math.sin(a) * rr, i % 3 === 0 ? 2.4 : 1, Z.skills.z + Math.cos(a) * rr);
  });
  animated.push((t) => {
    for (const c of chips) {
      if (c.collected) continue;
      c.group3d.children[0].rotation.z = t * 1.6 + c.phase;
      c.group3d.position.y = c.y + Math.sin(t * 2 + c.phase) * 0.14;
    }
  });

  /* ---------- Sentier du parcours ---------- */
  const marks = steps.map(([x, z], i) => {
    const m = milestones[i];
    const ox = x;
    const oz = z - 1.5;
    const pole = add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.6, 8), std(0xfff8ec)));
    pole.position.set(ox, 1.8, oz);
    const flag = add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 0.05), std(0x8d86a3)));
    flag.position.set(ox + 0.7, 0.7, oz);
    const ring = add(new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.07, 8, 40), new THREE.MeshStandardMaterial({ color: 0x8d86a3, emissive: 0xff6b4a, emissiveIntensity: 0 })), { cast: false });
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 0.06, z);
    const l = makeLabel(m.year, { height: 0.6, bg: '#141829', color: '#fff8ec' });
    l.position.set(ox, 4.1, oz);
    scene.add(l);
    colliders.push({ x: ox, z: oz, r: 0.25 });
    interactables.push({ id: 'milestone', index: i, x, z, r: 2.6, prompt: t(`Relire « ${m.title} »`, `Reread “${m.title}”`) });
    return { x, z, flag, ring, done: false, raise: 0 };
  });
  animated.push((t, dt) => {
    for (const m of marks) {
      if (!m.done) continue;
      m.raise = Math.min(1, m.raise + dt * 1.6);
      const e = 1 - Math.pow(1 - m.raise, 3);
      m.flag.position.y = 0.7 + e * 2.5;
      m.flag.rotation.y = Math.sin(t * 3 + m.x) * 0.25;
    }
  });
  // Téléporteur de retour au bout du sentier
  {
    const [x, z] = steps[steps.length - 1];
    const pad = add(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1, 0.16, 28), new THREE.MeshStandardMaterial({ color: 0x141829, emissive: 0x4fd1c5, emissiveIntensity: 1.2 })), { cast: false });
    pad.position.set(x - 1.6, 0.08, z + 1.2);
    animated.push((t) => (pad.material.emissiveIntensity = 1 + Math.sin(t * 3) * 0.6));
    interactables.push({ id: 'teleport', x: x - 1.6, z: z + 1.2, r: 1.4, prompt: t('Retour au camp de base', 'Back to base camp') });
  }

  /* ---------- Le Studio ---------- */
  const padColors = [0xff6b4a, 0xffd23f, 0x4fd1c5, 0xc084fc];
  const pads = padColors.map((color, i) => {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const x = Z.studio.x + Math.sin(a) * 5;
    const z = Z.studio.z + Math.cos(a) * 5;
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25, roughness: 0.4 });
    const m = add(new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.14, 32), mat), { cast: false, receive: true });
    m.position.set(x, 0.07, z);
    return { x, z, mat, mesh: m, flash: 0 };
  });
  animated.push((t, dt) => {
    for (const p of pads) {
      p.flash = Math.max(0, p.flash - dt * 2.2);
      p.mat.emissiveIntensity = 0.25 + p.flash * 3;
      p.mesh.position.y = 0.07 - p.flash * 0.04;
    }
  });
  {
    // Ampli au centre
    const amp = add(new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.6, 0.9, 4, 0.12), std(0x141829, { roughness: 0.4 })));
    amp.position.set(Z.studio.x, 0.8, Z.studio.z);
    const grill = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), std(0x3a3f5c));
    grill.position.set(0, -0.1, 0.46);
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), new THREE.MeshStandardMaterial({ color: 0, emissive: 0xff6b4a, emissiveIntensity: 3 }));
    led.position.set(0.5, 0.6, 0.46);
    amp.add(grill, led);
    amp.rotation.y = Math.PI;
    animated.push((t) => (grill.scale.setScalar(1 + Math.sin(t * 9) * 0.02)));
    const l = makeLabel(t('Jeu de mémoire', 'Memory game'), { height: 0.5 });
    l.position.set(Z.studio.x, 2.3, Z.studio.z);
    scene.add(l);
    colliders.push({ x: Z.studio.x, z: Z.studio.z, r: 1 });
    interactables.push({ id: 'simon', x: Z.studio.x, z: Z.studio.z, r: 2.8, prompt: t('Lancer le jeu de mémoire', 'Start the memory game') });

    // Guitare géante
    const g = new THREE.Group();
    const bodyMat = std(0xff6b4a, { roughness: 0.35 });
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.5, 32), bodyMat);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.5, 32), bodyMat);
    b2.position.z = -1.9;
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.52, 24), std(0x141829));
    hole.position.z = -0.7;
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 4.4), std(0x7a5a45));
    neck.position.set(0, 0.1, -5);
    const headstock = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.25, 1.2, 3, 0.1), std(0x141829));
    headstock.position.set(0, 0.1, -7.6);
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.02, 7.6), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3c4, emissiveIntensity: 1 }));
      s.position.set(-0.15 + i * 0.1, 0.28, -3.7);
      g.add(s);
    }
    g.add(b1, b2, hole, neck, headstock);
    g.traverse((o) => (o.castShadow = true));
    g.rotation.set(Math.PI / 2 - 0.16, 0, 0.12);
    const stand = new THREE.Group();
    stand.add(g);
    stand.rotation.y = Math.PI;
    stand.position.set(Z.studio.x + 0.5, 1.7, Z.studio.z + 8.6);
    scene.add(stand);
    colliders.push({ x: Z.studio.x + 0.5, z: Z.studio.z + 8.4, r: 1.9 });
  }

  // Titres flottants au-dessus des zones
  for (const [key, y] of [['projects', 7.5], ['skills', 10.5], ['studio', 9]]) {
    const z = Z[key];
    const l = makeLabel(z.name.toUpperCase(), { height: 1.1, weight: 800, bg: '#141829', color: '#fff8ec' });
    l.position.set(z.x, y, z.z);
    scene.add(l);
  }

  return { platforms, colliders, interactables, animated, chips, marks, pads, steps };
}

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Petit robot original, entièrement construit à partir de primitives.
// Il regarde vers +Z. Hauteur totale ≈ 1,5 unité.
export function createRobot() {
  const root = new THREE.Group();
  const rig = new THREE.Group(); // reçoit le squash & stretch
  root.add(rig);

  const shell = new THREE.MeshStandardMaterial({ color: 0xf7f0e3, roughness: 0.32, metalness: 0.05 });
  const coral = new THREE.MeshStandardMaterial({ color: 0xff6b4a, roughness: 0.4 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x141829, roughness: 0.25, metalness: 0.3 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xb8ff5a, emissiveIntensity: 2.4 });
  const glow = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc93c, emissiveIntensity: 3 });

  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  // Corps
  const body = new THREE.Group();
  body.position.y = 0.6;
  rig.add(body);
  const torso = mesh(new THREE.SphereGeometry(0.33, 24, 18), shell, body);
  torso.scale.set(1, 1.08, 0.92);
  mesh(new THREE.TorusGeometry(0.3, 0.045, 10, 28), coral, body, 0, -0.06, 0).rotation.x = Math.PI / 2;
  mesh(new RoundedBoxGeometry(0.3, 0.34, 0.16, 4, 0.06), coral, body, 0, 0.04, -0.3); // sac à dos
  const core = mesh(new THREE.CircleGeometry(0.07, 20), glow, body, 0, 0.1, 0.305);
  core.castShadow = false;

  // Tête
  const head = new THREE.Group();
  head.position.y = 1.18;
  rig.add(head);
  mesh(new RoundedBoxGeometry(0.78, 0.58, 0.62, 6, 0.2), shell, head);
  mesh(new RoundedBoxGeometry(0.62, 0.38, 0.1, 5, 0.1), dark, head, 0, -0.01, 0.275);
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 20), coral, head, s * 0.41, 0, 0);
    ear.rotation.z = Math.PI / 2;
  }
  const eyeGeo = new RoundedBoxGeometry(0.11, 0.17, 0.02, 3, 0.05);
  const eyes = new THREE.Group();
  eyes.position.set(0, 0, 0.33);
  head.add(eyes);
  const eyeL = mesh(eyeGeo, eyeMat, eyes, -0.14);
  const eyeR = mesh(eyeGeo, eyeMat, eyes, 0.14);
  eyeL.castShadow = eyeR.castShadow = false;

  // Antenne
  const antenna = new THREE.Group();
  antenna.position.y = 0.29;
  head.add(antenna);
  mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 8), dark, antenna, 0, 0.13, 0);
  const bulb = mesh(new THREE.SphereGeometry(0.065, 16, 12), glow, antenna, 0, 0.29, 0);

  // Jambes
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.15, 0.32, 0);
    rig.add(leg);
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 10), dark, leg, 0, -0.1, 0);
    const foot = mesh(new THREE.SphereGeometry(0.13, 16, 12), coral, leg, 0, -0.24, 0.04);
    foot.scale.set(1, 0.62, 1.35);
    legs.push(leg);
  }

  // Mains flottantes
  const hands = [];
  for (const s of [-1, 1]) {
    const hand = mesh(new THREE.SphereGeometry(0.115, 16, 12), shell, rig, s * 0.5, 0.58, 0.02);
    hand.userData.side = s;
    hands.push(hand);
  }

  const st = { t: Math.random() * 10, blink: 2, squash: 0, lean: 0, spin: 0, look: new THREE.Vector2() };

  /**
   * @param {number} dt
   * @param {{speed?:number, grounded?:boolean, vy?:number, wave?:boolean, spin?:number, look?:{x:number,y:number}}} s
   */
  function update(dt, s = {}) {
    const speed = s.speed ?? 0;
    const grounded = s.grounded ?? true;
    const vy = s.vy ?? 0;
    st.t += dt * (grounded ? 1 + speed * 1.5 : 1);
    const t = st.t;
    const run = Math.min(speed / 6, 1.4);

    // Squash & stretch
    const target = grounded ? 0 : THREE.MathUtils.clamp(vy * 0.03, -0.22, 0.25);
    st.squash += (target - st.squash) * Math.min(1, dt * 14);
    if (s.landed) st.squash = -0.3;
    rig.scale.set(1 - st.squash * 0.5, 1 + st.squash, 1 - st.squash * 0.5);

    // Jambes et balancement
    const swing = grounded ? Math.sin(t * 1.9) * 0.95 * run : 0.5;
    legs[0].rotation.x = grounded ? swing : -0.5;
    legs[1].rotation.x = grounded ? -swing : 0.45;
    body.position.y = 0.6 + (grounded ? Math.abs(Math.sin(t * 1.9)) * 0.05 * run + Math.sin(t * 0.9) * 0.012 : 0);
    head.position.y = 1.18 + (grounded ? Math.abs(Math.sin(t * 1.9 + 0.4)) * 0.06 * run + Math.sin(t * 0.9 + 0.5) * 0.018 : 0.03);
    st.lean += (run * 0.22 - st.lean) * Math.min(1, dt * 8);
    rig.rotation.x = st.lean;

    // Pirouette (double saut / attaque)
    st.spin = s.spin ?? 0;
    rig.rotation.y = st.spin > 0 ? (1 - st.spin) * Math.PI * 4 : 0;

    // Mains
    for (const h of hands) {
      const side = h.userData.side;
      if (s.wave && side === 1) {
        h.position.set(0.56 + Math.sin(t * 5) * 0.1, 1.2 + Math.cos(t * 5) * 0.04, 0.05);
      } else if (st.spin > 0) {
        h.position.set(side * 0.72, 0.7, 0);
      } else if (!grounded) {
        h.position.set(side * 0.56, 0.86 - vy * 0.015, 0);
      } else {
        h.position.set(side * 0.5, 0.58 + Math.sin(t * 0.9 + side) * 0.02, 0.02 - Math.sin(t * 1.9) * side * 0.3 * run);
      }
    }

    // Regard
    const lx = s.look?.x ?? 0;
    const ly = s.look?.y ?? 0;
    st.look.x += (lx - st.look.x) * Math.min(1, dt * 6);
    st.look.y += (ly - st.look.y) * Math.min(1, dt * 6);
    head.rotation.y = st.look.x * 0.6;
    head.rotation.x = -st.look.y * 0.35;
    eyes.position.x = st.look.x * 0.07;
    eyes.position.y = st.look.y * 0.04;

    // Clignement
    st.blink -= dt;
    let eyeScale = 1;
    if (st.blink < 0.12) eyeScale = Math.max(0.08, Math.abs(st.blink - 0.06) / 0.06);
    if (st.blink < 0) st.blink = 1.8 + Math.random() * 3;
    if (s.happy) eyeScale = 0.45;
    eyeL.scale.y = eyeR.scale.y = eyeScale;

    // Antenne
    antenna.rotation.z = Math.sin(t * 2.1) * 0.08 * (1 + run * 2);
    antenna.rotation.x = -st.lean * 1.2;
    bulb.material.emissiveIntensity = 2.6 + Math.sin(t * 3) * 0.8;
  }

  return { group: root, update };
}

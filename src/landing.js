import * as THREE from 'three';
import { createRobot } from './world/robot.js';

// Scène d'accueil : le robot attend sur son îlot et suit le curseur du regard.
export function createLanding() {
  const canvas = document.querySelector('#landing-canvas');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return { resume() {}, pause() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xcfdcff, 0xff8a5c, 1.5));
  const sun = new THREE.DirectionalLight(0xffe4bd, 3);
  sun.position.set(-4, 7, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xff6b4a, 2.2);
  rim.position.set(5, 2, -5);
  scene.add(rim);

  const stage = new THREE.Group();
  scene.add(stage);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.8, 0.4, 48), new THREE.MeshStandardMaterial({ color: 0x57c98a, roughness: 0.85 }));
  top.position.y = -0.2;
  top.receiveShadow = true;
  const rock = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 0.25, 2, 9, 2), new THREE.MeshStandardMaterial({ color: 0x5b4a78, flatShading: true }));
  rock.position.y = -1.4;
  stage.add(top, rock);
  for (const [x, z, s] of [[-1.2, -0.7, 0.7], [1.25, -0.5, 0.5]]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.5 * s, 1.5 * s, 7), new THREE.MeshStandardMaterial({ color: 0x2f9e78, flatShading: true }));
    cone.position.set(x, 0.75 * s, z);
    cone.castShadow = true;
    stage.add(cone);
  }
  const robot = createRobot();
  robot.group.rotation.y = 0;
  stage.add(robot.group);

  // Puces en orbite
  const chips = [0xff7a59, 0x4fd1c5, 0xffd23f, 0xc084fc, 0xff7a59, 0x4fd1c5].map((color, i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 6), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.7, roughness: 0.3, metalness: 0.4 }));
    m.userData = { a: (i / 6) * Math.PI * 2, r: 2.3 + (i % 2) * 0.5, y: 0.6 + (i % 3) * 0.6 };
    stage.add(m);
    return m;
  });

  const mouse = { x: 0, y: 0 };
  let hover = null;
  let jump = 0;
  addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = -((e.clientY / innerHeight) * 2 - 1);
  });
  for (const a of document.querySelectorAll('.choice')) {
    const on = () => { hover = a.dataset.mode; if (hover === 'world') jump = 1; };
    const off = () => (hover = null);
    a.addEventListener('pointerenter', on);
    a.addEventListener('pointerleave', off);
    a.addEventListener('focus', on);
    a.addEventListener('blur', off);
  }

  let wide = true;
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    wide = w > 900;
    // sur grand écran le robot occupe la moitié droite ; sur mobile, le haut de page
    camera.position.set(0, 1.5, wide ? 11 : 13);
    camera.lookAt(0, 0.6, 0);
    camera.setViewOffset(w, h, wide ? -w * 0.24 : 0, wide ? 0 : h * 0.24, w, h);
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);

  const clock = new THREE.Clock();
  let running = false;
  let raf = 0;
  let t = 0;
  let vy = 0;
  let y = 0;
  function frame() {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;
    if (jump && y === 0) { vy = 6.5; jump = 0; }
    vy -= 22 * dt;
    y = Math.max(0, y + vy * dt);
    if (y === 0) vy = 0;
    robot.group.position.y = y;
    stage.position.y = Math.sin(t * 0.9) * 0.12;
    stage.rotation.y = -0.35 + mouse.x * 0.25;
    // le robot regarde vers le curseur (ou vers les boutons, à gauche, sur grand écran)
    const lookX = THREE.MathUtils.clamp(mouse.x * 1.4 + (wide ? -0.45 : 0), -1.2, 1.2);
    robot.update(dt, { grounded: y === 0, vy, wave: hover === 'world', happy: hover === 'world', look: { x: lookX, y: mouse.y * 0.8 - 0.1 } });
    for (const c of chips) {
      const a = c.userData.a + t * 0.5;
      c.position.set(Math.sin(a) * c.userData.r, c.userData.y + Math.sin(t * 1.5 + c.userData.a) * 0.15, Math.cos(a) * c.userData.r);
      c.rotation.set(Math.PI / 2, 0, t * 2 + c.userData.a);
    }
    renderer.render(scene, camera);
  }

  return {
    resume() {
      if (running) return;
      running = true;
      resize();
      clock.getDelta();
      frame();
    },
    pause() {
      running = false;
      cancelAnimationFrame(raf);
    },
  };
}

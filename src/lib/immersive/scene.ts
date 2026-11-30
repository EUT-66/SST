// Scène 3D « base vie de chantier » pour la maquette immersive (Three.js, formes simples).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type Pose = 'assis' | 'tousse' | 'penche' | 'gorge' | 'effondre' | 'sol' | 'ok';
export type CameraSpot = 'face' | 'derriere' | 'cote' | 'au_sol' | 'large';

const SKIN = new THREE.Color('#e0ac85');
const CYANOSE = new THREE.Color('#7f8fb8');

interface Person {
  root: THREE.Group;
  body: THREE.Group;
  torso: THREE.Group;
  head: THREE.Mesh;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
}

const mat = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.8 });

function limb(length: number, radius: number, material: THREE.Material) {
  const pivot = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 8), material);
  mesh.position.y = -length / 2 - radius;
  mesh.castShadow = true;
  pivot.add(mesh);
  return pivot;
}

/** Personnage simple : gilet de chantier, casque facultatif. */
function makePerson(vest: string, trousers: string, helmet?: string): Person {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const legL = limb(0.42, 0.09, mat(trousers));
  const legR = limb(0.42, 0.09, mat(trousers));
  legL.position.set(-0.11, 0.9, 0);
  legR.position.set(0.11, 0.9, 0);
  const torso = new THREE.Group();
  torso.position.y = 0.92;
  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.36, 4, 10), mat(vest));
  chest.position.y = 0.3;
  chest.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.05, 16), mat('#d8dde0'));
  stripe.position.y = 0.25;
  torso.add(chest, stripe);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), new THREE.MeshStandardMaterial({ color: SKIN.clone(), roughness: 0.6 }));
  head.position.y = 0.78;
  head.castShadow = true;
  const eyes = new THREE.Group();
  for (const x of [-0.05, 0.05]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), mat('#1f2933'));
    eye.position.set(x, 0.02, 0.135);
    eyes.add(eye);
  }
  head.add(eyes);
  if (helmet) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(helmet));
    h.position.y = 0.03;
    head.add(h);
  }
  const armL = limb(0.36, 0.065, mat(vest));
  const armR = limb(0.36, 0.065, mat(vest));
  armL.position.set(-0.27, 0.55, 0);
  armR.position.set(0.27, 0.55, 0);
  torso.add(head, armL, armR);
  body.add(legL, legR, torso);
  return { root, body, torso, head, armL, armR, legL, legR };
}

/** Applique une posture (t = temps en secondes, pour les mouvements de toux ou d'étouffement). */
function applyPose(p: Person, pose: Pose, t: number, bump: number) {
  const r = (g: THREE.Object3D, x = 0, y = 0, z = 0) => g.rotation.set(x, y, z);
  p.body.rotation.set(0, 0, 0);
  p.body.position.set(0, 0, 0);
  r(p.torso);
  r(p.head);
  r(p.legL);
  r(p.legR);
  r(p.armL, 0, 0, 0.12);
  r(p.armR, 0, 0, -0.12);
  const shake = Math.sin(t * 18) * 0.04;
  switch (pose) {
    case 'assis':
      p.body.position.y = -0.45;
      r(p.legL, -1.5);
      r(p.legR, -1.5);
      r(p.armL, -0.6, 0, 0.1);
      r(p.armR, -0.9, 0, -0.1);
      break;
    case 'tousse':
      r(p.torso, 0.25 + Math.abs(Math.sin(t * 6)) * 0.15);
      r(p.armR, -2.3, 0, 0.35);
      break;
    case 'penche':
      r(p.torso, 0.65 + Math.abs(Math.sin(t * 5)) * 0.08 + bump * 0.25);
      r(p.armL, -0.5, 0, 0.2);
      r(p.armR, -0.5, 0, -0.2);
      break;
    case 'gorge':
      r(p.torso, 0.15 + shake + bump * 0.3);
      r(p.head, -0.25 + shake);
      r(p.armL, -2.35, 0, 0.5);
      r(p.armR, -2.35, 0, -0.5);
      break;
    case 'effondre':
      p.body.position.y = -0.35;
      r(p.legL, -0.8);
      r(p.legR, -0.8);
      r(p.torso, 0.5);
      r(p.armL, 0, 0, 0.4);
      r(p.armR, 0, 0, -0.4);
      break;
    case 'sol':
      p.body.rotation.x = -Math.PI / 2;
      p.body.position.set(0, 0.12, 0.9);
      r(p.armL, 0, 0, 0.3);
      r(p.armR, 0, 0, -0.3);
      break;
    case 'ok':
      break;
  }
}

function textTexture(text: string, bg: string, fg: string, w = 512, h = 192) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = fg;
  ctx.font = `bold ${Math.round(h * 0.45)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2);
  return new THREE.CanvasTexture(c);
}

function buildDecor(scene: THREE.Scene) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat('#b9aa8d'));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  // bungalow de chantier
  const bungalow = new THREE.Mesh(new THREE.BoxGeometry(6, 2.6, 2.4), mat('#e7e9ea'));
  bungalow.position.set(0, 1.3, -3);
  bungalow.castShadow = true;
  bungalow.receiveShadow = true;
  scene.add(bungalow);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2, 0.05), mat('#5b6770'));
  door.position.set(1.8, 1, -1.78);
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 0.05), new THREE.MeshStandardMaterial({ color: '#9cc4d8', roughness: 0.2 }));
  win.position.set(-1.2, 1.6, -1.78);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: textTexture('BASE VIE', '#1a7f4b', '#ffffff') }));
  sign.position.set(0.2, 2.35, -1.77);
  // défibrillateur au mur
  const dae = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.12), new THREE.MeshStandardMaterial({ map: textTexture('DAE', '#1aa260', '#ffffff', 256, 256) }));
  dae.position.set(2.6, 1.5, -1.74);
  scene.add(door, win, sign, dae);
  // table de pause et banc
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.8), mat('#8a6a46'));
  top.position.set(-0.6, 0.75, -0.6);
  top.castShadow = true;
  scene.add(top);
  for (const [x, z] of [[-1.4, -0.9], [0.2, -0.9], [-1.4, -0.3], [0.2, -0.3]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.06), mat('#6b5236'));
    leg.position.set(x, 0.375, z);
    scene.add(leg);
  }
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.3), mat('#8a6a46'));
  bench.position.set(-0.6, 0.45, 0.05);
  scene.add(bench);
  const sandwich = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.08), mat('#d9a65b'));
  sandwich.position.set(-0.3, 0.81, -0.5);
  const thermos = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 12), mat('#c0392b'));
  thermos.position.set(-1.1, 0.9, -0.7);
  scene.add(sandwich, thermos);
  // chantier autour
  for (const [x, z] of [[3.5, 1], [4.2, 2.5], [-3.8, 1.8]]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 16), mat('#f36c21'));
    cone.position.set(x, 0.275, z);
    cone.castShadow = true;
    scene.add(cone);
  }
  for (let i = 0; i < 12; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.2), mat('#9aa0a4'));
    b.position.set(-4.5 + (i % 3) * 0.52, 0.1 + Math.floor(i / 3) * 0.21, -0.5);
    b.castShadow = true;
    scene.add(b);
  }
}

const SPOTS: Record<CameraSpot, { pos: [number, number, number]; target: [number, number, number] }> = {
  large: { pos: [3.2, 2.4, 5.4], target: [0, 1, 0.2] },
  face: { pos: [0.7, 1.7, 3.6], target: [0, 1.15, 0.6] },
  cote: { pos: [2.8, 1.8, 2.6], target: [0, 1.1, 0.6] },
  derriere: { pos: [-0.5, 1.8, -1.2], target: [0.1, 1.1, 0.9] },
  au_sol: { pos: [1.6, 2.2, 2.6], target: [0, 0.2, 1.0] },
};

export interface ImmersiveScene {
  setState: (s: { pose: Pose; camera: CameraSpot; health: number; phoneUp: boolean }) => void;
  /** Petit mouvement de la victime (claque, compression). */
  bump: () => void;
  setGyro: (on: boolean) => Promise<boolean>;
  dispose: () => void;
}

export function createScene(canvas: HTMLCanvasElement): ImmersiveScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#bfe3f5');
  scene.fog = new THREE.Fog('#bfe3f5', 12, 30);
  scene.add(new THREE.HemisphereLight('#ffffff', '#8a7a5c', 1.1));
  const sun = new THREE.DirectionalLight('#ffffff', 1.6);
  sun.position.set(4, 8, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);
  buildDecor(scene);

  const victim = makePerson('#f2a900', '#3b4a5a', '#ffffff');
  victim.root.position.set(0, 0, 0.6);
  const ines = makePerson('#f2a900', '#2d3a46', '#2a9df4');
  ines.root.position.set(1.3, 0, 0.9);
  ines.root.rotation.y = -2.2;
  const chef = makePerson('#e74c3c', '#2d3a46', '#ffffff');
  chef.root.position.set(-1.6, 0, 1.4);
  chef.root.rotation.y = 2.4;
  const phone = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.015), mat('#111827'));
  phone.position.set(0.05, -0.38, 0.08);
  ines.armR.add(phone);
  scene.add(victim.root, ines.root, chef.root);

  const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 100);
  camera.position.set(...SPOTS.large.pos);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.minDistance = 0.6;
  controls.maxDistance = 8;
  controls.target.set(...SPOTS.large.target);

  let state = { pose: 'assis' as Pose, camera: 'large' as CameraSpot, health: 7, phoneUp: false };
  let fly: { from: THREE.Vector3; to: THREE.Vector3; tFrom: THREE.Vector3; tTo: THREE.Vector3; start: number } | null = null;
  let bumpAt = -10;
  let gyro: { alpha0: number | null; yaw: number; pitch: number } | null = null;
  const clock = new THREE.Clock();

  const onOrientation = (e: DeviceOrientationEvent) => {
    if (!gyro || e.alpha == null || e.beta == null) return;
    if (gyro.alpha0 == null) gyro.alpha0 = e.alpha;
    gyro.yaw = THREE.MathUtils.degToRad(e.alpha - gyro.alpha0);
    gyro.pitch = THREE.MathUtils.degToRad(Math.max(-40, Math.min(40, e.beta - 70)));
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 72 : 55; // écran de téléphone en hauteur : champ plus large
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  renderer.setAnimationLoop(() => {
    const t = clock.getElapsedTime();
    if (fly) {
      const k = Math.min(1, (t - fly.start) / 1.4);
      const e = k * k * (3 - 2 * k);
      camera.position.lerpVectors(fly.from, fly.to, e);
      controls.target.lerpVectors(fly.tFrom, fly.tTo, e);
      if (k >= 1) fly = null;
    }
    const bump = Math.max(0, 1 - (t - bumpAt) * 4);
    applyPose(victim, state.pose, t, bump);
    applyPose(ines, 'ok', t, 0);
    if (state.phoneUp) ines.armR.rotation.set(-2.6, 0, 0.5);
    applyPose(chef, 'ok', t, 0);
    const hm = victim.head.material as THREE.MeshStandardMaterial;
    hm.color.copy(SKIN).lerp(CYANOSE, Math.max(0, Math.min(1, (6 - state.health) / 6)));
    controls.update();
    if (gyro) {
      const dir = new THREE.Vector3().subVectors(controls.target, camera.position);
      dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), gyro.yaw * 0.6);
      dir.y += gyro.pitch;
      camera.lookAt(camera.position.clone().add(dir));
    }
    renderer.render(scene, camera);
  });

  return {
    setState(s) {
      if (s.camera !== state.camera) {
        const spot = SPOTS[s.camera];
        fly = { from: camera.position.clone(), to: new THREE.Vector3(...spot.pos), tFrom: controls.target.clone(), tTo: new THREE.Vector3(...spot.target), start: clock.getElapsedTime() };
      }
      state = s;
    },
    bump() {
      bumpAt = clock.getElapsedTime();
    },
    async setGyro(on) {
      if (!on) {
        gyro = null;
        window.removeEventListener('deviceorientation', onOrientation);
        return false;
      }
      const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
      if (typeof D.requestPermission === 'function' && (await D.requestPermission().catch(() => 'denied')) !== 'granted') return false;
      gyro = { alpha0: null, yaw: 0, pitch: 0 };
      window.addEventListener('deviceorientation', onOrientation);
      return true;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', resize);
      window.removeEventListener('deviceorientation', onOrientation);
      controls.dispose();
      renderer.dispose();
    },
  };
}

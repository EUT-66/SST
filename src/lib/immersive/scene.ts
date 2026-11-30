// Scène 3D « base vie de chantier » pour la maquette immersive (Three.js, personnages articulés).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type { Pose } from './characters';
import { makeCharacter, type Character, type Pose } from './characters';
export type CameraSpot = 'face' | 'derriere' | 'cote' | 'au_sol' | 'large';

const mat = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });

/** Texture de bruit (gravier, bois, tôle) dessinée à la volée : pas de fichier à charger. */
function noiseTexture(base: string, spread: number, opts: { stripes?: number; repeat?: number } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  const img = ctx.getImageData(0, 0, 256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * spread;
    const stripe = opts.stripes ? Math.sin(((i / 4) % 256) / (256 / opts.stripes) * Math.PI * 2) * 12 : 0;
    for (let k = 0; k < 3; k++) img.data[i + k] = Math.max(0, Math.min(255, img.data[i + k] + n + stripe));
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(opts.repeat ?? 1, opts.repeat ?? 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: noiseTexture('#a89a7e', 60, { repeat: 14 }), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  // bungalow de chantier
  const bungalow = new THREE.Mesh(new THREE.BoxGeometry(6, 2.6, 2.4), new THREE.MeshStandardMaterial({ map: noiseTexture('#dfe3e5', 10, { stripes: 24, repeat: 2 }), roughness: 0.6, metalness: 0.2 }));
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
  const wood = new THREE.MeshStandardMaterial({ map: noiseTexture('#8a6a46', 30, { stripes: 40 }), roughness: 0.8 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.8), wood);
  top.position.set(-0.6, 0.75, -0.6);
  top.castShadow = true;
  scene.add(top);
  for (const [x, z] of [[-1.4, -0.9], [0.2, -0.9], [-1.4, -0.3], [0.2, -0.3]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.06), mat('#6b5236'));
    leg.position.set(x, 0.375, z);
    scene.add(leg);
  }
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.3), wood);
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
  cote: { pos: [2.6, 1.7, 3.0], target: [0, 1.0, 0.6] },
  derriere: { pos: [-1.7, 1.8, -1.2], target: [0.2, 1.0, 0.9] },
  au_sol: { pos: [1.6, 2.2, 2.6], target: [0, 0.2, 1.0] },
};

export interface ImmersiveScene {
  setState: (s: { pose: Pose; camera: CameraSpot; health: number; phoneUp: boolean }) => void;
  /** Petit mouvement de la victime (claque, compression). */
  bump: () => void;
  setGyro: (on: boolean) => Promise<boolean>;
  dispose: () => void;
}

const CYANOSE = new THREE.Color('#5b6f9a');

export function createScene(canvas: HTMLCanvasElement): ImmersiveScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#a9d3ee');
  scene.fog = new THREE.Fog('#a9d3ee', 14, 34);
  // éclairage d'ambiance réaliste (reflets doux) + soleil
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight('#ffffff', '#8a7a5c', 0.5));
  const sun = new THREE.DirectionalLight('#fff4e0', 2.4);
  sun.position.set(5, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -8;
  sun.shadow.camera.right = sun.shadow.camera.top = 8;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  buildDecor(scene);

  // personnages articulés, chargés en arrière-plan
  let victim: Character | null = null;
  let others: Character[] = [];
  let ines: Character | null = null;
  new GLTFLoader().load('/models/xbot.glb', (gltf) => {
    victim = makeCharacter(gltf, { body: '#e8862a', joints: '#2c3e50', helmet: '#f1c40f' });
    victim.root.position.set(0, 0, 0.6);
    ines = makeCharacter(gltf, { body: '#3a78c2', joints: '#1f2d3d', helmet: '#f5f5f5' });
    ines.root.position.set(1.2, 0, -0.5);
    ines.root.rotation.y = -0.8;
    const chef = makeCharacter(gltf, { body: '#6d7b86', joints: '#2c3e50', helmet: '#2a9df4' });
    chef.root.position.set(-1.7, 0, 1.5);
    chef.root.rotation.y = 2.3;
    others = [ines, chef];
    scene.add(victim.root, ines.root, chef.root);
  });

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
  let lastT = 0;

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
    const dt = Math.min(0.05, t - lastT);
    lastT = t;
    if (victim) {
      victim.update(dt);
      victim.setPose(state.pose, t, bump);
      // la victime « bleuit » quand son état se dégrade (cyanose)
      victim.setTint(CYANOSE, Math.max(0, Math.min(0.75, (7 - state.health) / 7)));
      for (const o of others) o.update(dt);
      ines?.setPose(state.phoneUp ? 'telephone' : 'ok', t, 0);
    }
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
      pmrem.dispose();
      renderer.dispose();
    },
  };
}

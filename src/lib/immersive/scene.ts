// Moteur des scènes 3D immersives (Three.js) : rendu, caméra, personnages articulés.
// Le décor et la mise en scène de chaque situation sont dans worlds/.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { makeCharacter, type Character } from './characters';
import type { GestureKind, SceneState, World } from './worlds/common';
import { etouffementWorld } from './worlds/etouffement';
import { saignementWorld } from './worlds/saignement';

export type { Pose } from './characters';
export type { GestureKind, SceneState } from './worlds/common';

/** Situations jouables en 3D. */
const WORLDS: Record<string, () => World> = {
  'sim-etouffement': etouffementWorld,
  'sim-saignement': saignementWorld,
};

export interface ImmersiveScene {
  setState: (s: SceneState) => void;
  /** Le SST fait un geste (claques, compressions) et la victime réagit. */
  bump: (kind?: GestureKind) => void;
  setGyro: (on: boolean) => Promise<boolean>;
  dispose: () => void;
}

export function createScene(canvas: HTMLCanvasElement, scenarioId: string): ImmersiveScene {
  const world = (WORLDS[scenarioId] ?? etouffementWorld)();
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
  world.build(scene);

  // personnages articulés, chargés en arrière-plan.
  // Couleurs : SST en vert, victime en noir, témoin en orange, les autres en blanc.
  let cast: { victim: Character; sst: Character; witness: Character; other: Character } | null = null;
  new GLTFLoader().load('/models/xbot.glb', (gltf) => {
    const place = (c: Character, p: { pos: [number, number, number]; rotY: number }) => {
      c.root.position.set(...p.pos);
      c.root.rotation.y = p.rotY;
      scene.add(c.root);
      return c;
    };
    cast = {
      victim: place(makeCharacter(gltf, { jacket: '#1d1d20', trousers: '#3a3f46', skin: '#b9825e', helmet: '#f1c40f' }), world.cast.victim),
      sst: place(makeCharacter(gltf, { jacket: '#1f9a4a', trousers: '#2b3440', skin: '#d9a07a', helmet: '#ffffff' }), { pos: [2, 0, 3], rotY: Math.PI }),
      witness: place(makeCharacter(gltf, { jacket: '#f07f1c', trousers: '#2b3440', skin: '#e3b08c', helmet: '#ffffff' }), world.cast.witness),
      other: place(makeCharacter(gltf, { jacket: '#f4f5f6', trousers: '#2b3440', skin: '#8d5a3b', helmet: '#2a9df4' }), world.cast.other),
    };
  });

  const firstCam = world.cameras.large ?? Object.values(world.cameras)[0];
  const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 100);
  camera.position.set(...firstCam.pos);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.minDistance = 0.6;
  controls.maxDistance = 8;
  controls.target.set(...firstCam.target);

  let state: SceneState = { pose: 'ok', camera: 'large', health: 7, phoneUp: false, sst: 'loin', witness: 'loin', flow: 0, glove: false, tourniquet: false, machine: false };
  let gesture: GestureKind = 'claques';
  let fly: { from: THREE.Vector3; to: THREE.Vector3; tFrom: THREE.Vector3; tTo: THREE.Vector3; start: number } | null = null;
  let bumpAt = -10;
  let gyro: { alpha0: number | null; yaw: number; pitch: number } | null = null;
  const clock = new THREE.Clock();
  const worsening = new THREE.Color(world.worsening);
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
    const dt = Math.min(0.05, t - lastT);
    lastT = t;
    if (fly) {
      const k = Math.min(1, (t - fly.start) / 1.4);
      const e = k * k * (3 - 2 * k);
      camera.position.lerpVectors(fly.from, fly.to, e);
      controls.target.lerpVectors(fly.tFrom, fly.tTo, e);
      if (k >= 1) fly = null;
    }
    if (cast) {
      for (const c of Object.values(cast)) c.update(dt);
      // la peau de la victime change quand son état se dégrade (cyanose, pâleur)
      cast.victim.setTint(worsening, Math.max(0, Math.min(0.6, (7 - state.health) / 7)));
      world.frame({ t, dt, state, ...cast, since: t - bumpAt, gesture });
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
        const spot = world.cameras[s.camera] ?? firstCam;
        fly = { from: camera.position.clone(), to: new THREE.Vector3(...spot.pos), tFrom: controls.target.clone(), tTo: new THREE.Vector3(...spot.target), start: clock.getElapsedTime() };
      }
      state = s;
    },
    bump(kind = 'claques') {
      gesture = kind;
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

// Éléments communs aux scènes 3D : textures dessinées à la volée, sol, bungalow de chantier, déplacements.
import * as THREE from 'three';
import type { Character, Pose } from '../characters';

export const mat = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });

/** Texture de bruit (gravier, bois, tôle) dessinée à la volée : pas de fichier à charger. */
export function noiseTexture(base: string, spread: number, opts: { stripes?: number; repeat?: number } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  const img = ctx.getImageData(0, 0, 256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * spread;
    const stripe = opts.stripes ? Math.sin((((i / 4) % 256) / (256 / opts.stripes)) * Math.PI * 2) * 12 : 0;
    for (let k = 0; k < 3; k++) img.data[i + k] = Math.max(0, Math.min(255, img.data[i + k] + n + stripe));
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(opts.repeat ?? 1, opts.repeat ?? 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function textTexture(text: string, bg: string, fg: string, w = 512, h = 192) {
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

export const shadowed = <T extends THREE.Object3D>(o: T) => {
  o.traverse((c) => {
    (c as THREE.Mesh).castShadow = true;
    (c as THREE.Mesh).receiveShadow = true;
  });
  return o;
};

/** Sol de chantier et bungalow « base vie » (fond de toutes les scènes). */
export function buildBase(scene: THREE.Scene, groundColor = '#a89a7e') {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: noiseTexture(groundColor, 60, { repeat: 14 }), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const bungalow = new THREE.Mesh(
    new THREE.BoxGeometry(6, 2.6, 2.4),
    new THREE.MeshStandardMaterial({ map: noiseTexture('#dfe3e5', 10, { stripes: 24, repeat: 2 }), roughness: 0.6, metalness: 0.2 }),
  );
  bungalow.position.set(0, 1.3, -3);
  shadowed(bungalow);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2, 0.05), mat('#5b6770'));
  door.position.set(1.8, 1, -1.78);
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 0.05), new THREE.MeshStandardMaterial({ color: '#9cc4d8', roughness: 0.2 }));
  win.position.set(-1.2, 1.6, -1.78);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: textTexture('BASE VIE', '#1a7f4b', '#ffffff') }));
  sign.position.set(0.2, 2.35, -1.77);
  const dae = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.12), new THREE.MeshStandardMaterial({ map: textTexture('DAE', '#1aa260', '#ffffff', 256, 256) }));
  dae.position.set(2.6, 1.5, -1.74);
  scene.add(bungalow, door, win, sign, dae);
}

export function cones(scene: THREE.Scene, spots: [number, number][]) {
  for (const [x, z] of spots) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 16), mat('#f36c21'));
    cone.position.set(x, 0.275, z);
    cone.castShadow = true;
    scene.add(cone);
  }
}

export type Spot = { pos: [number, number, number]; target: [number, number, number] };
export type Place = { pos: [number, number, number]; rotY: number };

const _v = new THREE.Vector3();
/** Déplace un personnage vers une place (glissement doux, pas de téléportation). */
export function moveTo(c: Character, place: Place, dt: number, speed = 3) {
  const k = 1 - Math.exp(-dt * speed);
  c.root.position.lerp(_v.set(...place.pos), k);
  let d = place.rotY - c.root.rotation.y;
  d = Math.atan2(Math.sin(d), Math.cos(d)); // par le plus court chemin
  c.root.rotation.y += d * k;
}

/** Orientation (rotation autour de la verticale) pour regarder un point. */
export const facing = (from: [number, number, number], to: [number, number, number]) => Math.atan2(to[0] - from[0], to[2] - from[2]);

export interface SceneState {
  pose: Pose;
  camera: string;
  health: number;
  phoneUp: boolean;
  /** Ce que fait le SST (sa place et son geste). */
  sst: string;
  /** Place du témoin. */
  witness: string;
  /** Débit du saignement (0 = arrêté, 1 = abondant). */
  flow: number;
  glove: boolean;
  tourniquet: boolean;
  /** Machine en marche (scie). */
  machine: boolean;
}

export type GestureKind = 'claques' | 'compressions' | 'alternance';

export interface FrameContext {
  t: number;
  dt: number;
  state: SceneState;
  victim: Character;
  sst: Character;
  witness: Character;
  other: Character;
  /** Temps écoulé depuis le dernier geste déclenché, et sa nature. */
  since: number;
  gesture: GestureKind;
}

/** Une situation en 3D : décor, distribution, caméras et mise en scène image par image. */
export interface World {
  cameras: Record<string, Spot>;
  /** Couleur vers laquelle tourne la peau de la victime quand son état se dégrade. */
  worsening: string;
  build: (scene: THREE.Scene) => void;
  cast: { victim: Place; witness: Place; other: Place };
  frame: (ctx: FrameContext) => void;
}

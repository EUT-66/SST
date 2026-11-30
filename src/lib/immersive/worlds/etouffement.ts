// Étouffement pendant la pause : table et banc devant le bungalow, claques dans le dos et compressions abdominales.
import * as THREE from 'three';
import type { Pose } from '../characters';
import { buildBase, cones, mat, moveTo, noiseTexture, type Place, type World } from './common';

/** Chaise pliante de chantier, assise à 45 cm du sol. */
function buildChair() {
  const g = new THREE.Group();
  const frame = new THREE.MeshStandardMaterial({ color: '#4a4f55', roughness: 0.4, metalness: 0.7 });
  const plastic = new THREE.MeshStandardMaterial({ color: '#33465c', roughness: 0.6 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.42), plastic);
  seat.position.set(0, 0.435, 0.04);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.3, 0.03), plastic);
  back.position.set(0, 0.72, -0.2);
  back.rotation.x = -0.12;
  g.add(seat, back);
  for (const x of [-0.2, 0.2])
    for (const z of [-0.16, 0.22]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, z < 0 ? 0.88 : 0.43), frame);
      leg.position.set(x, z < 0 ? 0.44 : 0.215, z);
      g.add(leg);
    }
  g.traverse((o) => ((o as THREE.Mesh).castShadow = true));
  return g;
}

// le SST : position et orientation selon ce qu'il fait
const SST: Record<string, Place> = {
  loin: { pos: [-1.0, 0, 2.5], rotY: 2.75 },
  proche: { pos: [-0.75, 0, 1.2], rotY: 2.3 },
  // claques : sur le côté gauche de la victime, tourné vers elle
  derriere: { pos: [0.52, 0, 0.62], rotY: -Math.PI / 2 },
  genoux: { pos: [1.2, 0, -0.05], rotY: 0 },
};
/** Compressions abdominales : juste derrière la victime. */
const SST_COMPRESSIONS: Place = { pos: [0, 0, 0.24], rotY: 0 };

export function etouffementWorld(): World {
  const chair = buildChair();
  chair.visible = false;
  const hips = new THREE.Vector3();
  return {
    worsening: '#3c5fa8',
    cameras: {
      large: { pos: [3.2, 2.4, 5.4], target: [0, 1, 0.2] },
      face: { pos: [0.7, 1.7, 3.6], target: [0, 1.15, 0.6] },
      cote: { pos: [2.6, 1.7, 3.0], target: [0, 1.0, 0.6] },
      derriere: { pos: [-1.7, 1.8, -1.2], target: [0.2, 1.0, 0.9] },
      au_sol: { pos: [0.4, 2.3, 3.4], target: [0.9, 0.2, 0.8] },
      gestes: { pos: [-1.5, 1.5, 2.7], target: [0.25, 0.95, 0.6] },
    },
    cast: {
      victim: { pos: [0, 0, 0.6], rotY: 0 },
      witness: { pos: [2.0, 0, -0.4], rotY: -0.8 },
      other: { pos: [-2.4, 0, 0.4], rotY: 1.5 },
    },
    build(scene) {
      buildBase(scene);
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
      const sandwich = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.08), mat('#d9a65b'));
      sandwich.position.set(-0.3, 0.81, -0.5);
      const thermos = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 12), mat('#c0392b'));
      thermos.position.set(-1.1, 0.9, -0.7);
      scene.add(bench, sandwich, thermos, chair);
      cones(scene, [[3.5, 1], [4.2, 2.5], [-3.8, 1.8]]);
      for (let i = 0; i < 12; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.2), mat('#9aa0a4'));
        b.position.set(-4.5 + (i % 3) * 0.52, 0.1 + Math.floor(i / 3) * 0.21, -0.5);
        b.castShadow = true;
        scene.add(b);
      }
    },
    frame({ t, dt, state, victim, sst, witness, other, since, gesture: kind }) {
      // geste en cours (~3,5 s) : 5 claques (élan lent, frappe rapide) ou compressions rythmées
      const acting = since < 3.5;
      const gesture: Pose = kind === 'alternance' ? (since < 1.75 ? 'claques' : 'compressions') : kind;
      const cycle = (since * (gesture === 'claques' ? 1.5 : 1.3)) % 1;
      // claques : la main se lève pendant 75 % du cycle puis frappe ; impact = secousse de la victime
      const lift = acting && gesture === 'claques' ? (cycle < 0.75 ? cycle / 0.75 : 1 - (cycle - 0.75) / 0.25) : 0;
      const impact = acting ? (cycle < 0.15 ? 1 - cycle / 0.15 : 0) : 0;
      const pull = acting && gesture === 'compressions' ? Math.max(0, Math.sin(cycle * Math.PI * 2)) : 0;

      const sstBusy = state.sst === 'derriere';
      // pendant les claques, la victime est bien penchée en avant
      const victimPose: Pose = sstBusy && state.pose === 'gorge' && (!acting || gesture === 'claques') ? (acting ? 'courbe' : 'gorge') : state.pose;
      victim.setPose(victimPose, t, impact);
      // chaise sous la victime assise
      chair.visible = state.pose === 'assis';
      if (chair.visible) {
        victim.hips.getWorldPosition(hips);
        chair.position.set(hips.x, Math.min(0, hips.y - 0.55), hips.z + 0.02);
      }
      const spot = sstBusy && acting && gesture === 'compressions' ? SST_COMPRESSIONS : (SST[state.sst] ?? SST.proche);
      moveTo(sst, spot, dt, sstBusy ? 6 : 3);
      if (sstBusy) sst.setPose(acting ? gesture : 'claques', t, gesture === 'compressions' ? pull : lift, victim.landmarks());
      else sst.setPose(state.sst === 'genoux' ? 'genoux' : 'ok', t, 0);
      witness.setPose(state.phoneUp ? 'telephone' : 'ok', t, 0);
      other.setPose('ok', t, 0);
    },
  };
}

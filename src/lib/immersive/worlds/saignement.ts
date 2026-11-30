// Coupure à la scie circulaire : saignement abondant de l'avant-bras, compression, garrot.
import * as THREE from 'three';
import { buildBase, cones, facing, mat, moveTo, noiseTexture, shadowed, type Place, type World } from './common';

/** Tache de sang irrégulière (texture de transparence), dessinée une fois. */
function bloodAlpha() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = 44 + Math.sin(a * 3) * 7 + Math.sin(a * 7 + 1) * 5 + Math.random() * 6;
    const x = 64 + Math.cos(a) * r;
    const y = 64 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.fill();
  // quelques éclaboussures autour
  for (let i = 0; i < 6; i++) {
    const a = Math.random() * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54, 2 + Math.random() * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  return new THREE.CanvasTexture(c);
}

/** Scie circulaire sur table, avec sa lame qui tourne et son arrêt d'urgence. */
function buildSaw() {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.78, 0.6), mat('#d4a017', 0.6));
  frame.position.y = 0.39;
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.04, 0.8), new THREE.MeshStandardMaterial({ color: '#9aa3a8', roughness: 0.35, metalness: 0.8 }));
  top.position.y = 0.8;
  const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.006, 32), new THREE.MeshStandardMaterial({ color: '#d7dde0', roughness: 0.25, metalness: 0.95 }));
  blade.rotation.x = Math.PI / 2;
  const bladeHolder = new THREE.Group();
  bladeHolder.position.set(0, 0.84, 0);
  bladeHolder.add(blade);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.05), mat('#c0392b', 0.5));
  guard.position.set(0, 1.02, 0);
  const plank = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.22), new THREE.MeshStandardMaterial({ map: noiseTexture('#c8a26b', 25, { stripes: 30 }), roughness: 0.8 }));
  plank.position.set(0.15, 0.84, 0.16);
  plank.rotation.y = 0.12;
  const stop = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16), mat('#e60000', 0.4));
  stop.rotation.x = Math.PI / 2;
  stop.position.set(0.25, 0.65, 0.31);
  const stopBase = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.02), mat('#f1c40f', 0.5));
  stopBase.position.set(0.25, 0.65, 0.3);
  g.add(frame, top, bladeHolder, guard, plank, stopBase, stop);
  shadowed(g);
  return { group: g, blade: bladeHolder };
}

/** Trousse de secours rouge à croix blanche. */
function buildKit() {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.24), mat('#c0392b', 0.5));
  box.position.y = 0.07;
  const crossA = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.005, 0.035), mat('#ffffff', 0.5));
  crossA.position.y = 0.143;
  const crossB = crossA.clone();
  crossB.rotation.y = Math.PI / 2;
  g.add(box, crossA, crossB);
  return shadowed(g);
}

const VICTIM: Place = { pos: [0, 0, 0.8], rotY: 0 };
const SST: Record<string, Place> = {
  loin: { pos: [2.0, 0, 2.9], rotY: facing([2.0, 0, 2.9], [0, 0, 0.8]) },
  proche: { pos: [-0.75, 0, 1.5], rotY: facing([-0.75, 0, 1.5], [0, 0, 0.8]) },
  // derrière la victime allongée (vu de la caméra) pour ne pas la cacher
  proche_sol: { pos: [0.7, 0, -0.15], rotY: facing([0.7, 0, -0.15], [0.9, 0, 0.7]) },
  comprime: { pos: [-0.12, 0, 1.62], rotY: Math.PI },
  blesse: { pos: [-2.7, 0, 1.4], rotY: 0 },
};
const WITNESS: Record<string, Place> = {
  loin: { pos: [4.2, 0, -0.6], rotY: facing([4.2, 0, -0.6], [0, 0, 0.8]) },
  proche: { pos: [2.3, 0, 1.9], rotY: facing([2.3, 0, 1.9], [1.0, 0, 0.7]) },
};

export function saignementWorld(): World {
  const saw = buildSaw();
  const kit = buildKit();
  kit.visible = false;
  const alpha = bloodAlpha();
  const poolMat = new THREE.MeshStandardMaterial({
    color: '#4d0606',
    roughness: 0.15,
    metalness: 0.1,
    alphaMap: alpha,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const pools: { mesh: THREE.Mesh; r: number }[] = [];
  const drops: { mesh: THREE.Mesh; v: THREE.Vector3; live: boolean }[] = [];
  const dropMat = new THREE.MeshStandardMaterial({ color: '#6e0808', roughness: 0.2 });
  const dropGeo = new THREE.SphereGeometry(0.011, 6, 4);
  let world: THREE.Scene | null = null;
  let spawn = 0;

  const growPool = (x: number, z: number, amount: number) => {
    let pool = pools[pools.length - 1];
    if (!pool || Math.hypot(pool.mesh.position.x - x, pool.mesh.position.z - z) > 0.3) {
      if (pools.length > 6 || !world) return;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), poolMat);
      mesh.rotation.set(-Math.PI / 2, 0, Math.random() * Math.PI * 2);
      mesh.position.set(x, 0.004 + pools.length * 0.0005, z);
      mesh.receiveShadow = true;
      world.add(mesh);
      pool = { mesh, r: 0.02 };
      pools.push(pool);
    }
    pool.r = Math.min(0.55, pool.r + amount / (1 + pool.r * 6));
    pool.mesh.scale.setScalar(pool.r);
  };

  return {
    worsening: '#ece6dc', // pâleur
    cameras: {
      large: { pos: [3.4, 2.5, 5.2], target: [-0.3, 0.9, 0.6] },
      face: { pos: [0.9, 1.65, 3.1], target: [-0.1, 1.1, 0.9] },
      bras: { pos: [1.3, 1.55, 2.4], target: [-0.1, 1.05, 1.15] },
      sol: { pos: [0.9, 2.1, 3.1], target: [0.9, 0.25, 0.6] },
      plaie: { pos: [0.6, 1.5, 2.1], target: [1.0, 0.15, 0.45] },
    },
    cast: {
      victim: VICTIM,
      witness: WITNESS.loin,
      other: { pos: [-3.3, 0, 2.6], rotY: facing([-3.3, 0, 2.6], [0, 0, 0.8]) },
    },
    build(scene) {
      world = scene;
      buildBase(scene, '#a39f97'); // dalle béton
      saw.group.position.set(-1.35, 0, 0.15);
      scene.add(saw.group, kit);
      // pile de planches et panneaux de coffrage
      const wood = new THREE.MeshStandardMaterial({ map: noiseTexture('#c8a26b', 25, { stripes: 30 }), roughness: 0.8 });
      for (let i = 0; i < 6; i++) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.22), wood);
        p.position.set(-3.1, 0.03 + i * 0.052, 1.0 + (i % 2) * 0.02);
        scene.add(shadowed(p));
      }
      const ply = new THREE.MeshStandardMaterial({ map: noiseTexture('#b5813f', 20, { stripes: 8 }), roughness: 0.7 });
      for (let i = 0; i < 3; i++) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.04), ply);
        panel.position.set(-3.6 + i * 1.25, 1.1, -1.05);
        panel.rotation.x = -0.05;
        scene.add(shadowed(panel));
      }
      cones(scene, [[3.6, 1.2], [4.3, 2.6]]);
    },
    frame({ t, dt, state, victim, sst, witness, other }) {
      // la lame tourne tant que la scie n'est pas arrêtée
      if (state.machine) saw.blade.rotation.z -= dt * 40;

      victim.setPose(state.pose, t, 0);
      victim.setBlood(1);
      victim.setTourniquet(state.tourniquet);
      const lying = state.pose === 'sol_bras' || state.pose === 'sol';
      const marks = victim.landmarks();

      // le SST : place et geste
      let place = SST.proche;
      let pose: Parameters<typeof sst.setPose>[0] = 'ok';
      const kneelBy = (p: THREE.Vector3, back = 0.42): Place => ({ pos: [p.x, 0, p.z - back], rotY: 0 });
      switch (state.sst) {
        case 'loin':
          place = SST.loin;
          break;
        case 'proche':
          place = lying ? SST.proche_sol : SST.proche;
          break;
        case 'telephone':
          place = SST.proche_sol;
          pose = 'telephone';
          break;
        case 'comprime':
          place = SST.comprime;
          pose = 'comprime';
          break;
        case 'comprime_sol':
          place = kneelBy(marks.wound);
          pose = 'comprime_sol';
          break;
        case 'garrot':
          place = kneelBy(marks.tourniquet);
          pose = 'garrot';
          break;
        case 'veille':
          place = kneelBy(marks.chest, 0.6);
          pose = 'veille';
          break;
        case 'blesse':
          place = SST.blesse;
          pose = 'sol';
          break;
      }
      moveTo(sst, place, dt, 4);
      sst.setGlove(state.glove);
      sst.setBlood(state.sst === 'blesse' ? 1 : 0);
      sst.setPose(pose, t, 0, marks);

      moveTo(witness, WITNESS[state.witness] ?? WITNESS.loin, dt, 1.5);
      witness.setPose(state.phoneUp ? 'telephone' : 'ok', t, 0);
      other.setPose('ok', t, 0);
      kit.visible = lying && state.witness === 'proche';
      kit.position.set(marks.chest.x + 0.5, 0, marks.chest.z - 0.55);

      // sang : gouttes qui tombent de la plaie et flaque qui s'étend
      spawn += state.flow * dt * 28;
      while (spawn >= 1 && world) {
        spawn -= 1;
        let d = drops.find((x) => !x.live);
        if (!d) {
          if (drops.length >= 40) break;
          d = { mesh: new THREE.Mesh(dropGeo, dropMat), v: new THREE.Vector3(), live: false };
          world.add(d.mesh);
          drops.push(d);
        }
        d.live = true;
        d.mesh.visible = true;
        d.mesh.position.copy(marks.wound).add(new THREE.Vector3((Math.random() - 0.5) * 0.04, -0.03, (Math.random() - 0.5) * 0.04));
        d.v.set((Math.random() - 0.5) * 0.2, -0.2, (Math.random() - 0.5) * 0.2);
      }
      for (const d of drops) {
        if (!d.live) continue;
        d.v.y -= 9.8 * dt;
        d.mesh.position.addScaledVector(d.v, dt);
        if (d.mesh.position.y <= 0.01) {
          d.live = false;
          d.mesh.visible = false;
          growPool(d.mesh.position.x, d.mesh.position.z, 0.012);
        }
      }
    },
  };
}

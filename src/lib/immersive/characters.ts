// Personnages articulés (squelette Mixamo du modèle « X Bot ») : postures calculées en repère du corps,
// indépendamment des axes propres à chaque os (on oriente les os vers des points cibles).
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

export type Pose = 'assis' | 'tousse' | 'penche' | 'gorge' | 'effondre' | 'sol' | 'ok' | 'telephone' | 'claques' | 'compressions' | 'genoux';

const B = (n: string) => `mixamorig${n}`;
// place des yeux par rapport à l'os de la tête (mètres)
const EYE_Y = 0.06;
const EYE_Z = 0.12;

export interface Character {
  root: THREE.Group;
  /** Os du bassin (pour poser une chaise sous la victime assise). */
  hips: THREE.Object3D;
  setPose: (pose: Pose, t: number, bump: number) => void;
  update: (dt: number) => void;
  /** Teinte la victime (0 = couleur normale, 1 = teinte complète). */
  setTint: (color: THREE.Color, amount: number) => void;
}

const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();

/** Tourne un os autour d'un axe exprimé dans le repère du monde. */
function rotateWorld(bone: THREE.Object3D, axisWorld: THREE.Vector3, angle: number) {
  bone.parent!.updateWorldMatrix(true, false);
  const parentWorld = bone.parent!.getWorldQuaternion(_q2);
  const boneWorld = bone.getWorldQuaternion(_q);
  const delta = new THREE.Quaternion().setFromAxisAngle(axisWorld, angle);
  bone.quaternion.copy(parentWorld.invert().multiply(delta.multiply(boneWorld)));
  bone.updateWorldMatrix(false, true);
}

/** Oriente un os pour que son enfant pointe vers une cible (en repère du monde). */
function aim(bone: THREE.Object3D, child: THREE.Object3D, target: THREE.Vector3) {
  bone.updateWorldMatrix(true, true);
  const from = bone.getWorldPosition(_v);
  const current = child.getWorldPosition(_v2).sub(from).normalize();
  const wanted = target.clone().sub(from).normalize();
  const delta = new THREE.Quaternion().setFromUnitVectors(current, wanted);
  const parentWorld = bone.parent!.getWorldQuaternion(_q2);
  const boneWorld = bone.getWorldQuaternion(_q);
  bone.quaternion.copy(parentWorld.invert().multiply(delta.multiply(boneWorld)));
  bone.updateWorldMatrix(false, true);
}

export interface Outfit {
  /** Veste / haut de travail : la couleur du rôle. */
  jacket: string;
  trousers?: string;
  skin?: string;
  helmet?: string;
}

/**
 * Matériau qui « habille » le mannequin : peau (tête, cou, mains), veste avec bandes réfléchissantes,
 * ceinture, pantalon, chaussures de sécurité. Les zones sont repérées sur la pose de référence (en T, en mètres).
 */
function outfitMaterial(o: Outfit) {
  const uniforms = {
    uJacket: { value: new THREE.Color(o.jacket) },
    uTrousers: { value: new THREE.Color(o.trousers ?? '#2b3440') },
    uSkin: { value: new THREE.Color(o.skin ?? '#c98d6a') },
    uBoots: { value: new THREE.Color('#2a211b') },
    uStripe: { value: new THREE.Color('#d9dde0') },
    uTint: { value: new THREE.Color('#3c5fa8') },
    uTintAmount: { value: 0 },
  };
  const material = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBind;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vBind;
        uniform vec3 uJacket, uTrousers, uSkin, uBoots, uStripe, uTint;
        uniform float uTintAmount;`,
      )
      .replace(
        'vec4 diffuseColor = vec4( diffuse, opacity );',
        `float ax = abs(vBind.x);
        vec3 skin = mix(uSkin, uTint, uTintAmount);
        vec3 col = uJacket;
        // bandes réfléchissantes : poitrine, bras, bas du pantalon
        bool stripe = (vBind.y > 1.12 && vBind.y < 1.16 && ax < 0.25) || (ax > 0.52 && ax < 0.56 && vBind.y > 1.3);
        if (stripe) col = uStripe;
        if (vBind.y < 0.99) col = uTrousers;
        if (vBind.y < 0.99 && vBind.y > 0.95) col = vec3(0.12);            // ceinture
        if (vBind.y < 0.36 && vBind.y > 0.32) col = uStripe;                // bande au bas du pantalon
        if (vBind.y < 0.16) col = uBoots;                                   // chaussures de sécurité
        if (vBind.y > 1.6 || (vBind.y > 1.47 && ax < 0.075) || ax > 0.69) col = skin; // tête, cou, mains
        vec4 diffuseColor = vec4( col, opacity );`,
      );
  };
  return {
    material,
    setTint(c: THREE.Color, amount: number) {
      uniforms.uTint.value.copy(c);
      uniforms.uTintAmount.value = amount;
    },
  };
}

export function makeCharacter(gltf: GLTF, colors: Outfit): Character {
  const model = cloneSkinned(gltf.scene) as THREE.Group;
  const root = new THREE.Group();
  root.add(model);
  const outfit = outfitMaterial(colors);
  model.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isMesh) return;
    m.castShadow = true;
    m.receiveShadow = true;
    m.material = outfit.material;
  });
  const bone = (n: string) => model.getObjectByName(B(n))!;
  const hips = bone('Hips');
  const spine = bone('Spine');
  const spine2 = bone('Spine2');
  const neck = bone('Neck');
  const head = bone('Head');
  const arm = { L: bone('LeftArm'), R: bone('RightArm') };
  const fore = { L: bone('LeftForeArm'), R: bone('RightForeArm') };
  const hand = { L: bone('LeftHand'), R: bone('RightHand') };
  const upLeg = { L: bone('LeftUpLeg'), R: bone('RightUpLeg') };
  const leg = { L: bone('LeftLeg'), R: bone('RightLeg') };
  if (colors.helmet) {
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.135, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: colors.helmet, roughness: 0.35 }),
    );
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.012, 24), helmet.material);
    helmet.add(brim);
    helmet.castShadow = true;
    // le squelette Mixamo est en centimètres : on compense l'échelle de l'os de la tête
    model.updateWorldMatrix(true, true);
    const s = 1 / head.getWorldScale(new THREE.Vector3()).x;
    helmet.scale.setScalar(s);
    helmet.position.set(0, 0.1 * s, 0.01 * s);
    head.add(helmet);
  }
  {
    // yeux : donnent un regard au visage
    model.updateWorldMatrix(true, true);
    const s = 1 / head.getWorldScale(new THREE.Vector3()).x;
    const white = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.3 });
    const iris = new THREE.MeshStandardMaterial({ color: '#2b1d14', roughness: 0.2 });
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), white);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 6), iris);
      pupil.position.z = 0.0105;
      eye.add(pupil);
      eye.scale.setScalar(s);
      eye.position.set(side * 0.034 * s, EYE_Y * s, EYE_Z * s);
      head.add(eye);
    }
    // bouche
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 6), new THREE.MeshStandardMaterial({ color: '#5a2a24', roughness: 0.6 }));
    mouth.scale.set(s, 0.35 * s, 0.5 * s);
    mouth.position.set(0, (EYE_Y - 0.05) * s, (EYE_Z + 0.008) * s);
    head.add(mouth);
  }

  const mixer = new THREE.AnimationMixer(model);
  // transitions fluides : chaque os rejoint progressivement sa nouvelle orientation
  const bones: THREE.Bone[] = [];
  model.traverse((o) => (o as THREE.Bone).isBone && bones.push(o as THREE.Bone));
  let previous: THREE.Quaternion[] | null = null;
  const prevModelPos = new THREE.Vector3();
  const prevModelQuat = new THREE.Quaternion();
  let lastDt = 1 / 60;
  const smooth = () => {
    const k = 1 - Math.exp(-lastDt * 7);
    if (!previous) {
      previous = bones.map((b) => b.quaternion.clone());
      prevModelPos.copy(model.position);
      prevModelQuat.copy(model.quaternion);
      return;
    }
    bones.forEach((b, i) => {
      previous![i].slerp(b.quaternion, k);
      b.quaternion.copy(previous![i]);
    });
    prevModelPos.lerp(model.position, k);
    prevModelQuat.slerp(model.quaternion, k);
    model.position.copy(prevModelPos);
    model.quaternion.copy(prevModelQuat);
    model.updateWorldMatrix(true, true);
  };
  const idle = gltf.animations.find((a) => a.name === 'idle');
  if (idle) mixer.clipAction(idle).play();

  // repère du corps : le personnage regarde vers +z, sa gauche est +x
  const bodyAxis = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion())).normalize();
  const bodyPoint = (from: THREE.Object3D, x: number, y: number, z: number) =>
    from.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(x, y, z).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion())));

  const bendForward = (b: THREE.Object3D, angle: number) => rotateWorld(b, bodyAxis(1, 0, 0), angle);
  const handTo = (side: 'L' | 'R', elbow: THREE.Vector3, target: THREE.Vector3) => {
    aim(arm[side], fore[side], elbow);
    aim(fore[side], hand[side], target);
  };
  const sit = () => {
    for (const s of ['L', 'R'] as const) {
      rotateWorld(upLeg[s], bodyAxis(1, 0, 0), -1.5);
      rotateWorld(leg[s], bodyAxis(1, 0, 0), 1.5);
    }
  };


  // point exprimé dans le repère du personnage (au sol, regard vers +z, gauche = +x)
  const rootPoint = (x: number, y: number, z: number) => root.localToWorld(new THREE.Vector3(x, y, z));
  const kneel = () => {
    for (const s of ['L', 'R'] as const) rotateWorld(leg[s], bodyAxis(1, 0, 0), 1.5);
  };

  return {
    root,
    hips,
    update(dt) {
      lastDt = dt;
      mixer.update(dt);
    },
    setTint(c, amount) {
      outfit.setTint(c, amount);
    },
    setPose(pose, t, bump) {
      model.position.set(0, 0, 0);
      model.rotation.set(0, 0, 0, 'XYZ');
      model.updateWorldMatrix(true, true);
      const cough = Math.abs(Math.sin(t * 7));
      const tremble = Math.sin(t * 19) * 0.03;
      switch (pose) {
        case 'ok':
          break;
        case 'telephone': {
          const ear = bodyPoint(head, 0.1, 0, 0.02);
          handTo('L', bodyPoint(arm.L, 0.12, -0.2, 0.15), ear);
          break;
        }
        case 'tousse':
          bendForward(spine, 0.25 + cough * 0.25);
          handTo('R', bodyPoint(arm.R, -0.05, -0.2, 0.25), bodyPoint(head, -0.02, -0.08, 0.13));
          break;
        case 'penche':
          bendForward(spine, 0.55 + cough * 0.1 + bump * 0.25);
          bendForward(spine2, 0.2);
          for (const s of ['L', 'R'] as const) handTo(s, bodyPoint(arm[s], s === 'L' ? 0.1 : -0.1, -0.25, 0.2), bodyPoint(upLeg[s], 0, -0.3, 0.12));
          break;
        case 'gorge': {
          bendForward(spine, 0.12 + tremble + bump * 0.35);
          rotateWorld(head, bodyAxis(1, 0, 0), -0.25 + tremble);
          const throat = bodyPoint(neck, 0, -0.02, 0.1);
          handTo('L', bodyPoint(arm.L, 0.12, -0.22, 0.2), throat.clone().add(bodyAxis(1, 0, 0).multiplyScalar(0.03)));
          handTo('R', bodyPoint(arm.R, -0.12, -0.22, 0.2), throat.clone().add(bodyAxis(-1, 0, 0).multiplyScalar(0.03)));
          break;
        }
        case 'effondre':
          // tombe à genoux, affaissé vers l'avant
          model.position.y = -0.47;
          kneel();
          bendForward(spine, 0.7);
          bendForward(spine2, 0.2);
          rotateWorld(head, bodyAxis(1, 0, 0), 0.5);
          for (const s of ['L', 'R'] as const) handTo(s, bodyPoint(arm[s], s === 'L' ? 0.1 : -0.1, -0.3, 0.1), bodyPoint(upLeg[s], 0, -0.4, 0.2));
          break;
        case 'claques': {
          // derrière la victime : une main la soutient à la poitrine, l'autre frappe entre les omoplates
          const swing = bump > 0 ? 0.12 * (1 - bump) : 0.08;
          bendForward(spine, 0.25);
          handTo('L', rootPoint(0.3, 1.15, 0.2), rootPoint(0.15, 1.12, 0.62));
          handTo('R', rootPoint(-0.3, 1.25, 0.05), rootPoint(0.12, 1.32, 0.32 - swing));
          break;
        }
        case 'compressions': {
          // bras autour de la victime, poings au creux de l'estomac, tirés vers soi et vers le haut
          const pull = bump * 0.06;
          bendForward(spine, 0.15);
          handTo('L', rootPoint(0.32, 1.05, 0.3), rootPoint(0.04, 1.05 + pull, 0.58 - pull));
          handTo('R', rootPoint(-0.32, 1.05, 0.3), rootPoint(-0.04, 1.05 + pull, 0.58 - pull));
          break;
        }
        case 'assis':
          model.position.y = -0.46;
          model.position.z = -0.05;
          sit();
          for (const s of ['L', 'R'] as const) handTo(s, bodyPoint(arm[s], s === 'L' ? 0.1 : -0.1, -0.25, 0.1), bodyPoint(upLeg[s], 0, -0.25, 0.25));
          break;
        case 'sol':
          // allongé sur le dos, tête vers la droite de la scène (loin du bungalow)
          model.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ');
          model.position.set(0, 0.12, 0);
          break;
        case 'genoux':
          // SST à genoux à côté d'une victime au sol, mains vers sa poitrine
          model.position.y = -0.47;
          kneel();
          bendForward(spine, 0.45);
          handTo('L', rootPoint(0.25, 0.7, 0.3), rootPoint(0.06, 0.3, 0.55));
          handTo('R', rootPoint(-0.25, 0.7, 0.3), rootPoint(-0.06, 0.3, 0.55));
          break;
      }
      smooth();
    },
  };
}

// Personnages articulés (squelette Mixamo du modèle « X Bot ») : postures calculées en repère du corps,
// indépendamment des axes propres à chaque os (on oriente les os vers des points cibles).
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

export type Pose = 'assis' | 'tousse' | 'penche' | 'gorge' | 'effondre' | 'sol' | 'ok' | 'telephone' | 'claques' | 'compressions' | 'genoux';

const B = (n: string) => `mixamorig${n}`;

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

export function makeCharacter(gltf: GLTF, colors: { body: string; joints: string; helmet?: string }): Character {
  const model = cloneSkinned(gltf.scene) as THREE.Group;
  const root = new THREE.Group();
  root.add(model);
  const surface = new THREE.MeshStandardMaterial({ color: colors.body, roughness: 0.55, metalness: 0.05 });
  const joints = new THREE.MeshStandardMaterial({ color: colors.joints, roughness: 0.7 });
  model.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isMesh) return;
    m.castShadow = true;
    m.receiveShadow = true;
    m.material = /Joints/i.test((m.material as THREE.Material).name) ? joints : surface;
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

  const mixer = new THREE.AnimationMixer(model);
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

  const base = new THREE.Color(colors.body);

  // point exprimé dans le repère du personnage (au sol, regard vers +z, gauche = +x)
  const rootPoint = (x: number, y: number, z: number) => root.localToWorld(new THREE.Vector3(x, y, z));
  const kneel = () => {
    for (const s of ['L', 'R'] as const) rotateWorld(leg[s], bodyAxis(1, 0, 0), 1.5);
  };

  return {
    root,
    hips,
    update(dt) {
      mixer.update(dt);
    },
    setTint(c, amount) {
      surface.color.copy(base).lerp(c, amount);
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
      // les os des hanches ne bougent pas : on garde la référence pour la mise au sol
      void hips;
    },
  };
}

// Personnages articulés (squelette Mixamo du modèle « X Bot ») : postures calculées en repère du corps,
// indépendamment des axes propres à chaque os (on oriente les os vers des points cibles).
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

export type Pose = 'assis' | 'tousse' | 'penche' | 'gorge' | 'effondre' | 'sol' | 'ok' | 'telephone' | 'claques' | 'compressions' | 'genoux' | 'courbe'
  // saignement
  | 'tient_bras' | 'tend_bras' | 'vacille' | 'sol_bras' | 'comprime' | 'comprime_sol' | 'garrot' | 'veille';

const B = (n: string) => `mixamorig${n}`;
const wpInit = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
// place des yeux par rapport à l'os de la tête (mètres)
const EYE_Y = 0.06;
const EYE_Z = 0.12;

export interface Landmarks {
  /** Devant de la poitrine. */
  chest: THREE.Vector3;
  /** Entre les omoplates. */
  back: THREE.Vector3;
  /** Direction « dos » (perpendiculaire au dos, vers l'arrière). */
  backNormal: THREE.Vector3;
  /** Creux de l'estomac, devant. */
  belly: THREE.Vector3;
  /** Axe du buste, vers la tête. */
  up: THREE.Vector3;
  /** Axe gauche-droite du corps (vers sa gauche). */
  side: THREE.Vector3;
  /** Plaie au milieu de l'avant-bras droit. */
  wound: THREE.Vector3;
  /** Endroit du garrot : quelques centimètres au-dessus de la plaie, côté épaule. */
  tourniquet: THREE.Vector3;
  /** Direction du bras droit (de l'épaule vers le coude). */
  armDir: THREE.Vector3;
}

export interface Character {
  root: THREE.Group;
  /** Os du bassin (pour poser une chaise sous la victime assise). */
  hips: THREE.Object3D;
  /** bump : intensité du geste en cours (0 à 1) ; targets : repères sur la victime pour les gestes du SST. */
  setPose: (pose: Pose, t: number, bump: number, targets?: Landmarks) => void;
  /** Repères sur le corps (poitrine, dos, ventre), pour que le SST pose ses mains au bon endroit. */
  landmarks: () => Landmarks;
  update: (dt: number) => void;
  /** Teinte la victime (0 = couleur normale, 1 = teinte complète). */
  setTint: (color: THREE.Color, amount: number) => void;
  /** Sang sur l'avant-bras droit et la main qui comprime (0 à 1). */
  setBlood: (amount: number) => void;
  /** Gants jetables (bleus). */
  setGlove: (on: boolean) => void;
  /** Garrot posé sur le bras droit. */
  setTourniquet: (on: boolean) => void;
}

const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();

/** Tourne un os autour d'un axe exprimé dans le repère du monde. */
function rotateWorld(bone: THREE.Object3D, axisWorld: THREE.Vector3, angle: number) {
  bone.parent!.updateWorldMatrix(true, false);
  const parentWorld = bone.parent!.getWorldQuaternion(_q2);
  const boneWorld = bone.getWorldQuaternion(_q);
  const delta = new THREE.Quaternion().setFromAxisAngle(axisWorld, angle);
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
    uBlood: { value: 0 },
    uGlove: { value: 0 },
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
        uniform float uTintAmount, uBlood, uGlove;`,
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
        if (ax > 0.69 && uGlove > 0.5) col = vec3(0.16, 0.36, 0.78);       // gants jetables
        // sang : plaie au milieu de l'avant-bras droit, coulures vers la main, main gauche qui a comprimé
        vec3 blood = vec3(0.36, 0.02, 0.02);
        float wound = smoothstep(0.075, 0.03, abs(vBind.x + 0.565)) * step(vBind.x, 0.0) * step(1.3, vBind.y);
        float drip = step(vBind.x, -0.6) * step(1.3, vBind.y) * 0.75;
        float leftHand = step(0.69, vBind.x) * 0.7;
        col = mix(col, blood, uBlood * max(wound, max(drip, leftHand)));
        vec4 diffuseColor = vec4( col, opacity );`,
      );
  };
  return {
    material,
    setTint(c: THREE.Color, amount: number) {
      uniforms.uTint.value.copy(c);
      uniforms.uTintAmount.value = amount;
    },
    setBlood(amount: number) {
      uniforms.uBlood.value = amount;
    },
    setGlove(on: boolean) {
      uniforms.uGlove.value = on ? 1 : 0;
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

  // garrot : sangle noire avec boucle rouge, au-dessus du coude droit
  const tourniquet = new THREE.Group();
  {
    model.updateWorldMatrix(true, true);
    const s = 1 / arm.R.getWorldScale(new THREE.Vector3()).x;
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 8, 20), new THREE.MeshStandardMaterial({ color: '#151515', roughness: 0.7 }));
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, 0.05), new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: 0.4 }));
    buckle.position.y = 0.06;
    tourniquet.add(strap, buckle);
    // l'os du bras pointe vers le coude : on place la sangle aux 3/5 du bras, perpendiculaire à l'os
    const len = wpInit(fore.R).distanceTo(wpInit(arm.R)) * s;
    const local = fore.R.position.clone().normalize();
    tourniquet.position.copy(local.multiplyScalar(len * 0.6));
    tourniquet.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fore.R.position.clone().normalize());
    tourniquet.scale.setScalar(s);
    tourniquet.visible = false;
    arm.R.add(tourniquet);
  }

  const mixer = new THREE.AnimationMixer(model);
  // transitions fluides : chaque os rejoint progressivement sa nouvelle orientation
  const bones: THREE.Bone[] = [];
  model.traverse((o) => (o as THREE.Bone).isBone && bones.push(o as THREE.Bone));
  let previous: THREE.Quaternion[] | null = null;
  const prevModelPos = new THREE.Vector3();
  const prevModelQuat = new THREE.Quaternion();
  let lastDt = 1 / 60;
  const smooth = (rate: number) => {
    const k = 1 - Math.exp(-lastDt * rate);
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

  /** Décalage exprimé dans le repère du corps (en mètres, non normalisé). */
  const bodyVec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));
  const bendForward = (b: THREE.Object3D, angle: number) => rotateWorld(b, bodyAxis(1, 0, 0), angle);
  const wp = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
  // point exprimé dans le repère du personnage (au sol, regard vers +z, gauche = +x)
  const rootPoint = (x: number, y: number, z: number) => root.localToWorld(new THREE.Vector3(x, y, z));

  // longueurs du bras et de l'avant-bras (pour placer le coude)
  model.updateWorldMatrix(true, true);
  const upperLen = wp(arm.L).distanceTo(wp(fore.L));
  const foreLen = wp(fore.L).distanceTo(wp(hand.L));

  /**
   * Amène la main sur une cible comme un vrai bras : le coude se place tout seul,
   * plié du côté indiqué par « pole » (par défaut vers l'arrière, un peu en dehors et vers le bas).
   */
  // orientation de référence (pose en T) du bras et de l'avant-bras, dans le repère du personnage :
  // direction de l'os et axe de pliure du coude (le coude plie vers l'avant)
  const bindFrame = (bone: THREE.Object3D, child: THREE.Object3D) => {
    const q = bone.getWorldQuaternion(new THREE.Quaternion());
    const dir = wp(child).sub(wp(bone)).normalize();
    const hinge = dir.clone().cross(new THREE.Vector3(0, 0, 1)).normalize();
    return { q, dir, hinge };
  };
  // orientation de référence exprimée dans le repère du mannequin
  const modelQ0 = model.getWorldQuaternion(new THREE.Quaternion()).invert();
  const refModel = (q: THREE.Quaternion) => modelQ0.clone().multiply(q);
  const bind = {
    arm: { L: bindFrame(arm.L, fore.L), R: bindFrame(arm.R, fore.R) },
    fore: { L: bindFrame(fore.L, hand.L), R: bindFrame(fore.R, hand.R) },
  };
  // poignet droit, dans le prolongement de l'avant-bras (orientation de la pose de référence)
  const wristBind = { L: hand.L.quaternion.clone(), R: hand.R.quaternion.clone() };
  const _m1 = new THREE.Matrix4();
  const _m2 = new THREE.Matrix4();
  /** Oriente un os par sa direction ET par l'axe de pliure du coude (évite les bras tordus). */
  const orient = (bone: THREE.Object3D, ref: { q: THREE.Quaternion; dir: THREE.Vector3; hinge: THREE.Vector3 }, dir: THREE.Vector3, hinge: THREE.Vector3) => {
    // repère du mannequin (tient compte d'une victime allongée)
    const rootQ = model.getWorldQuaternion(new THREE.Quaternion());
    const d0 = ref.dir.clone().applyQuaternion(rootQ);
    const h0 = ref.hinge.clone().applyQuaternion(rootQ);
    const h1 = hinge.clone().sub(dir.clone().multiplyScalar(hinge.dot(dir))).normalize();
    _m1.makeBasis(d0, h0, d0.clone().cross(h0));
    _m2.makeBasis(dir, h1, dir.clone().cross(h1));
    const delta = new THREE.Quaternion().setFromRotationMatrix(_m2.multiply(_m1.transpose()));
    const worldNow = delta.multiply(rootQ.clone().multiply(refModel(ref.q)));
    bone.parent!.updateWorldMatrix(true, false);
    const parentQ = bone.parent!.getWorldQuaternion(new THREE.Quaternion());
    bone.quaternion.copy(parentQ.invert().multiply(worldNow));
    bone.updateWorldMatrix(false, true);
  };

  /**
   * Amène la main sur une cible comme un vrai bras : le coude se place tout seul,
   * plié du côté indiqué par « pole » (par défaut vers l'arrière, un peu en dehors et vers le bas).
   */
  const reach = (side: 'L' | 'R', target: THREE.Vector3, pole?: THREE.Vector3) => {
    const out = side === 'L' ? 1 : -1;
    const p = pole ?? bodyAxis(out * 0.4, -0.4, -1);
    const s = wp(arm[side]);
    const toT = target.clone().sub(s);
    const d = Math.min(toT.length(), (upperLen + foreLen) * 0.995);
    const dir = toT.normalize();
    const along = (upperLen * upperLen - foreLen * foreLen + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, upperLen * upperLen - along * along));
    const perp = p.clone().sub(dir.clone().multiplyScalar(p.dot(dir))).normalize();
    const elbow = s.clone().add(dir.clone().multiplyScalar(along)).add(perp.clone().multiplyScalar(h));
    const handPos = s.clone().add(dir.clone().multiplyScalar(d));
    const upperDir = elbow.clone().sub(s).normalize();
    const foreDir = handPos.clone().sub(elbow).normalize();
    // axe du coude : perpendiculaire au plan épaule-coude-main (bras tendu : déduit du côté du coude)
    let hinge = upperDir.clone().cross(foreDir);
    if (hinge.lengthSq() < 1e-4) hinge = upperDir.clone().cross(perp.clone().negate());
    hinge.normalize();
    orient(arm[side], bind.arm[side], upperDir, hinge);
    orient(fore[side], bind.fore[side], foreDir, hinge);
    hand[side].quaternion.copy(wristBind[side]);
    hand[side].updateWorldMatrix(false, true);
  };
  /** Bras qui pend sous son poids (victime penchée ou effondrée). */
  const hang = (side: 'L' | 'R', sway = 0) => {
    const out = side === 'L' ? 1 : -1;
    const s = wp(arm[side]);
    const target = s
      .add(new THREE.Vector3(0, -(upperLen + foreLen) * 0.93, 0))
      .add(bodyVec(out * 0.06, 0, 0.06 + sway));
    reach(side, target, bodyAxis(out * 0.3, 0, -1));
  };
  const sit = () => {
    for (const s of ['L', 'R'] as const) {
      rotateWorld(upLeg[s], bodyAxis(1, 0, 0), -1.5);
      rotateWorld(leg[s], bodyAxis(1, 0, 0), 1.5);
    }
  };
  const kneel = () => {
    for (const s of ['L', 'R'] as const) rotateWorld(leg[s], bodyAxis(1, 0, 0), 1.5);
  };
  const landmarks = (): Landmarks => {
    model.updateWorldMatrix(true, true);
    const sp = wp(spine);
    const s2 = wp(spine2);
    const up = wp(neck).sub(sp).normalize();
    // gauche du corps, d'après les épaules (juste aussi quand la victime est allongée)
    const side = wp(arm.L).sub(wp(arm.R)).normalize();
    const elbowR = wp(fore.R);
    const armDir = elbowR.clone().sub(wp(arm.R)).normalize();
    const backNormal = up.clone().cross(side).normalize();
    const front = backNormal.clone().negate();
    return {
      chest: s2.clone().add(front.clone().multiplyScalar(0.13)).add(up.clone().multiplyScalar(-0.04)),
      back: s2.clone().add(backNormal.clone().multiplyScalar(0.12)).add(up.clone().multiplyScalar(0.05)),
      backNormal,
      belly: sp.clone().add(front.multiplyScalar(0.14)).add(up.clone().multiplyScalar(0.04)),
      up,
      side,
      wound: elbowR.clone().lerp(wp(hand.R), 0.45),
      tourniquet: wp(arm.R).lerp(elbowR, 0.6),
      armDir,
    };
  };

  return {
    root,
    hips,
    landmarks,
    update(dt) {
      lastDt = dt;
      mixer.update(dt);
    },
    setTint(c, amount) {
      outfit.setTint(c, amount);
    },
    setBlood(amount) {
      outfit.setBlood(amount);
    },
    setGlove(on) {
      outfit.setGlove(on);
    },
    setTourniquet(on) {
      tourniquet.visible = on;
    },
    setPose(pose, t, bump, targets) {
      model.position.set(0, 0, 0);
      model.rotation.set(0, 0, 0, 'XYZ');
      model.updateWorldMatrix(true, true);
      const cough = Math.abs(Math.sin(t * 7));
      const tremble = Math.sin(t * 19) * 0.03;
      switch (pose) {
        case 'ok':
          break;
        case 'telephone':
          reach('L', bodyPoint(head, 0.09, 0, 0.02), bodyAxis(0.5, -1, 0.6));
          break;
        case 'tousse':
          bendForward(spine, 0.25 + cough * 0.25);
          reach('R', bodyPoint(head, -0.02, -0.08, 0.14), bodyAxis(-0.5, -1, 0.6));
          break;
        case 'penche':
          // penché en avant, mains en appui sur les genoux
          bendForward(spine, 0.5 + cough * 0.1 + bump * 0.2);
          bendForward(spine2, 0.15);
          for (const s of ['L', 'R'] as const) reach(s, bodyPoint(leg[s], 0, 0.06, 0.09));
          break;
        case 'courbe':
          // bien penché en avant pour les claques, bras qui pendent
          bendForward(spine, 0.75 + bump * 0.12);
          bendForward(spine2, 0.25);
          rotateWorld(head, bodyAxis(1, 0, 0), 0.15);
          hang('L', bump * 0.05);
          hang('R', bump * 0.05);
          break;
        case 'gorge': {
          bendForward(spine, 0.12 + tremble + bump * 0.3);
          rotateWorld(head, bodyAxis(1, 0, 0), -0.25 + tremble);
          const throat = bodyPoint(neck, 0, -0.02, 0.1);
          reach('L', throat.clone().add(bodyVec(0.03, 0, 0)), bodyAxis(1, -1, 0.2));
          reach('R', throat.clone().add(bodyVec(-0.03, 0, 0)), bodyAxis(-1, -1, 0.2));
          break;
        }
        case 'effondre':
          // tombe à genoux, affaissé vers l'avant, bras ballants
          model.position.y = -0.47;
          kneel();
          bendForward(spine, 0.7);
          bendForward(spine2, 0.2);
          rotateWorld(head, bodyAxis(1, 0, 0), 0.5);
          hang('L');
          hang('R');
          break;
        case 'claques': {
          // sur le côté de la victime (qui regarde vers sa droite) : main gauche sur la poitrine,
          // main droite qui prend de l'élan puis frappe entre les omoplates avec le talon de la main
          bendForward(spine, 0.3);
          if (!targets) break;
          reach('L', targets.chest, bodyAxis(0.3, -1, 0));
          const lift = bump; // 0 = au contact, 1 = main levée
          const slap = targets.back.clone()
            .add(targets.backNormal.clone().multiplyScalar(0.03 + lift * 0.28))
            .add(targets.up.clone().multiplyScalar(lift * 0.12));
          reach('R', slap, bodyAxis(-0.7, 0.5, -0.6));
          break;
        }
        case 'compressions': {
          // derrière la victime, bras autour d'elle : poings au creux de l'estomac, tirés vers soi et vers le haut
          bendForward(spine, 0.2);
          if (!targets) break;
          const pull = targets.backNormal.clone().multiplyScalar(bump * 0.05).add(targets.up.clone().multiplyScalar(bump * 0.05));
          reach('L', targets.belly.clone().add(targets.side.clone().multiplyScalar(0.04)).add(pull), bodyAxis(1, -0.3, -0.3));
          reach('R', targets.belly.clone().add(targets.side.clone().multiplyScalar(-0.04)).add(pull), bodyAxis(-1, -0.3, -0.3));
          break;
        }
        case 'assis':
          model.position.y = -0.46;
          model.position.z = -0.05;
          sit();
          // mains posées sur les cuisses
          for (const s of ['L', 'R'] as const) reach(s, wp(upLeg[s]).lerp(wp(leg[s]), 0.6).add(new THREE.Vector3(0, 0.07, 0)));
          break;
        case 'sol':
          // allongé sur le dos, tête vers la droite de la scène (loin du bungalow)
          model.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ');
          model.position.set(0, 0.12, 0);
          break;
        case 'sol_bras': {
          // allongé sur le dos, bras droit posé au sol le long du corps, un peu écarté (pour la compression)
          model.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ');
          model.position.set(0, 0.12, 0);
          model.updateWorldMatrix(true, true);
          const feet = wp(hips).sub(wp(neck)).normalize();
          const right = wp(arm.R).sub(wp(arm.L)).normalize();
          const target = wp(arm.R).add(feet.multiplyScalar(0.48)).add(right.multiplyScalar(0.2));
          target.y = 0.07;
          reach('R', target, new THREE.Vector3(0, 1, 0));
          const targetL = wp(arm.L).add(wp(hips).sub(wp(neck)).normalize().multiplyScalar(0.5)).add(right.clone().multiplyScalar(-0.12));
          targetL.y = 0.07;
          reach('L', targetL, new THREE.Vector3(0, 1, 0));
          break;
        }
        case 'tient_bras': {
          // se tient l'avant-bras droit blessé avec la main gauche
          bendForward(spine, 0.22 + tremble);
          reach('R', rootPoint(0.04, 1.08, 0.3), bodyAxis(-1, -0.6, -0.3));
          const w = landmarks().wound;
          reach('L', w.add(new THREE.Vector3(0, 0.035, 0)), bodyAxis(1, -1, 0));
          break;
        }
        case 'tend_bras':
        case 'vacille': {
          // tend le bras blessé vers le SST qui comprime ; « vacille » : la tête tourne, il oscille
          const sway = pose === 'vacille' ? Math.sin(t * 1.7) * 0.06 : 0;
          model.rotation.z = sway;
          bendForward(spine, 0.12 + (pose === 'vacille' ? 0.12 : 0));
          if (pose === 'vacille') rotateWorld(head, bodyAxis(0, 0, 1), Math.sin(t * 1.3) * 0.15);
          model.updateWorldMatrix(true, true);
          reach('R', rootPoint(-0.1, 1.08, 0.45), bodyAxis(-1, -0.6, -0.4));
          hang('L');
          break;
        }
        case 'comprime': {
          // debout face à la victime : les deux paumes l'une sur l'autre, appuyées sur la plaie
          bendForward(spine, 0.3);
          if (!targets) break;
          reach('L', targets.wound.clone().add(new THREE.Vector3(0, 0.04, 0)), bodyAxis(1, -1, -0.2));
          reach('R', targets.wound.clone().add(new THREE.Vector3(0, 0.08, 0)), bodyAxis(-1, -1, -0.2));
          break;
        }
        case 'comprime_sol':
        case 'garrot': {
          // à genoux à côté de la victime allongée : compression de la plaie, ou serrage du garrot
          model.position.y = -0.47;
          kneel();
          bendForward(spine, pose === 'garrot' ? 0.55 : 0.75);
          bendForward(spine2, 0.15);
          if (!targets) break;
          if (pose === 'comprime_sol') {
            const push = 0.01 * Math.sin(t * 3);
            reach('L', targets.wound.clone().add(new THREE.Vector3(0, 0.05 + push, 0)), bodyAxis(1, 0, -1));
            reach('R', targets.wound.clone().add(new THREE.Vector3(0, 0.09 + push, 0)), bodyAxis(-1, 0, -1));
          } else {
            const along = targets.armDir.clone().multiplyScalar(0.05);
            reach('L', targets.tourniquet.clone().add(along).add(new THREE.Vector3(0, 0.07, 0)), bodyAxis(1, 0, -1));
            reach('R', targets.tourniquet.clone().sub(along).add(new THREE.Vector3(0, 0.07, 0)), bodyAxis(-1, 0, -1));
          }
          break;
        }
        case 'veille':
          // à genoux près de la victime, mains sur les cuisses : il la surveille et lui parle
          model.position.y = -0.47;
          kneel();
          bendForward(spine, 0.25);
          for (const s of ['L', 'R'] as const) reach(s, wp(upLeg[s]).lerp(wp(leg[s]), 0.8).add(bodyVec(0, 0.02, 0.12)));
          break;
        case 'genoux':
          // SST à genoux à côté d'une victime au sol, mains vers sa poitrine
          model.position.y = -0.47;
          kneel();
          bendForward(spine, 0.45);
          reach('L', rootPoint(0.06, 0.3, 0.55), bodyAxis(1, 0, -0.5));
          reach('R', rootPoint(-0.06, 0.3, 0.55), bodyAxis(-1, 0, -0.5));
          break;
      }
      // gestes rapides (claques, compressions) : suivi presque immédiat ; sinon transition douce
      smooth(pose === 'claques' || pose === 'compressions' || pose === 'courbe' ? 30 : 7);
    },
  };
}

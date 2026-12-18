import * as THREE from 'three';
import { MASCOT_SPEC } from '../data/mascotSpec';

export interface MascotRig {
  root: THREE.Group;
  head: THREE.Group;
  sombrero: THREE.Group;
  glasses: THREE.Group;
  eyeLeft: THREE.Group;
  eyeRight: THREE.Group;
  eyebrowLeft: THREE.Mesh;
  eyebrowRight: THREE.Mesh;
  mouthGroup: THREE.Group;
  mouthO: THREE.Mesh;
  armRight: THREE.Group;
  armLeft: THREE.Group;
  torso: THREE.Group;
  tailGroup: THREE.Group;
  tailMesh: THREE.Mesh;
  tailBasePositions: Float32Array;
  accessories: {
    stethoscope: THREE.Group;
    clipboard: THREE.Group;
    microscope: THREE.Group;
  };
  dispose: () => void;
}

function createToonGradientMap(): THREE.DataTexture {
  const colors = new Uint8Array([95, 185, 255]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function addOutlineMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  outlineMaterial: THREE.Material,
  scaleFactor: number
): THREE.Mesh {
  const outline = new THREE.Mesh(geometry, outlineMaterial);
  outline.scale.setScalar(scaleFactor);
  outline.renderOrder = -1;
  parent.add(outline);
  return outline;
}

function createRoundedRectFrameGeometry(
  width: number,
  height: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const r = 0.05;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const ihw = hw - thickness;
  const ihh = hh - thickness;
  const ir = Math.max(0.02, r - thickness * 0.5);

  const hole = new THREE.Path();
  hole.moveTo(-ihw + ir, -ihh);
  hole.lineTo(ihw - ir, -ihh);
  hole.quadraticCurveTo(ihw, -ihh, ihw, -ihh + ir);
  hole.lineTo(ihw, ihh - ir);
  hole.quadraticCurveTo(ihw, ihh, ihw - ir, ihh);
  hole.lineTo(-ihw + ir, ihh);
  hole.quadraticCurveTo(-ihw, ihh, -ihw, ihh - ir);
  hole.lineTo(-ihw, -ihh + ir);
  hole.quadraticCurveTo(-ihw, -ihh, -ihw + ir, -ihh);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.center();
  return geo;
}

function createExtrudedSemicircleGeometry(
  width: number,
  height: number,
  depth: number
): THREE.ExtrudeGeometry {
  const rx = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-rx, 0);
  shape.lineTo(rx, 0);
  shape.bezierCurveTo(rx, -height * 1.15, -rx, -height * 1.15, -rx, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geo.center();
  return geo;
}

function createSombreroBrimGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [];
  const inner = 0.34;
  const outer = 1.15;
  const thickness = 0.06;
  const steps = 16;

  // Top surface from inner crown edge outward with authentic charro upward curl
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = THREE.MathUtils.lerp(inner, outer, t);
    const curl = Math.pow(t, 2.35) * 0.3;
    const y = curl + thickness * 0.5;
    profile.push(new THREE.Vector2(r, y));
  }
  // Rounded outer lip
  profile.push(new THREE.Vector2(outer + 0.025, 0.3));
  // Underside returning to inner edge
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const r = THREE.MathUtils.lerp(inner, outer, t);
    const curl = Math.pow(t, 2.35) * 0.3;
    const y = curl - thickness * 0.5;
    profile.push(new THREE.Vector2(r, y));
  }

  return new THREE.LatheGeometry(profile, 44);
}

function createOpenLabCoatGeometry(): THREE.LatheGeometry {
  const profile = [
    new THREE.Vector2(0.18, 0.32),
    new THREE.Vector2(0.24, 0.28),
    new THREE.Vector2(0.21, 0.04),
    new THREE.Vector2(0.28, -0.34),
    new THREE.Vector2(0.26, -0.35),
    new THREE.Vector2(0.19, 0.04),
    new THREE.Vector2(0.21, 0.27),
  ];
  // Open at the front (+Z) so the purple-grey shirt and navy tie are cleanly visible
  const gap = 0.72;
  return new THREE.LatheGeometry(profile, 32, gap / 2, Math.PI * 2 - gap);
}

function createTieGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.03, 0.22);
  shape.lineTo(0.03, 0.22);
  shape.lineTo(0.055, -0.14);
  shape.lineTo(0.0, -0.24);
  shape.lineTo(-0.055, -0.14);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createTaperedTailGeometry(
  controlPoints: [number, number, number][],
  radiusStart: number,
  radiusEnd: number
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    controlPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z))
  );
  const tubularSegments = 44;
  const radialSegments = 12;
  const frames = curve.computeFrenetFrames(tubularSegments, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const normal = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, pt);
    const radius = THREE.MathUtils.lerp(radiusStart, radiusEnd, Math.pow(t, 0.85));
    const N = frames.normals[i];
    const B = frames.binormals[i];

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);

      normal.set(
        cos * N.x + sin * B.x,
        cos * N.y + sin * B.y,
        cos * N.z + sin * B.z
      ).normalize();

      positions.push(
        pt.x + radius * normal.x,
        pt.y + radius * normal.y,
        pt.z + radius * normal.z
      );
      uvs.push(j / radialSegments, t);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = (radialSegments + 1) * i + j;
      const b = (radialSegments + 1) * (i + 1) + j;
      const c = (radialSegments + 1) * (i + 1) + (j + 1);
      const d = (radialSegments + 1) * i + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildHand(
  pose: 'index_finger_up' | 'relaxed_open',
  skinMat: THREE.Material,
  outlineMat: THREE.Material,
  registerGeo: <T extends THREE.BufferGeometry>(g: T) => T
): THREE.Group {
  const hand = new THREE.Group();
  const palmGeo = registerGeo(new THREE.SphereGeometry(0.085, 16, 14));
  const palm = new THREE.Mesh(palmGeo, skinMat);
  palm.scale.set(1.0, 0.9, 0.8);
  hand.add(palm);
  addOutlineMesh(hand, palmGeo, outlineMat, 1.14).scale.set(1.12, 1.02, 0.92);

  if (pose === 'index_finger_up') {
    const fingerGeo = registerGeo(new THREE.CapsuleGeometry(0.024, 0.12, 6, 10));
    const indexFinger = new THREE.Mesh(fingerGeo, skinMat);
    indexFinger.position.set(0.015, 0.12, 0.01);
    indexFinger.rotation.z = -0.1;
    hand.add(indexFinger);
    const thumbGeo = registerGeo(new THREE.CapsuleGeometry(0.022, 0.055, 6, 8));
    const thumb = new THREE.Mesh(thumbGeo, skinMat);
    thumb.position.set(-0.065, 0.03, 0.03);
    thumb.rotation.z = 0.65;
    hand.add(thumb);
  } else {
    const fingerGeo = registerGeo(new THREE.CapsuleGeometry(0.02, 0.065, 6, 8));
    [-0.04, -0.01, 0.02, 0.05].forEach((fx, idx) => {
      const f = new THREE.Mesh(fingerGeo, skinMat);
      f.position.set(fx, -0.075, 0.015);
      f.rotation.x = 0.25;
      f.rotation.z = (idx - 1.5) * 0.1;
      hand.add(f);
    });
  }
  return hand;
}

export function buildDoctorMascot(): MascotRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const registerMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const gradientMap = createToonGradientMap();
  textures.push(gradientMap);

  const mSpec = MASCOT_SPEC.materials;

  const skinMat = registerMat(
    new THREE.MeshToonMaterial({ color: mSpec.skin_white.color, gradientMap })
  );
  const sombreroMat = registerMat(
    new THREE.MeshToonMaterial({ color: mSpec.sombrero_black.color, gradientMap })
  );
  const trimMat = registerMat(
    new THREE.MeshStandardMaterial({
      color: mSpec.sombrero_trim_white.color,
      roughness: mSpec.sombrero_trim_white.roughness,
      metalness: mSpec.sombrero_trim_white.metalness,
    })
  );
  const glassesMat = registerMat(
    new THREE.MeshStandardMaterial({
      color: mSpec.glasses_black.color,
      roughness: mSpec.glasses_black.roughness,
      metalness: mSpec.glasses_black.metalness,
    })
  );
  const eyeWhiteMat = registerMat(
    new THREE.MeshStandardMaterial({
      color: mSpec.eye_white.color,
      roughness: mSpec.eye_white.roughness,
    })
  );
  const pupilMat = registerMat(
    new THREE.MeshStandardMaterial({
      color: mSpec.pupil_black.color,
      roughness: mSpec.pupil_black.roughness,
    })
  );
  const mouthDarkMat = registerMat(
    new THREE.MeshStandardMaterial({
      color: mSpec.mouth_dark.color,
      roughness: mSpec.mouth_dark.roughness,
    })
  );
  const tongueMat = registerMat(
    new THREE.MeshToonMaterial({ color: mSpec.tongue_pink.color, gradientMap })
  );
  const labCoatMat = registerMat(
    new THREE.MeshToonMaterial({
      color: mSpec.lab_coat_white.color,
      gradientMap,
      side: THREE.DoubleSide,
    })
  );
  const shirtMat = registerMat(
    new THREE.MeshToonMaterial({ color: mSpec.shirt_purple_grey.color, gradientMap })
  );
  const tieMat = registerMat(
    new THREE.MeshToonMaterial({ color: mSpec.tie_blue.color, gradientMap })
  );
  const outlineDarkMat = registerMat(
    new THREE.MeshBasicMaterial({
      color: mSpec.skin_white.outlineColor,
      side: THREE.BackSide,
    })
  );
  const outlineSombreroMat = registerMat(
    new THREE.MeshBasicMaterial({
      color: mSpec.sombrero_black.outlineColor,
      side: THREE.BackSide,
    })
  );

  // Accessory materials
  const stethoMat = registerMat(
    new THREE.MeshStandardMaterial({ color: '#2C2C2C', roughness: 0.45, metalness: 0.25 })
  );
  const chromeMat = registerMat(
    new THREE.MeshStandardMaterial({ color: '#D6E0E5', roughness: 0.22, metalness: 0.85 })
  );
  const woodMat = registerMat(
    new THREE.MeshStandardMaterial({ color: '#8B5A2B', roughness: 0.65, metalness: 0.05 })
  );
  const paperMat = registerMat(
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.85 })
  );
  const tealAccentMat = registerMat(
    new THREE.MeshStandardMaterial({ color: '#0C71C3', roughness: 0.4, metalness: 0.15 })
  );

  const root = new THREE.Group();
  root.name = 'character_root';

  // ---------------- HEAD ----------------
  const head = new THREE.Group();
  head.name = 'head';
  head.position.set(0, 1.55, 0);
  root.add(head);

  const headGeo = registerGeo(new THREE.SphereGeometry(0.52, 32, 24));
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.scale.set(0.95, 1.15, 0.9);
  headMesh.castShadow = true;
  head.add(headMesh);

  const headOutline = new THREE.Mesh(headGeo, outlineDarkMat);
  headOutline.scale.set(0.95 * 1.05, 1.15 * 1.045, 0.9 * 1.05);
  head.add(headOutline);

  // ---------------- SOMBRERO DE CHARRO ----------------
  const sombrero = new THREE.Group();
  sombrero.name = 'sombrero_charro';
  sombrero.position.set(-0.04, 0.4, -0.02);
  sombrero.rotation.set(-0.18, 0.0, 0.12);
  head.add(sombrero);

  // Crown + topDome
  const crownGeo = registerGeo(new THREE.CylinderGeometry(0.28, 0.39, 0.56, 32));
  const crownMesh = new THREE.Mesh(crownGeo, sombreroMat);
  crownMesh.position.set(0, 0.31, 0);
  crownMesh.castShadow = true;
  sombrero.add(crownMesh);
  addOutlineMesh(sombrero, crownGeo, outlineSombreroMat, 1.05).position.copy(crownMesh.position);

  const domeGeo = registerGeo(
    new THREE.SphereGeometry(0.28, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2)
  );
  const domeMesh = new THREE.Mesh(domeGeo, sombreroMat);
  domeMesh.position.set(0, 0.585, 0);
  domeMesh.scale.set(1, 0.72, 1);
  sombrero.add(domeMesh);

  // Curved charro brim
  const brimGeo = registerGeo(createSombreroBrimGeometry());
  const brimMesh = new THREE.Mesh(brimGeo, sombreroMat);
  brimMesh.position.set(0, 0.05, 0);
  brimMesh.castShadow = true;
  sombrero.add(brimMesh);

  // White decorative band beads (24 instances)
  const beadGeo = registerGeo(new THREE.SphereGeometry(0.032, 10, 8));
  const beadCount = 24;
  const beadInstanced = new THREE.InstancedMesh(beadGeo, trimMat, beadCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < beadCount; i++) {
    const angle = (i / beadCount) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * 0.395, 0.115, Math.sin(angle) * 0.395);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    beadInstanced.setMatrixAt(i, dummy.matrix);
  }
  beadInstanced.instanceMatrix.needsUpdate = true;
  beadInstanced.computeBoundingSphere();
  sombrero.add(beadInstanced);

  // White figure-eight embroidered brim loops (18 loops)
  const loopGeo = registerGeo(new THREE.TorusGeometry(0.055, 0.014, 8, 16));
  const loopCount = 18;
  const loopInstanced = new THREE.InstancedMesh(loopGeo, trimMat, loopCount);
  for (let i = 0; i < loopCount; i++) {
    const angle = (i / loopCount) * Math.PI * 2;
    const radius = 0.9;
    dummy.position.set(Math.cos(angle) * radius, 0.24, Math.sin(angle) * radius);
    dummy.rotation.set(Math.PI / 2 - 0.35, 0, -angle);
    dummy.scale.set(1.15, 0.75, 1);
    dummy.updateMatrix();
    loopInstanced.setMatrixAt(i, dummy.matrix);
  }
  loopInstanced.instanceMatrix.needsUpdate = true;
  loopInstanced.computeBoundingSphere();
  sombrero.add(loopInstanced);

  // Crown vertical silver embroidery accents
  const stripeGeo = registerGeo(new THREE.TorusGeometry(0.35, 0.012, 8, 32));
  const crownTrim = new THREE.Mesh(stripeGeo, trimMat);
  crownTrim.position.set(0, 0.24, 0);
  crownTrim.rotation.x = Math.PI / 2;
  sombrero.add(crownTrim);

  // ---------------- FACE FEATURES ----------------
  const face = new THREE.Group();
  face.name = 'face_features';
  face.position.set(0, 0, 0.45);
  head.add(face);

  // Glasses
  const glasses = new THREE.Group();
  glasses.name = 'glasses';
  glasses.position.set(0, 0.12, 0.055);
  face.add(glasses);

  const frameGeo = registerGeo(createRoundedRectFrameGeometry(0.26, 0.22, 0.032));
  const frameLeft = new THREE.Mesh(frameGeo, glassesMat);
  frameLeft.position.set(-0.15, 0, 0);
  glasses.add(frameLeft);

  const frameRight = new THREE.Mesh(frameGeo, glassesMat);
  frameRight.position.set(0.15, 0, 0);
  glasses.add(frameRight);

  const bridgeGeo = registerGeo(new THREE.BoxGeometry(0.08, 0.03, 0.03));
  const bridge = new THREE.Mesh(bridgeGeo, glassesMat);
  bridge.position.set(0, 0.04, 0);
  glasses.add(bridge);

  const templeGeo = registerGeo(new THREE.BoxGeometry(0.025, 0.025, 0.34));
  const templeLeft = new THREE.Mesh(templeGeo, glassesMat);
  templeLeft.position.set(-0.275, 0.035, -0.17);
  glasses.add(templeLeft);
  const templeRight = new THREE.Mesh(templeGeo, glassesMat);
  templeRight.position.set(0.275, 0.035, -0.17);
  glasses.add(templeRight);

  // Eyes + specular highlights
  const eyeGeo = registerGeo(new THREE.SphereGeometry(0.065, 18, 16));
  const highlightGeo = registerGeo(new THREE.SphereGeometry(0.022, 12, 10));

  const eyeLeft = new THREE.Group();
  eyeLeft.position.set(-0.145, 0.12, 0.01);
  eyeLeft.add(new THREE.Mesh(eyeGeo, pupilMat));
  const hlLeft = new THREE.Mesh(highlightGeo, eyeWhiteMat);
  hlLeft.position.set(-0.02, 0.025, 0.052);
  eyeLeft.add(hlLeft);
  face.add(eyeLeft);

  const eyeRight = new THREE.Group();
  eyeRight.position.set(0.145, 0.12, 0.01);
  eyeRight.add(new THREE.Mesh(eyeGeo, pupilMat));
  const hlRight = new THREE.Mesh(highlightGeo, eyeWhiteMat);
  hlRight.position.set(-0.02, 0.025, 0.052);
  eyeRight.add(hlRight);
  face.add(eyeRight);

  // Expressive eyebrows
  const browGeo = registerGeo(new THREE.CapsuleGeometry(0.02, 0.12, 6, 8));
  browGeo.rotateZ(Math.PI / 2);
  const eyebrowLeft = new THREE.Mesh(browGeo, glassesMat);
  eyebrowLeft.position.set(-0.15, 0.255, 0.025);
  face.add(eyebrowLeft);

  const eyebrowRight = new THREE.Mesh(browGeo, glassesMat);
  eyebrowRight.position.set(0.15, 0.255, 0.025);
  face.add(eyebrowRight);

  // Mouth (smile group + surprised O mouth)
  const mouthGroup = new THREE.Group();
  mouthGroup.name = 'mouth_smile';
  mouthGroup.position.set(0, -0.14, 0.015);
  face.add(mouthGroup);

  const mouthGeo = registerGeo(createExtrudedSemicircleGeometry(0.34, 0.19, 0.05));
  const mouthMesh = new THREE.Mesh(mouthGeo, mouthDarkMat);
  mouthGroup.add(mouthMesh);

  const teethGeo = registerGeo(new THREE.BoxGeometry(0.27, 0.048, 0.032));
  const teethMesh = new THREE.Mesh(teethGeo, eyeWhiteMat);
  teethMesh.position.set(0, 0.052, 0.018);
  mouthGroup.add(teethMesh);

  const tongueGeo = registerGeo(new THREE.SphereGeometry(0.075, 16, 12));
  const tongueMesh = new THREE.Mesh(tongueGeo, tongueMat);
  tongueMesh.scale.set(1.25, 0.65, 0.55);
  tongueMesh.position.set(-0.01, -0.045, 0.022);
  mouthGroup.add(tongueMesh);

  const mouthOGeo = registerGeo(new THREE.TorusGeometry(0.075, 0.028, 12, 24));
  const mouthO = new THREE.Mesh(mouthOGeo, mouthDarkMat);
  mouthO.position.set(0, -0.14, 0.03);
  mouthO.visible = false;
  face.add(mouthO);

  // ---------------- TORSO & LAB COAT ----------------
  const torso = new THREE.Group();
  torso.name = 'torso';
  torso.position.set(0, 0.78, 0);
  root.add(torso);

  const shirtGeo = registerGeo(new THREE.CylinderGeometry(0.16, 0.23, 0.56, 24));
  const shirtMesh = new THREE.Mesh(shirtGeo, shirtMat);
  torso.add(shirtMesh);

  const tieGeo = registerGeo(createTieGeometry());
  const tieMesh = new THREE.Mesh(tieGeo, tieMat);
  tieMesh.position.set(0, 0.02, 0.215);
  tieMesh.rotation.set(0.1, 0, 0.04);
  torso.add(tieMesh);

  const knotGeo = registerGeo(new THREE.BoxGeometry(0.075, 0.06, 0.045));
  const knotMesh = new THREE.Mesh(knotGeo, tieMat);
  knotMesh.position.set(0, 0.22, 0.19);
  torso.add(knotMesh);

  const coatGeo = registerGeo(createOpenLabCoatGeometry());
  const coatMesh = new THREE.Mesh(coatGeo, labCoatMat);
  coatMesh.position.set(0, -0.04, -0.01);
  coatMesh.castShadow = true;
  torso.add(coatMesh);
  addOutlineMesh(torso, coatGeo, outlineDarkMat, 1.045).position.copy(coatMesh.position);

  // Lab coat lapels + MegaFértil pocket accent
  const lapelGeo = registerGeo(new THREE.BoxGeometry(0.08, 0.24, 0.03));
  const lapelLeft = new THREE.Mesh(lapelGeo, labCoatMat);
  lapelLeft.position.set(-0.12, 0.16, 0.185);
  lapelLeft.rotation.set(0.12, -0.22, 0.22);
  torso.add(lapelLeft);

  const lapelRight = new THREE.Mesh(lapelGeo, labCoatMat);
  lapelRight.position.set(0.12, 0.16, 0.185);
  lapelRight.rotation.set(0.12, 0.22, -0.22);
  torso.add(lapelRight);

  const pocketGeo = registerGeo(new THREE.BoxGeometry(0.095, 0.09, 0.025));
  const pocket = new THREE.Mesh(pocketGeo, labCoatMat);
  pocket.position.set(0.16, -0.04, 0.19);
  pocket.rotation.y = 0.55;
  torso.add(pocket);

  const pocketPenGeo = registerGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.07, 8));
  const pocketPen = new THREE.Mesh(pocketPenGeo, tealAccentMat);
  pocketPen.position.set(0.17, 0.01, 0.195);
  torso.add(pocketPen);

  // ---------------- ARMS ----------------
  const armRight = new THREE.Group();
  armRight.name = 'arm_right_pointing';
  armRight.position.set(0.24, 0.16, 0.02);
  armRight.rotation.set(0, 0, -0.4);
  torso.add(armRight);

  const rightSleeveCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.24, -0.08, 0.05),
    new THREE.Vector3(0.36, 0.22, 0.1),
  ]);
  const rightSleeveGeo = registerGeo(new THREE.TubeGeometry(rightSleeveCurve, 20, 0.075, 12, false));
  const rightSleeve = new THREE.Mesh(rightSleeveGeo, labCoatMat);
  armRight.add(rightSleeve);
  addOutlineMesh(armRight, rightSleeveGeo, outlineDarkMat, 1.07);

  const handRight = buildHand('index_finger_up', skinMat, outlineDarkMat, registerGeo);
  handRight.position.set(0.38, 0.28, 0.1);
  armRight.add(handRight);

  const armLeft = new THREE.Group();
  armLeft.name = 'arm_left_resting';
  armLeft.position.set(-0.22, 0.14, 0.04);
  torso.add(armLeft);

  const leftSleeveCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.18, -0.18, 0.08),
    new THREE.Vector3(0.05, -0.32, 0.18),
  ]);
  const leftSleeveGeo = registerGeo(new THREE.TubeGeometry(leftSleeveCurve, 20, 0.075, 12, false));
  const leftSleeve = new THREE.Mesh(leftSleeveGeo, labCoatMat);
  armLeft.add(leftSleeve);
  addOutlineMesh(armLeft, leftSleeveGeo, outlineDarkMat, 1.07);

  const handLeft = buildHand('relaxed_open', skinMat, outlineDarkMat, registerGeo);
  handLeft.position.set(0.08, -0.34, 0.2);
  armLeft.add(handLeft);

  // ---------------- FLAGELLUM TAIL ----------------
  const tailGroup = new THREE.Group();
  tailGroup.name = 'tail';
  root.add(tailGroup);

  const tailGeo = registerGeo(
    createTaperedTailGeometry(MASCOT_SPEC.tailControlPoints, 0.11, 0.025)
  );
  const tailBasePositions = new Float32Array(
    (tailGeo.attributes.position as THREE.BufferAttribute).array
  );
  const tailMesh = new THREE.Mesh(tailGeo, skinMat);
  tailMesh.castShadow = true;
  tailGroup.add(tailMesh);

  // ---------------- ACCESSORIES ----------------
  // 1. Stethoscope around neck
  const stethoscope = new THREE.Group();
  stethoscope.name = 'stethoscope';
  const stethoCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, 0.26, 0.13),
    new THREE.Vector3(-0.17, 0.3, -0.02),
    new THREE.Vector3(0, 0.31, -0.17),
    new THREE.Vector3(0.17, 0.3, -0.02),
    new THREE.Vector3(0.14, 0.26, 0.13),
    new THREE.Vector3(0.11, 0.05, 0.24),
  ]);
  const stethoTubeGeo = registerGeo(new THREE.TubeGeometry(stethoCurve, 28, 0.02, 10, false));
  stethoscope.add(new THREE.Mesh(stethoTubeGeo, stethoMat));
  const chestPieceGeo = registerGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 18));
  chestPieceGeo.rotateX(Math.PI / 2);
  const chestPiece = new THREE.Mesh(chestPieceGeo, chromeMat);
  chestPiece.position.set(0.11, 0.03, 0.255);
  stethoscope.add(chestPiece);
  stethoscope.visible = false;
  torso.add(stethoscope);

  // 2. Clipboard in left hand
  const clipboard = new THREE.Group();
  clipboard.name = 'clipboard';
  clipboard.position.set(0.1, -0.34, 0.32);
  clipboard.rotation.set(-0.3, 0.32, 0.12);
  const boardGeo = registerGeo(new THREE.BoxGeometry(0.28, 0.36, 0.025));
  clipboard.add(new THREE.Mesh(boardGeo, woodMat));
  const sheetGeo = registerGeo(new THREE.BoxGeometry(0.23, 0.29, 0.01));
  const sheet = new THREE.Mesh(sheetGeo, paperMat);
  sheet.position.set(0, -0.01, 0.015);
  clipboard.add(sheet);
  const clipGeo = registerGeo(new THREE.BoxGeometry(0.1, 0.04, 0.03));
  const clip = new THREE.Mesh(clipGeo, chromeMat);
  clip.position.set(0, 0.155, 0.02);
  clipboard.add(clip);
  clipboard.visible = false;
  armLeft.add(clipboard);

  // 3. Mini laboratory microscope prop nearby
  const microscope = new THREE.Group();
  microscope.name = 'microscope';
  microscope.position.set(-0.98, 0.2, 0.2);
  microscope.rotation.y = 0.4;
  const mBaseGeo = registerGeo(new THREE.BoxGeometry(0.32, 0.06, 0.36));
  microscope.add(new THREE.Mesh(mBaseGeo, chromeMat));
  const mArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.04, -0.1),
    new THREE.Vector3(0, 0.28, -0.15),
    new THREE.Vector3(0, 0.5, -0.02),
  ]);
  const mArmGeo = registerGeo(new THREE.TubeGeometry(mArmCurve, 16, 0.032, 10, false));
  microscope.add(new THREE.Mesh(mArmGeo, chromeMat));
  const mStageGeo = registerGeo(new THREE.BoxGeometry(0.2, 0.025, 0.2));
  const mStage = new THREE.Mesh(mStageGeo, stethoMat);
  mStage.position.set(0, 0.2, 0.02);
  microscope.add(mStage);
  const mTubeGeo = registerGeo(new THREE.CylinderGeometry(0.04, 0.045, 0.24, 14));
  const mTube = new THREE.Mesh(mTubeGeo, tealAccentMat);
  mTube.position.set(0, 0.56, 0.05);
  mTube.rotation.x = 0.38;
  microscope.add(mTube);
  const mEyepieceGeo = registerGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.1, 12));
  const mEyepiece = new THREE.Mesh(mEyepieceGeo, stethoMat);
  mEyepiece.position.set(0, 0.69, 0.1);
  mEyepiece.rotation.x = 0.38;
  microscope.add(mEyepiece);
  microscope.visible = false;
  root.add(microscope);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    head,
    sombrero,
    glasses,
    eyeLeft,
    eyeRight,
    eyebrowLeft,
    eyebrowRight,
    mouthGroup,
    mouthO,
    armRight,
    armLeft,
    torso,
    tailGroup,
    tailMesh,
    tailBasePositions,
    accessories: {
      stethoscope,
      clipboard,
      microscope,
    },
    dispose,
  };
}

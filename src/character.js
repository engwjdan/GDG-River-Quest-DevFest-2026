// Articulated 3D Adventurer character + procedural animations (idle, walk/run, jump, fall, victory).
const THREE = window.THREE;

export function createAdventurer(skinColors = {}) {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  const mat = (color, roughness = 0.7, metalness = 0.05) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const skinMat = mat(0xf6c6a5, 0.65);
  const hairMat = mat(skinColors.hair ?? 0x5a3825, 0.8);
  const shirtMat = mat(skinColors.shirt ?? 0xe6dcc3, 0.8);
  const strapMat = mat(skinColors.pack ?? 0x7d4c2a, 0.75);
  const pantsMat = mat(skinColors.pants ?? 0x2e7d78, 0.8);
  const bootMat = mat(0x633c20, 0.75);
  const brassMat = mat(0xd4a64a, 0.35, 0.65);
  const lensMat = new THREE.MeshStandardMaterial({
    color: skinColors.lens ?? 0x52b788, roughness: 0.15, metalness: 0.25, emissive: 0x164a33, emissiveIntensity: 0.35,
  });
  const gemMat = new THREE.MeshStandardMaterial({
    color: skinColors.accent ?? 0x38bdf8, emissive: skinColors.accent ?? 0x0ea5e9, emissiveIntensity: 0.9, roughness: 0.1,
  });

  function setSkin(colors = {}) {
    if (colors.hair !== undefined) hairMat.color.setHex(colors.hair);
    if (colors.shirt !== undefined) shirtMat.color.setHex(colors.shirt);
    if (colors.pack !== undefined) strapMat.color.setHex(colors.pack);
    if (colors.pants !== undefined) pantsMat.color.setHex(colors.pants);
    if (colors.lens !== undefined) lensMat.color.setHex(colors.lens);
    if (colors.accent !== undefined) {
      gemMat.color.setHex(colors.accent);
      gemMat.emissive.setHex(colors.accent);
    }
  }

  // Torso & Hips
  const hips = new THREE.Group();
  hips.position.y = 0.72;
  rig.add(hips);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.28), pantsMat);
  pelvis.castShadow = true;
  hips.add(pelvis);

  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.3), shirtMat);
  chest.position.y = 0.24;
  chest.castShadow = true;
  torso.add(chest);

  // Utility belt + brass buckle + cyan tech gem
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.1, 0.33), strapMat);
  belt.position.y = 0.04;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.04), brassMat);
  buckle.position.set(0, 0.04, 0.17);
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.1), strapMat);
  pouch.position.set(0.24, 0.02, 0.04);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), gemMat);
  gem.position.set(0.24, 0.06, 0.1);
  torso.add(belt, buckle, pouch, gem);

  // Cross-body explorer strap
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.56, 0.32), strapMat);
  strap.position.set(0, 0.25, 0);
  strap.rotation.z = -0.58;
  torso.add(strap);

  // Backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.2), strapMat);
  pack.position.set(0, 0.26, -0.22);
  pack.castShadow = true;
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.36, 10), mat(0xc29b61));
  roll.rotation.z = Math.PI / 2;
  roll.position.set(0, 0.48, -0.22);
  torso.add(pack, roll);

  // Head + Hair + Explorer Goggles
  const head = new THREE.Group();
  head.position.y = 0.52;
  torso.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), skinMat);
  cranium.position.y = 0.26;
  cranium.scale.set(1.04, 0.98, 1.0);
  cranium.castShadow = true;
  head.add(cranium);

  // Eyes & Brows (facing +Z)
  const eyeWhiteMat = mat(0xffffff, 0.3);
  const pupilMat = mat(0x2b1d12, 0.2);
  for (const side of [-1, 1]) {
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), eyeWhiteMat);
    eyeW.position.set(side * 0.11, 0.26, 0.27);
    eyeW.scale.set(1, 1.15, 0.5);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), pupilMat);
    pupil.position.set(side * 0.11, 0.26, 0.295);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.03), hairMat);
    brow.position.set(side * 0.11, 0.34, 0.29);
    brow.rotation.z = side * -0.1;
    head.add(eyeW, pupil, brow);
  }

  // Tousled Hair
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.335, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hairCap.position.set(0, 0.29, -0.02);
  hairCap.rotation.x = -0.18;
  hairCap.castShadow = true;
  head.add(hairCap);
  for (let i = 0; i < 5; i++) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 6), hairMat);
    tuft.position.set((i - 2) * 0.1, 0.52, 0.18 - Math.abs(i - 2) * 0.03);
    tuft.rotation.x = 0.9;
    tuft.rotation.z = (i - 2) * -0.2;
    head.add(tuft);
  }

  // Explorer Goggles on forehead
  const goggleBand = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 18, 1, true), strapMat);
  goggleBand.position.set(0, 0.43, -0.01);
  goggleBand.rotation.x = -0.15;
  head.add(goggleBand);
  for (const side of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.07, 14), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(side * 0.11, 0.45, 0.28);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 14), lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(side * 0.11, 0.45, 0.285);
    head.add(rim, lens);
  }

  // Arms
  function makeArm(side) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.3, 0.44, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.22, 10), shirtMat);
    sleeve.position.y = -0.08;
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.18, 10), skinMat);
    forearm.position.y = -0.24;
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), bootMat);
    glove.position.y = -0.34;
    arm.add(sleeve, forearm, glove);
    arm.traverse(o => { if (o.isMesh) o.castShadow = true; });
    torso.add(arm);
    return arm;
  }
  const armL = makeArm(-1);
  const armR = makeArm(1);

  // Legs
  function makeLeg(side) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.12, -0.04, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.34, 10), pantsMat);
    thigh.position.y = -0.17;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.085, 0.12, 10), bootMat);
    cuff.position.y = -0.38;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.24), bootMat);
    boot.position.set(0, -0.5, 0.04);
    leg.add(thigh, cuff, boot);
    leg.traverse(o => { if (o.isMesh) o.castShadow = true; });
    hips.add(leg);
    return leg;
  }
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  let animTime = 0;

  function update(state, dt) {
    animTime += dt;
    const speed = state.speed || 0;
    const isMoving = speed > 0.3 && state.grounded;

    if (state.inWater) {
      // Flail in water
      const w = animTime * 14;
      armL.rotation.x = -2.2 + Math.sin(w) * 0.6;
      armR.rotation.x = -2.2 - Math.sin(w) * 0.6;
      armL.rotation.z = -0.4; armR.rotation.z = 0.4;
      legL.rotation.x = Math.sin(w) * 0.5;
      legR.rotation.x = -Math.sin(w) * 0.5;
      torso.rotation.x = 0.2;
      rig.position.y = 0;
    } else if (!state.grounded) {
      // Jump / Fall pose
      const rising = state.vy > 0;
      const targetArmX = rising ? -2.4 : -1.6;
      armL.rotation.x += (targetArmX - armL.rotation.x) * Math.min(1, dt * 12);
      armR.rotation.x += (targetArmX - armR.rotation.x) * Math.min(1, dt * 12);
      armL.rotation.z = -0.35; armR.rotation.z = 0.35;
      legL.rotation.x = rising ? -0.45 : 0.25;
      legR.rotation.x = rising ? 0.35 : -0.25;
      torso.rotation.x = rising ? -0.08 : 0.14;
      rig.position.y = 0;
    } else if (state.victory) {
      // Celebratory jump & wave on Al-Aqsa University bank!
      const v = animTime * 6;
      rig.position.y = Math.abs(Math.sin(v)) * 0.22;
      armL.rotation.x = -2.6 + Math.sin(v * 2) * 0.3;
      armR.rotation.x = -2.6 - Math.sin(v * 2) * 0.3;
      armL.rotation.z = -0.3; armR.rotation.z = 0.3;
      legL.rotation.x = 0; legR.rotation.x = 0;
      torso.rotation.x = 0;
    } else if (isMoving) {
      // Walk / Run cycle
      const freq = 9 + speed * 0.5;
      const s = Math.sin(animTime * freq);
      const amp = Math.min(0.85, 0.35 + speed * 0.08);
      legL.rotation.x = s * amp;
      legR.rotation.x = -s * amp;
      armL.rotation.x = -s * amp * 0.85;
      armR.rotation.x = s * amp * 0.85;
      armL.rotation.z = -0.12; armR.rotation.z = 0.12;
      torso.rotation.x = 0.14;
      rig.position.y = Math.abs(Math.cos(animTime * freq)) * 0.07;
    } else {
      // Idle breathing
      const b = Math.sin(animTime * 2.4);
      legL.rotation.x *= 0.85; legR.rotation.x *= 0.85;
      armL.rotation.x = b * 0.06;
      armR.rotation.x = -b * 0.06;
      armL.rotation.z = -0.14; armR.rotation.z = 0.14;
      torso.rotation.x *= 0.85;
      rig.position.y = b * 0.025;
    }
  }

  return { root, update, setSkin };
}

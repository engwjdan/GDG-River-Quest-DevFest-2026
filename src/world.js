// 3D scene shell (Three.js): sky, animated river, canyon banks, detailed islands/bridges,
// futuristic Al-Aqsa University campus with waving Palestinian flag, GDG/DevFest branding,
// and articulated 3D Adventurer character.
import {
  createGrassTexture,
  createStoneTexture,
  createWoodTexture,
  createWaterBumpTexture,
  createWaterColorTexture,
  createFlagTexture,
  loadAssetTexture,
} from './textures.js';
import { createAdventurer } from './character.js';

const THREE = window.THREE;
export { THREE };

const GDG_COLORS = [0xea4335, 0x4285f4, 0x34a853, 0xfbbc04];

export function createWorld(root) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
  root.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ecae6);
  scene.fog = new THREE.FogExp2(0x9bd4ee, 0.011);
  const camera = new THREE.PerspectiveCamera(55, 720 / 1280, 0.1, 260);

  // Lighting
  scene.add(new THREE.HemisphereLight(0xdff4ff, 0x2c6e91, 0.95));
  const sun = new THREE.DirectionalLight(0xfff5e0, 1.55);
  sun.position.set(14, 28, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -45, near: 1, far: 90 });
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);

  // Sky Dome
  const skyGeo = new THREE.SphereGeometry(150, 24, 16);
  const skyPos = skyGeo.attributes.position;
  const skyCols = [];
  const topC = new THREE.Color(0x2196f3), midC = new THREE.Color(0x8ecae6), horC = new THREE.Color(0xe0f7fa);
  for (let i = 0; i < skyPos.count; i++) {
    const h = Math.max(0, skyPos.getY(i) / 150);
    const c = h < 0.35 ? horC.clone().lerp(midC, h / 0.35) : midC.clone().lerp(topC, (h - 0.35) / 0.65);
    skyCols.push(c.r, c.g, c.b);
  }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(skyCols, 3));
  const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
  scene.add(sky);

  // Drifting Clouds
  const clouds = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true });
  for (let i = 0; i < 14; i++) {
    const cg = new THREE.Group();
    const puffs = 3 + (i % 3);
    for (let j = 0; j < puffs; j++) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8 + (j % 2) * 0.9, 1), cloudMat);
      m.position.set((j - 1) * 1.9, (j % 2) * 0.5, (Math.random() - 0.5) * 1.1);
      m.scale.set(1.2, 0.7, 0.9);
      cg.add(m);
    }
    cg.position.set((Math.random() - 0.5) * 90, 22 + Math.random() * 10, -70 + Math.random() * 105);
    cg.userData.speed = 0.4 + Math.random() * 0.6;
    clouds.add(cg);
  }
  scene.add(clouds);

  // Shared Procedural & Official Logo Textures
  const grassTex = createGrassTexture();
  const stoneTex = createStoneTexture();
  const woodTex = createWoodTexture();
  const waterBump = createWaterBumpTexture();
  waterBump.repeat.set(18, 18);
  const waterColorTex = createWaterColorTexture();
  waterColorTex.repeat.set(22, 22);
  const flagTex = createFlagTexture();
  const gdgLogoTex = loadAssetTexture('gdg_logo');
  const devfestLogoTex = loadAssetTexture('devfest_logo');

  // Animated Realistic River
  const waterGeo = new THREE.PlaneGeometry(220, 220, 44, 44);
  const waterBaseY = new Float32Array(waterGeo.attributes.position.count);
  for (let i = 0; i < waterBaseY.length; i++) waterBaseY[i] = waterGeo.attributes.position.getZ(i);
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterColorTex,
    color: 0xffffff,
    roughness: 0.16,
    metalness: 0.22,
    bumpMap: waterBump,
    bumpScale: 0.22,
    transparent: true,
    opacity: 0.93,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.receiveShadow = true;
  scene.add(water);

  // Helper: Stylized Tree & Rock Builders
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6d4c3d, roughness: 0.9 });
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x3b8c3e, roughness: 0.85, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x4ca64f, roughness: 0.85, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x2e6f40, roughness: 0.85, flatShading: true }),
  ];
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x9e9589, roughness: 0.92, flatShading: true });

  function makeTree(scale = 1, kind = 0) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.22 * scale, 1.4 * scale, 7), trunkMat);
    trunk.position.y = 0.7 * scale;
    trunk.castShadow = true;
    g.add(trunk);
    if (kind === 0) {
      // Olive / leafy tree
      for (let i = 0; i < 3; i++) {
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry((0.75 - i * 0.14) * scale, 1), leafMats[i % 3]);
        crown.position.set((i - 1) * 0.25 * scale, (1.5 + i * 0.35) * scale, ((i % 2) - 0.5) * 0.2 * scale);
        crown.castShadow = true;
        g.add(crown);
      }
    } else {
      // Cypress / pine
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry((0.85 - i * 0.18) * scale, 1.1 * scale, 7), leafMats[(i + 1) % 3]);
        cone.position.y = (1.35 + i * 0.6) * scale;
        cone.castShadow = true;
        g.add(cone);
      }
    }
    return g;
  }

  function makeRock(s = 0.5) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
    m.scale.set(1.2, 0.75, 1.0);
    m.rotation.y = Math.random() * Math.PI;
    m.castShadow = m.receiveShadow = true;
    return m;
  }

  // Distant River Canyon Banks (left & right scenery)
  const valleyGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const bankCliff = new THREE.Mesh(
      new THREE.BoxGeometry(22, 4, 130),
      new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xd4be94, roughness: 0.92 })
    );
    bankCliff.position.set(side * 27, 0.4, -18);
    bankCliff.receiveShadow = true;
    valleyGroup.add(bankCliff);

    const bankGrass = new THREE.Mesh(
      new THREE.BoxGeometry(22.4, 0.4, 130.4),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.88 })
    );
    bankGrass.position.set(side * 27, 2.5, -18);
    bankGrass.receiveShadow = true;
    valleyGroup.add(bankGrass);

    for (let z = 14; z >= -60; z -= 8) {
      const t = makeTree(1.1 + (Math.abs(z) % 3) * 0.25, Math.abs(z) % 2);
      t.position.set(side * (18.5 + (Math.abs(z * 7) % 5)), 2.7, z);
      valleyGroup.add(t);
      const r = makeRock(0.7 + (Math.abs(z) % 3) * 0.25);
      r.position.set(side * 16.5, 0.2, z + 3);
      valleyGroup.add(r);
    }
  }
  scene.add(valleyGroup);

  // Official Logo Banner Helper (preserves aspect ratio, never distorts)
  function makeLogoSign(tex, width, height, bgColor = 0xffffff) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.25, height + 0.25, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.3 })
    );
    g.add(frame);
    const backing = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ color: bgColor })
    );
    backing.position.z = 0.08;
    g.add(backing);
    if (tex) {
      const logo = new THREE.Mesh(
        new THREE.PlaneGeometry(width * 0.88, height * 0.84),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true })
      );
      logo.position.z = 0.09;
      g.add(logo);
    }
    return g;
  }

  // Platforms, Islands, Bridges & University Campus
  const platGroup = new THREE.Group();
  scene.add(platGroup);
  const platMeshes = new Map();
  const bridgeGates = new Map();
  const foamRings = [];
  let flagMesh = null, flagBasePos = null;

  // Pickups, Obstacles & Victory Particles
  const pickupGroup = new THREE.Group();
  const obstacleGroup = new THREE.Group();
  const fxGroup = new THREE.Group();
  scene.add(pickupGroup, obstacleGroup, fxGroup);
  const pickupMeshes = new Map();
  const obstacleMeshes = new Map();
  const fxParticles = [];

  function tagPlat(obj, p) {
    obj.userData.plat = p;
    obj.traverse(c => { c.userData.plat = p; });
  }

  function buildPlatform(p) {
    const grp = new THREE.Group();
    grp.position.set(p.x, 0, p.z);

    if (p.kind === 'bank') {
      const depth = p.h + 2.2;
      const gTex = grassTex.clone(); gTex.needsUpdate = true; gTex.repeat.set(p.w / 4, p.d / 4);
      const sTex = stoneTex.clone(); sTex.needsUpdate = true; sTex.repeat.set(p.w / 3, 1);

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(p.w, depth - 0.24, p.d),
        new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.9 })
      );
      base.position.y = p.h - 0.24 - (depth - 0.24) / 2;
      base.castShadow = base.receiveShadow = true;

      const top = new THREE.Mesh(
        new THREE.BoxGeometry(p.w + 0.15, 0.26, p.d + 0.15),
        new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.88 })
      );
      top.position.y = p.h - 0.13;
      top.receiveShadow = true;
      grp.add(base, top);

      // Shoreline boulders & trees at edges (leaving central path clear)
      for (const side of [-1, 1]) {
        const tree = makeTree(1.05, side > 0 ? 0 : 1);
        tree.position.set(side * (p.w / 2 - 1.3), p.h, side > 0 ? 1.5 : -1.5);
        grp.add(tree);

        const rock = makeRock(0.55);
        rock.position.set(side * (p.w / 2 - 0.6), p.h + 0.15, -side * 2.2);
        grp.add(rock);
      }

      if (p.id === 'bankA') {
        // GDG on Campus – DevFest 2026 Side Totem Banners (keeps central view completely open!)
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.15 });
        for (const s of [-1, 1]) {
          const totem = new THREE.Group();
          totem.position.set(s * 3.8, p.h, -3.0);
          totem.rotation.y = s * -0.35;
          const pil = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.1, 0.32), pillarMat);
          pil.position.y = 1.55;
          pil.castShadow = true;
          const accent = new THREE.Mesh(
            new THREE.BoxGeometry(0.38, 0.16, 0.38),
            new THREE.MeshStandardMaterial({
              color: s < 0 ? 0x4285f4 : 0x34a853,
              emissive: s < 0 ? 0x1a56db : 0x15803d,
              emissiveIntensity: 0.45,
            })
          );
          accent.position.y = 3.1;
          const sign = makeLogoSign(s < 0 ? gdgLogoTex : devfestLogoTex, 1.9, 1.0, 0xffffff);
          sign.position.set(0, 2.35, 0.22);
          totem.add(pil, accent, sign);
          grp.add(totem);
        }
      }

      if (p.id === 'bankB') {
        // Futuristic Al-Aqsa University Campus behind bankB!
        const campus = buildUniversityCampus();
        campus.position.set(0, p.h, -9.5);
        grp.add(campus);
      }
    } else if (p.kind === 'bridge') {
      // Detailed Wooden + Futuristic Tech Bridge
      const wTex = woodTex.clone(); wTex.needsUpdate = true; wTex.repeat.set(1, p.d / 2);
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(p.w, 0.28, p.d),
        new THREE.MeshStandardMaterial({ map: wTex, roughness: 0.85 })
      );
      deck.position.y = p.h - 0.14;
      deck.castShadow = deck.receiveShadow = true;
      grp.add(deck);

      // Side rails, posts & GDG lanterns
      const beamMat = new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.85 });
      const railMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35 });
      for (const sx of [-1, 1]) {
        const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, p.d), beamMat);
        sideBeam.position.set(sx * (p.w / 2 - 0.06), p.h + 0.05, 0);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, p.d), railMat);
        rail.position.set(sx * (p.w / 2 - 0.06), p.h + 0.78, 0);
        grp.add(sideBeam, rail);

        const postCount = 4;
        for (let i = 0; i < postCount; i++) {
          const pz = -p.d / 2 + 0.35 + (i / (postCount - 1)) * (p.d - 0.7);
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), beamMat);
          post.position.set(sx * (p.w / 2 - 0.06), p.h + 0.42, pz);
          post.castShadow = true;
          grp.add(post);

          if (i === 0 || i === postCount - 1) {
            const col = GDG_COLORS[(i + (sx > 0 ? 1 : 0)) % 4];
            const lantern = new THREE.Mesh(
              new THREE.SphereGeometry(0.11, 10, 10),
              new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9 })
            );
            lantern.position.set(sx * (p.w / 2 - 0.06), p.h + 0.96, pz);
            grp.add(lantern);
          }
        }
      }
      // Support piers into the river
      for (const pz of [-p.d * 0.32, p.d * 0.32]) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, p.h + 1.8, 8),
          new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9 }));
        pier.position.set(0, (p.h - 1.8) / 2, pz);
        pier.castShadow = true;
        grp.add(pier);
      }

      // Locked Bridge Energy Gate
      const gate = new THREE.Mesh(
        new THREE.BoxGeometry(p.w, 1.5, 0.16),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.55 })
      );
      gate.position.set(0, p.h + 0.75, p.d / 2 - 0.15);
      gate.visible = Boolean(p.locked);
      grp.add(gate);
      bridgeGates.set(p, { gate, deck });
      if (p.locked) deck.material.opacity = 0.45, deck.material.transparent = true;
    } else {
      // Floating Island Platform
      const gTex = grassTex.clone(); gTex.needsUpdate = true; gTex.repeat.set(1.5, 1.5);
      const sTex = stoneTex.clone(); sTex.needsUpdate = true; sTex.repeat.set(2, 1);

      const topCap = new THREE.Mesh(
        new THREE.BoxGeometry(p.w, 0.28, p.d),
        new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.85 })
      );
      topCap.position.y = p.h - 0.14;
      topCap.castShadow = topCap.receiveShadow = true;

      const stoneRim = new THREE.Mesh(
        new THREE.BoxGeometry(p.w * 0.96, 0.55, p.d * 0.96),
        new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.92 })
      );
      stoneRim.position.y = p.h - 0.52;
      stoneRim.castShadow = stoneRim.receiveShadow = true;

      const underRock = new THREE.Mesh(
        new THREE.CylinderGeometry(Math.min(p.w, p.d) * 0.52, Math.min(p.w, p.d) * 0.28, p.h + 1.4, 7),
        new THREE.MeshStandardMaterial({ color: 0x7c7062, roughness: 0.95, flatShading: true })
      );
      underRock.position.y = (p.h - 1.4) / 2 - 0.25;
      underRock.castShadow = true;

      // Subtle glowing DevFest cyan tech trim
      const techTrim = new THREE.Mesh(
        new THREE.BoxGeometry(p.w * 0.99, 0.06, p.d * 0.99),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.7 })
      );
      techTrim.position.y = p.h - 0.29;

      // Corner pebble detail (kept out of center)
      const peb = makeRock(0.22);
      peb.position.set(p.w * 0.36, p.h + 0.06, -p.d * 0.36);

      if (p.checkpoint) {
        const cpPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.8, 8),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.6 }));
        cpPole.position.set(-p.w * 0.38, p.h + 0.9, -p.d * 0.38);
        const cpOrb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0x34a853, emissive: 0x22c55e, emissiveIntensity: 0.9 }));
        cpOrb.position.set(-p.w * 0.38, p.h + 1.9, -p.d * 0.38);
        grp.add(cpPole, cpOrb);
      }

      if (p.gateFor) {
        const qOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0),
          new THREE.MeshStandardMaterial({ color: 0xfbbc04, emissive: 0xf59e0b, emissiveIntensity: 0.85 }));
        qOrb.position.set(p.w * 0.36, p.h + 1.1, -p.d * 0.32);
        grp.add(qOrb);
      }

      // Animated water foam ring around the island
      const foam = new THREE.Mesh(
        new THREE.RingGeometry(Math.max(p.w, p.d) * 0.45, Math.max(p.w, p.d) * 0.58, 24),
        new THREE.MeshBasicMaterial({ color: 0xe0f7fa, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
      );
      foam.rotation.x = -Math.PI / 2;
      foam.position.y = 0.04;
      foamRings.push(foam);

      grp.add(topCap, stoneRim, underRock, techTrim, peb, foam);
    }

    tagPlat(grp, p);
    return grp;
  }

  function buildUniversityCampus() {
    const u = new THREE.Group();
    const limestoneMat = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.6 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xd4a64a, roughness: 0.3, metalness: 0.65 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45, roughness: 0.15, metalness: 0.4,
    });

    // Grand stepped plaza
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(24, 0.8, 16), limestoneMat);
    plaza.position.y = 0.4;
    plaza.receiveShadow = true;
    u.add(plaza);

    // Central Futuristic Al-Aqsa Building
    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(10, 6.5, 7), limestoneMat);
    mainHall.position.set(0, 4.0, 0);
    mainHall.castShadow = mainHall.receiveShadow = true;
    u.add(mainHall);

    // Glass Curtain Facade
    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.8, 0.25), glassMat);
    glassFront.position.set(0, 4.0, 3.55);
    u.add(glassFront);

    // Arched Entrance Portal
    const archFrame = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.26, 10, 20, Math.PI), trimMat);
    archFrame.position.set(0, 2.4, 3.65);
    u.add(archFrame);

    // Iconic Golden-Ribbed Futuristic Dome
    const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 1.2, 16), limestoneMat);
    domeBase.position.set(0, 7.8, 0);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.55, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), trimMat);
    dome.position.set(0, 8.3, 0);
    dome.castShadow = true;
    u.add(domeBase, dome);

    // Flanking Academic Wings
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(6.5, 4.6, 5.5), limestoneMat);
      wing.position.set(s * 8.4, 3.1, 0.8);
      wing.castShadow = wing.receiveShadow = true;
      const wingGlass = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.0, 0.2), glassMat);
      wingGlass.position.set(s * 8.4, 3.2, 3.6);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 5.8),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.3 }));
      canopy.position.set(s * 8.4, 5.5, 0.8);
      u.add(wing, wingGlass, canopy);

      // Courtyard trees
      const ct = makeTree(1.15, s > 0 ? 0 : 1);
      ct.position.set(s * 5.2, 0.8, 5.8);
      u.add(ct);
    }

    // Official DevFest & GDG Banners on the Campus Facade
    const uniDevfest = makeLogoSign(devfestLogoTex, 3.6, 1.7, 0xffffff);
    uniDevfest.position.set(0, 6.4, 3.75);
    const uniGdg = makeLogoSign(gdgLogoTex, 2.2, 1.2, 0xffffff);
    uniGdg.position.set(-8.4, 4.9, 3.75);
    const uniGdg2 = makeLogoSign(gdgLogoTex, 2.2, 1.2, 0xffffff);
    uniGdg2.position.set(8.4, 4.9, 3.75);
    u.add(uniDevfest, uniGdg, uniGdg2);

    // Waving Palestinian Flag atop the Central Spire
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 3.4, 10),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 })
    );
    pole.position.set(0, 10.7, 0);
    u.add(pole);

    const flagGeo = new THREE.PlaneGeometry(3.6, 2.1, 18, 10);
    // Shift geometry so x=0 is at the flagpole
    flagGeo.translate(1.8, 0, 0);
    flagBasePos = new Float32Array(flagGeo.attributes.position.array);
    flagMesh = new THREE.Mesh(
      flagGeo,
      new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.65 })
    );
    flagMesh.position.set(0, 11.2, 0);
    flagMesh.castShadow = true;
    u.add(flagMesh);

    return u;
  }

  function setPlatforms(platforms) {
    platGroup.clear();
    platMeshes.clear();
    bridgeGates.clear();
    foamRings.length = 0;
    flagMesh = null;
    for (const p of platforms) {
      const grp = buildPlatform(p);
      platGroup.add(grp);
      platMeshes.set(p, grp);
    }
  }

  function syncBridgeLocks(platforms) {
    for (const p of platforms) {
      const info = bridgeGates.get(p);
      if (!info) continue;
      info.gate.visible = Boolean(p.locked);
      info.deck.material.transparent = Boolean(p.locked);
      info.deck.material.opacity = p.locked ? 0.45 : 1.0;
    }
  }

  function setStageTheme(stage) {
    if (!stage) return;
    if (stage.skyColor) scene.background.setHex(stage.skyColor);
    if (stage.fogColor) scene.fog.color.setHex(stage.fogColor);
  }

  function setPickups(pickups) {
    pickupGroup.clear();
    pickupMeshes.clear();
    for (const pk of pickups) {
      const g = new THREE.Group();
      g.position.set(pk.x, pk.y, pk.z);
      if (pk.type === 'coin') {
        const coin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.32, 0.09, 16),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.4, metalness: 0.7, roughness: 0.25 })
        );
        coin.rotation.z = Math.PI / 2;
        g.add(coin);
      } else if (pk.type === 'star') {
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.36, 0),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.85, metalness: 0.4, roughness: 0.15 })
        );
        g.add(star);
      } else if (pk.type === 'shield') {
        const orb = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.35, 1),
          new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.75, transparent: true, opacity: 0.88 })
        );
        g.add(orb);
      } else if (pk.type === 'double') {
        const bolt = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.34, 0),
          new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0x9333ea, emissiveIntensity: 0.85, metalness: 0.3 })
        );
        bolt.scale.set(0.8, 1.35, 0.8);
        g.add(bolt);
      } else if (pk.type === 'chest') {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.5, 0.55),
          new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.75 })
        );
        box.position.y = 0.25;
        const trim = new THREE.Mesh(
          new THREE.BoxGeometry(0.79, 0.12, 0.59),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.25 })
        );
        trim.position.y = 0.45;
        const glow = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xfde047 })
        );
        glow.position.y = 0.65;
        g.add(box, trim, glow);
      }
      pickupGroup.add(g);
      pickupMeshes.set(pk, g);
    }
  }

  function setObstacles(obstacles) {
    obstacleGroup.clear();
    obstacleMeshes.clear();
    for (const o of obstacles) {
      const g = new THREE.Group();
      g.position.set(o.x, o.y, o.z);
      const core = new THREE.Mesh(
        new THREE.DodecahedronGeometry(o.r || 0.5, 0),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.65, roughness: 0.35 })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry((o.r || 0.5) * 1.15, 0.06, 8, 18),
        new THREE.MeshBasicMaterial({ color: 0xfca5a5 })
      );
      ring.rotation.x = Math.PI / 2;
      g.add(core, ring);
      obstacleGroup.add(g);
      obstacleMeshes.set(o, g);
    }
  }

  function launchVictoryEffects(centerZ = -40) {
    for (let b = 0; b < 5; b++) {
      const ox = (Math.random() - 0.5) * 16;
      const oy = 7 + Math.random() * 6;
      const oz = centerZ - 4 + (Math.random() - 0.5) * 10;
      const col = GDG_COLORS[b % 4];
      for (let i = 0; i < 22; i++) {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 6, 6),
          new THREE.MeshBasicMaterial({ color: col })
        );
        m.position.set(ox, oy, oz);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const spd = 4 + Math.random() * 5;
        fxGroup.add(m);
        fxParticles.push({
          mesh: m,
          vx: Math.sin(phi) * Math.cos(theta) * spd,
          vy: Math.cos(phi) * spd + 2,
          vz: Math.sin(phi) * Math.sin(theta) * spd,
          life: 2.2 + Math.random() * 0.8,
        });
      }
    }
  }

  function syncPlatform(p) {
    const grp = platMeshes.get(p);
    if (grp) grp.position.set(p.x, 0, p.z);
  }

  function syncCrumblyPlatforms(platforms, timeSec) {
    for (const p of platforms) {
      if (!p.crumbly) continue;
      const grp = platMeshes.get(p);
      if (!grp) continue;
      if (p.locked) {
        grp.position.set(p.x, -1.6, p.z);
      } else if (p.crumbling) {
        grp.position.set(p.x + Math.sin(timeSec * 45) * 0.08, 0, p.z);
      } else {
        grp.position.set(p.x, 0, p.z);
      }
    }
  }

  function highlightPlatform(p, on) {
    const grp = platMeshes.get(p);
    if (!grp) return;
    grp.traverse(o => {
      if (o.isMesh && o.material && o.material.emissive) {
        if (!o.userData.baseEmissive) o.userData.baseEmissive = o.material.emissive.getHex();
        o.material.emissive.setHex(on ? 0x2563eb : o.userData.baseEmissive);
      }
    });
  }

  // Ambient River Life: Cruising Boats & Jumping Fish (purely visual, outside platform path)
  const riverLifeGroup = new THREE.Group();
  scene.add(riverLifeGroup);
  const riverBoats = [];
  const riverFish = [];

  function makeBoat(zStart, xPos, dir) {
    const bg = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.4, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.85 })
    );
    hull.castShadow = true;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.35, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
    );
    cabin.position.set(0, 0.35, -0.2);
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: dir > 0 ? 0xfbbc04 : 0x38bdf8 })
    );
    lamp.position.set(0, 0.55, 0.9);
    bg.add(hull, cabin, lamp);
    bg.position.set(xPos, 0.08, zStart);
    bg.rotation.y = dir > 0 ? 0 : Math.PI;
    riverLifeGroup.add(bg);
    riverBoats.push({ mesh: bg, x: xPos, dir, speed: 1.6 + Math.random() * 0.6, phase: Math.random() * 6 });
  }
  makeBoat(4, -10.5, -1);
  makeBoat(-18, 10.5, 1);
  makeBoat(-30, -11.5, -1);

  const fishMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3, metalness: 0.25 });
  for (let i = 0; i < 6; i++) {
    const fg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 6), fishMat);
    body.rotation.x = Math.PI / 2;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 4), fishMat);
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -0.28;
    fg.add(body, tail);
    const side = i % 2 === 0 ? -1 : 1;
    const fx = side * (6.2 + (i % 3) * 2.2);
    const fz = 2 - i * 6.5;
    fg.position.set(fx, -0.6, fz);
    riverLifeGroup.add(fg);
    riverFish.push({ mesh: fg, x: fx, z: fz, period: 3.4 + (i % 3) * 0.9, offset: i * 1.1 });
  }

  // Articulated 3D Adventurer Player + Shield Bubble
  const adventurer = createAdventurer();
  const player = adventurer.root;
  const shieldBubble = new THREE.Mesh(
    new THREE.SphereGeometry(0.88, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.28, wireframe: true })
  );
  shieldBubble.position.y = 0.95;
  shieldBubble.visible = false;
  player.add(shieldBubble);
  scene.add(player);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 })
  );
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  function resize() {
    const w = root.clientWidth || 720, h = root.clientHeight || 1280;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  function spawnSplash(x, y, z) {
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 6, 6),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xe0f7fa : 0x38bdf8 })
      );
      m.position.set(x, y, z);
      const a = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 2.8;
      fxGroup.add(m);
      fxParticles.push({
        mesh: m,
        vx: Math.cos(a) * spd,
        vy: 3.5 + Math.random() * 3.5,
        vz: Math.sin(a) * spd,
        life: 0.75 + Math.random() * 0.35,
      });
    }
  }

  function spawnDust(x, y, z) {
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 5, 5),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.75 })
      );
      m.position.set(x + (Math.random() - 0.5) * 0.3, y + 0.08, z + (Math.random() - 0.5) * 0.3);
      const a = Math.random() * Math.PI * 2;
      fxGroup.add(m);
      fxParticles.push({
        mesh: m,
        vx: Math.cos(a) * 1.4,
        vy: 0.8 + Math.random() * 0.8,
        vz: Math.sin(a) * 1.4,
        life: 0.4 + Math.random() * 0.2,
      });
    }
  }

  return {
    renderer, scene, camera, player, shadow, platGroup, platMeshes, water,
    setPlatforms, syncPlatform, syncCrumblyPlatforms, highlightPlatform, syncBridgeLocks,
    setStageTheme, setPickups, setObstacles, launchVictoryEffects,
    spawnSplash, spawnDust,
    setShield(on) { shieldBubble.visible = Boolean(on); },
    setPlayerSkin(colors) { adventurer.setSkin(colors); },
    animatePlayer(state, dt) { adventurer.update(state, dt); },
    syncPickups(pickups, dt) {
      for (const pk of pickups) {
        const m = pickupMeshes.get(pk);
        if (!m) continue;
        m.visible = !pk.collected;
        if (m.visible && pk.type !== 'chest') {
          m.rotation.y += dt * 2.5;
          m.position.y = pk.y + Math.sin(t * 3 + pk.z) * 0.12;
        }
      }
    },
    syncObstacles(obstacles, dt) {
      for (const o of obstacles) {
        const m = obstacleMeshes.get(o);
        if (!m) continue;
        m.position.set(o.x, o.y, o.z);
        m.rotation.y += dt * 4;
      }
    },
    render(dt) {
      t += dt;
      // Scroll water bump & flow streaks + gentle wave vertices
      waterBump.offset.y = -t * 0.16;
      waterBump.offset.x = Math.sin(t * 0.3) * 0.04;
      waterColorTex.offset.y = -t * 0.22;
      const wPos = waterGeo.attributes.position;
      for (let i = 0; i < wPos.count; i++) {
        const x = wPos.getX(i), y = wPos.getY(i);
        wPos.setZ(i, waterBaseY[i] + Math.sin(x * 0.35 + t * 2.2) * 0.08 + Math.cos(y * 0.3 - t * 2.6) * 0.08);
      }
      wPos.needsUpdate = true;
      waterGeo.computeVertexNormals();

      // Pulse island foam rings
      for (let i = 0; i < foamRings.length; i++) {
        const s = 1 + Math.sin(t * 2.4 + i) * 0.06;
        foamRings[i].scale.set(s, s, 1);
      }

      // Wave Palestinian flag cloth
      if (flagMesh && flagBasePos) {
        const fPos = flagMesh.geometry.attributes.position;
        for (let i = 0; i < fPos.count; i++) {
          const bx = flagBasePos[i * 3];
          const by = flagBasePos[i * 3 + 1];
          const factor = bx / 3.2; // 0 at pole, 1 at tip
          const wave = Math.sin(bx * 2.4 - t * 6.5) * 0.24 * factor + Math.cos(by * 2.0 - t * 4.0) * 0.06 * factor;
          fPos.setZ(i, wave);
        }
        fPos.needsUpdate = true;
        flagMesh.geometry.computeVertexNormals();
      }

      // Drift clouds
      for (const c of clouds.children) {
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 55) c.position.x = -55;
      }

      // Ambient river boats & jumping fish
      for (const b of riverBoats) {
        b.mesh.position.z += b.dir * b.speed * dt;
        b.mesh.position.y = 0.08 + Math.sin(t * 2.5 + b.phase) * 0.06;
        b.mesh.rotation.z = Math.sin(t * 2.0 + b.phase) * 0.05;
        if (b.dir < 0 && b.mesh.position.z < -42) b.mesh.position.z = 14;
        if (b.dir > 0 && b.mesh.position.z > 14) b.mesh.position.z = -42;
      }
      for (const f of riverFish) {
        const cyc = (t + f.offset) % f.period;
        if (cyc < 1.1) {
          const u = cyc / 1.1; // 0..1 jump arc
          f.mesh.visible = true;
          f.mesh.position.y = -0.3 + Math.sin(u * Math.PI) * 1.65;
          f.mesh.position.x = f.x + (u - 0.5) * 1.2;
          f.mesh.rotation.x = (0.5 - u) * 1.4;
        } else {
          f.mesh.visible = false;
        }
      }

      // Victory fireworks & confetti particles
      for (let i = fxParticles.length - 1; i >= 0; i--) {
        const fp = fxParticles[i];
        fp.life -= dt;
        if (fp.life <= 0) {
          fxGroup.remove(fp.mesh);
          fxParticles.splice(i, 1);
          continue;
        }
        fp.vy -= 9.8 * dt;
        fp.mesh.position.x += fp.vx * dt;
        fp.mesh.position.y += fp.vy * dt;
        fp.mesh.position.z += fp.vz * dt;
        fp.mesh.scale.setScalar(Math.max(0.1, fp.life / 2.5));
      }

      renderer.render(scene, camera);
    },
    destroy() {
      window.removeEventListener('resize', resize);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

import * as THREE from 'three';

export type ProceduralJewelleryPreset =
  | 'platinum-flush-band'
  | 'oval-gold-halo'
  | 'bridal-pear-necklace'
  | 'five-petal-pendant'
  | 'tennis-bracelet';

export interface ProceduralMaterialSet {
  diamond: THREE.Material;
  gold: THREE.Material;
  platinum: THREE.Material;
  brushedPlatinum?: THREE.Material;
}

export const PROCEDURAL_PREFIX = 'procedural://';

export function isProceduralModelUrl(url: string | undefined): url is string {
  return Boolean(url && url.startsWith(PROCEDURAL_PREFIX));
}

export function getProceduralPreset(url: string): ProceduralJewelleryPreset | null {
  if (!isProceduralModelUrl(url)) return null;
  return url.slice(PROCEDURAL_PREFIX.length) as ProceduralJewelleryPreset;
}

function createBrilliantCutGeometry(radius: number, depth: number, radialSegments = 16): THREE.BufferGeometry {
  const crownH = depth * 0.34;
  const girdleH = depth * 0.08;
  const pavH = depth * 0.58;
  const tableR = radius * 0.58;

  // Profile rotated around Y: bottom culet -> girdle -> crown table
  const points = [
    new THREE.Vector2(0, -pavH),
    new THREE.Vector2(radius * 0.52, -pavH * 0.55),
    new THREE.Vector2(radius, -girdleH * 0.5),
    new THREE.Vector2(radius, girdleH * 0.5),
    new THREE.Vector2(radius * 0.82, crownH * 0.55),
    new THREE.Vector2(tableR, crownH),
    new THREE.Vector2(0, crownH),
  ];
  const geom = new THREE.LatheGeometry(points, radialSegments);
  return geom;
}

function addProngSetRoundStone(
  parent: THREE.Object3D,
  pos: THREE.Vector3,
  radius: number,
  matDiamond: THREE.Material,
  matMetal: THREE.Material,
  prongCount = 4,
  namePrefix = 'Stone'
) {
  const stoneGeo = createBrilliantCutGeometry(radius, radius * 1.28, 12);
  const stone = new THREE.Mesh(stoneGeo, matDiamond);
  stone.name = `${namePrefix}_Diamond`;
  stone.position.copy(pos);
  parent.add(stone);

  for (let i = 0; i < prongCount; i++) {
    const a = (i / prongCount) * Math.PI * 2 + Math.PI / prongCount;
    const beadGeo = new THREE.SphereGeometry(radius * 0.24, 10, 8);
    const bead = new THREE.Mesh(beadGeo, matMetal);
    bead.name = `${namePrefix}_Prong`;
    bead.position.set(
      pos.x + Math.cos(a) * radius * 0.96,
      pos.y + radius * 0.16,
      pos.z + Math.sin(a) * radius * 0.96
    );
    parent.add(bead);
  }
}

function buildPlatinumFlushBand(mats: ProceduralMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'BrushedPlatinumSolitaireBand';

  // Comfort-court 5mm band profile centered at (0, 0, 0), bore oriented along Z
  const innerR = 0.935;
  const outerR = 1.095;
  const halfW = 0.26;
  const courtProfile = [
    new THREE.Vector2(innerR + 0.015, -halfW),
    new THREE.Vector2(innerR, -halfW * 0.45),
    new THREE.Vector2(innerR, halfW * 0.45),
    new THREE.Vector2(innerR + 0.015, halfW),
    new THREE.Vector2(outerR - 0.025, halfW),
    new THREE.Vector2(outerR, halfW * 0.72),
    new THREE.Vector2(outerR, -halfW * 0.72),
    new THREE.Vector2(outerR - 0.025, -halfW),
    new THREE.Vector2(innerR + 0.015, -halfW),
  ];

  const bandGeo = new THREE.LatheGeometry(courtProfile, 72);
  bandGeo.rotateX(Math.PI / 2);
  const bandMat = mats.brushedPlatinum ?? mats.platinum;
  const bandMesh = new THREE.Mesh(bandGeo, bandMat);
  bandMesh.name = 'BrushedPlatinumBandBody';
  group.add(bandMesh);

  // Crisp mirror-polished inner bevel & bezel lip around top flush diamond (+Y)
  const bezelGeo = new THREE.TorusGeometry(0.118, 0.022, 16, 40);
  bezelGeo.rotateX(Math.PI / 2);
  const bezel = new THREE.Mesh(bezelGeo, mats.platinum);
  bezel.name = 'FlushBezelCollar';
  bezel.position.set(0, outerR - 0.008, 0);
  group.add(bezel);

  const stoneGeo = createBrilliantCutGeometry(0.105, 0.12, 16);
  const stone = new THREE.Mesh(stoneGeo, mats.diamond);
  stone.name = 'FlushRoundDiamond';
  stone.position.set(0, outerR - 0.012, 0);
  group.add(stone);

  return group;
}

function buildOvalGoldHaloRing(mats: ProceduralMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'CelestialOvalHaloRing';

  // Slender cathedral 18K gold shank (center 0,0,0, bore along Z)
  const shankRadius = 0.99;
  const shankGeo = new THREE.TorusGeometry(shankRadius, 0.072, 24, 72);
  const shank = new THREE.Mesh(shankGeo, mats.gold);
  shank.name = 'GoldCathedralShank';
  group.add(shank);

  // Under-gallery bridge at +Y
  const galleryY = shankRadius + 0.14;
  const haloCollarGeo = new THREE.TorusGeometry(0.42, 0.032, 16, 48);
  haloCollarGeo.rotateX(Math.PI / 2);
  haloCollarGeo.scale(0.84, 1, 1.18);
  const haloCollar = new THREE.Mesh(haloCollarGeo, mats.gold);
  haloCollar.name = 'OvalHaloBasket';
  haloCollar.position.set(0, galleryY - 0.03, 0);
  group.add(haloCollar);

  // Center oval brilliant diamond (+Y normal, elongated along Z)
  const centerStoneGeo = createBrilliantCutGeometry(0.32, 0.34, 18);
  centerStoneGeo.scale(0.82, 1.0, 1.24);
  const centerStone = new THREE.Mesh(centerStoneGeo, mats.diamond);
  centerStone.name = 'OvalCenterDiamond';
  centerStone.position.set(0, galleryY + 0.04, 0);
  group.add(centerStone);

  // Four tapered claw prongs around oval compass diagonals
  for (const [px, pz] of [
    [-0.21, -0.3],
    [0.21, -0.3],
    [-0.21, 0.3],
    [0.21, 0.3],
  ]) {
    const prongGeo = new THREE.CylinderGeometry(0.018, 0.025, 0.2, 10);
    const prong = new THREE.Mesh(prongGeo, mats.gold);
    prong.name = 'OvalClawProng';
    prong.position.set(px, galleryY + 0.01, pz);
    group.add(prong);
  }

  // Scalloped oval halo melee diamonds (20 stones)
  const haloCount = 20;
  for (let i = 0; i < haloCount; i++) {
    const t = (i / haloCount) * Math.PI * 2;
    const x = Math.cos(t) * 0.35;
    const z = Math.sin(t) * 0.49;
    addProngSetRoundStone(
      group,
      new THREE.Vector3(x, galleryY - 0.01, z),
      0.046,
      mats.diamond,
      mats.gold,
      2,
      `HaloMelee_${i}`
    );
  }

  // Dual shoulder pavé stones curving smoothly along shank (+/- X arc)
  for (const dir of [-1, 1]) {
    for (let s = 1; s <= 7; s++) {
      const ang = Math.PI / 2 - dir * (0.28 + s * 0.145);
      const x = Math.cos(ang) * (shankRadius + 0.068);
      const y = Math.sin(ang) * (shankRadius + 0.068);
      const pStone = new THREE.Mesh(createBrilliantCutGeometry(0.036, 0.04, 10), mats.diamond);
      pStone.name = `ShoulderPave_${dir}_${s}`;
      pStone.position.set(x, y, 0);
      pStone.rotation.z = ang - Math.PI / 2;
      group.add(pStone);
    }
  }

  return group;
}

function buildTennisBracelet(mats: ProceduralMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ClassicDiamondTennisBracelet';

  // Articulated wrist loop (centered at 0,0,0, bore along Z for clean wrist placement)
  const count = 38;
  const rx = 1.06;
  const ry = 0.76;
  for (let i = 0; i < count; i++) {
    // Place clasp at underside (-Y, -PI/2) so continuous brilliant stones face the viewer across +Y
    const t = (i / count) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(t) * rx;
    const y = Math.sin(t) * ry;
    const radialOut = new THREE.Vector3(x / rx, y / ry, 0).normalize();

    if (i === 0) {
      // Low-profile box clasp + twin safety latch opposite center span
      const claspGeo = new THREE.BoxGeometry(0.11, 0.24, 0.16);
      const clasp = new THREE.Mesh(claspGeo, mats.platinum);
      clasp.name = 'BoxSafetyClasp';
      clasp.position.set(x, y, 0);
      clasp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), radialOut);
      group.add(clasp);
      continue;
    }

    const linkGroup = new THREE.Group();
    linkGroup.position.set(x, y, 0);
    linkGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), radialOut);

    const basketGeo = new THREE.CylinderGeometry(0.072, 0.062, 0.065, 10);
    const basket = new THREE.Mesh(basketGeo, mats.platinum);
    basket.name = `TennisBasket_${i}`;
    linkGroup.add(basket);

    addProngSetRoundStone(
      linkGroup,
      new THREE.Vector3(0, 0.042, 0),
      0.066,
      mats.diamond,
      mats.platinum,
      4,
      `TennisStone_${i}`
    );
    group.add(linkGroup);
  }

  return group;
}

function buildBridalPearNecklace(mats: ProceduralMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'BridalPearDropNecklace';

  // Draped parabolic collarbone arc curving gently toward -Y apex & receding along -Z
  const pairs = 15;
  for (let i = -pairs; i <= pairs; i++) {
    const u = i / pairs;
    const x = u * 1.18;
    const y = 0.45 * u * u - 0.15;
    const z = -0.35 * u * u;

    // Alternating marquise vine leaf pair facing symmetrically toward center rosette
    const scaleFactor = 1.0 - Math.abs(u) * 0.42;
    const linkGeo = new THREE.CylinderGeometry(0.036 * scaleFactor, 0.036 * scaleFactor, 0.028, 8);
    linkGeo.rotateX(Math.PI / 2);
    const mount = new THREE.Mesh(linkGeo, mats.platinum);
    mount.position.set(x, y, z);
    group.add(mount);

    const diamond = new THREE.Mesh(
      createBrilliantCutGeometry(0.042 * scaleFactor, 0.048 * scaleFactor, 12),
      mats.diamond
    );
    diamond.rotation.x = Math.PI / 2;
    diamond.position.set(x, y, z + 0.014);
    if (i !== 0) {
      diamond.scale.set(0.68, 1, 1.35);
      diamond.rotation.z = u * -0.55;
    }
    diamond.name = `CollarLeaf_${i}`;
    group.add(diamond);

    if (i !== 0 && Math.abs(i) <= 10) {
      const subLeaf = new THREE.Mesh(
        createBrilliantCutGeometry(0.03 * scaleFactor, 0.036 * scaleFactor, 10),
        mats.diamond
      );
      subLeaf.rotation.x = Math.PI / 2;
      subLeaf.scale.set(0.65, 1, 1.38);
      subLeaf.rotation.z = u * 0.72;
      subLeaf.position.set(x + Math.sign(u) * 0.035, y - 0.055, z + 0.012);
      subLeaf.name = `InnerVine_${i}`;
      group.add(subLeaf);
    }
  }

  // Central floral rosette at collar apex (0, -0.22, 0.02)
  for (let k = 0; k < 7; k++) {
    const a = k === 0 ? 0 : ((k - 1) / 6) * Math.PI * 2;
    const r = k === 0 ? 0 : 0.072;
    const roDiamond = new THREE.Mesh(createBrilliantCutGeometry(0.036, 0.044, 12), mats.diamond);
    roDiamond.rotation.x = Math.PI / 2;
    roDiamond.position.set(Math.cos(a) * r, -0.22 + Math.sin(a) * r, 0.028);
    roDiamond.name = `Rosette_${k}`;
    group.add(roDiamond);
  }

  // Suspended Pear-Cut Solitaire Teardrop below rosette
  const dropY = -0.44;
  const pearDropGeo = createBrilliantCutGeometry(0.115, 0.14, 16);
  pearDropGeo.scale(0.84, 1.0, 1.38);
  const pearDrop = new THREE.Mesh(pearDropGeo, mats.diamond);
  pearDrop.rotation.x = Math.PI / 2;
  pearDrop.position.set(0, dropY, 0.03);
  pearDrop.name = 'BridalPearSolitaireDrop';
  group.add(pearDrop);

  const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.015, 12, 32), mats.platinum);
  basketRim.scale.set(0.85, 1.35, 1);
  basketRim.position.set(0, dropY, 0.01);
  basketRim.name = 'PearDropCollarRim';
  group.add(basketRim);

  return group;
}

function buildFivePetalPendant(mats: ProceduralMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'FivePetalFloralPendant';

  // Slender 18K yellow gold neck chain V-drape behind bail
  const chainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.05, 0.92, -0.28),
    new THREE.Vector3(-0.42, 0.35, -0.05),
    new THREE.Vector3(0, 0.18, 0),
    new THREE.Vector3(0.42, 0.35, -0.05),
    new THREE.Vector3(1.05, 0.92, -0.28),
  ]);
  const chainGeo = new THREE.TubeGeometry(chainCurve, 48, 0.018, 10, false);
  const chain = new THREE.Mesh(chainGeo, mats.gold);
  chain.name = 'GoldBoxChain';
  group.add(chain);

  // Pendant bail at top
  const bailGeo = new THREE.TorusGeometry(0.052, 0.016, 12, 24);
  const bail = new THREE.Mesh(bailGeo, mats.gold);
  bail.position.set(0, 0.16, 0);
  bail.rotation.y = Math.PI / 2;
  bail.name = 'PendantBail';
  group.add(bail);

  // Sculpted 5-petal open gold botanical motif + inner diamond accents
  const blossomCenterY = -0.14;
  const centerCluster = new THREE.Mesh(createBrilliantCutGeometry(0.058, 0.068, 14), mats.diamond);
  centerCluster.rotation.x = Math.PI / 2;
  centerCluster.position.set(0, blossomCenterY, 0.02);
  centerCluster.name = 'CenterFlowerDiamond';
  group.add(centerCluster);

  for (let p = 0; p < 5; p++) {
    const theta = (p / 5) * Math.PI * 2 + Math.PI / 2;
    const cx = Math.cos(theta) * 0.175;
    const cy = blossomCenterY + Math.sin(theta) * 0.175;

    const petalGroup = new THREE.Group();
    petalGroup.position.set(cx, cy, 0.01);
    petalGroup.rotation.z = theta - Math.PI / 2;

    const rimGeo = new THREE.TorusGeometry(0.11, 0.022, 12, 32);
    rimGeo.scale(0.68, 1.25, 1);
    const petalRim = new THREE.Mesh(rimGeo, mats.gold);
    petalRim.name = `GoldPetalRim_${p}`;
    petalGroup.add(petalRim);

    for (const [lx, ly, r] of [
      [0, 0.075, 0.028],
      [-0.036, 0.01, 0.025],
      [0.036, 0.01, 0.025],
      [0, -0.055, 0.024],
    ]) {
      const pStone = new THREE.Mesh(createBrilliantCutGeometry(r, r * 1.2, 10), mats.diamond);
      pStone.rotation.x = Math.PI / 2;
      pStone.position.set(lx, ly, 0.016);
      pStone.name = `PetalStone_${p}`;
      petalGroup.add(pStone);
    }

    group.add(petalGroup);
  }

  // Dangling Pear Diamond Drop at base
  const drop = new THREE.Mesh(createBrilliantCutGeometry(0.078, 0.095, 14), mats.diamond);
  drop.rotation.x = Math.PI / 2;
  drop.scale.set(0.84, 1, 1.38);
  drop.position.set(0, -0.52, 0.022);
  drop.name = 'PendantPearDrop';
  group.add(drop);

  const dropCollar = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 12, 24), mats.gold);
  dropCollar.scale.set(0.86, 1.38, 1);
  dropCollar.position.set(0, -0.52, 0.008);
  group.add(dropCollar);

  return group;
}

export function createProceduralJewelleryGroup(
  preset: ProceduralJewelleryPreset,
  mats: ProceduralMaterialSet
): THREE.Group {
  switch (preset) {
    case 'platinum-flush-band':
      return buildPlatinumFlushBand(mats);
    case 'oval-gold-halo':
      return buildOvalGoldHaloRing(mats);
    case 'tennis-bracelet':
      return buildTennisBracelet(mats);
    case 'bridal-pear-necklace':
      return buildBridalPearNecklace(mats);
    case 'five-petal-pendant':
      return buildFivePetalPendant(mats);
  }
}

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

/**
 * Physical proportions anchored to GLB band outer diameter (~2.07 world units ≈ 22 mm):
 * - Outer diameter: 5.08 units (2.45x band diameter ≈ 54 mm)
 * - Closed height: 3.58 units (≈ 38 mm)
 * - Base height: 2.07 units (≈ 22 mm), seam at Y = +0.28
 * - Box inner opening: 4.14 units across (≈ 44 mm)
 * - Open lid angle: -104 deg cleanly around rear hinge
 */
export const GIFT_BOX_OUTER_DIAMETER = 5.08;
export const GIFT_BOX_OUTER_RADIUS = GIFT_BOX_OUTER_DIAMETER * 0.5;
export const GIFT_BOX_OPENING_RADIUS = 2.06;
export const GIFT_BOX_BOTTOM_Y = -1.79;
export const GIFT_BOX_PARTING_Y = 0.28;
export const GIFT_BOX_TOP_Y = 1.79;
export const GIFT_BOX_HINGE_Z = -2.47;
export const GIFT_BOX_LID_OPEN_RAD = -(104 * Math.PI) / 180;

/** Seated ring placement inside the convex twin velvet cushions */
export const RING_SEATED_LOCAL_POS = new THREE.Vector3(0, -0.24, 0.0);
export const RING_SEATED_LOCAL_ROT_X = 0.16;

export interface HeroGiftBoxAnimState {
  boxVisible: boolean;
  boxOpacity: number;
  boxOffsetY: number;
  lidCloseT: number;
  ribbonWrapT: number;
  bowFormT: number;
  bowTightenT: number;
}

export interface HeroGiftBoxRig {
  update: (anim: HeroGiftBoxAnimState) => void;
}

/**
 * Tight directional microfiber pile height + tangent-space normal map.
 * Lathe & Torus UVs map circumferentially (U) and meridionally (V), so streaking grain along U
 * aligns velvet sheen smoothly around the rounded box shoulder, lip collar, and domed lid.
 */
function createVelvetFabricTextures(): {
  bumpMap: THREE.CanvasTexture | null;
  normalMap: THREE.CanvasTexture | null;
} {
  if (typeof document === 'undefined') return { bumpMap: null, normalMap: null };

  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d');

  if (!bCtx || !nCtx) return { bumpMap: null, normalMap: null };

  const bImg = bCtx.createImageData(size, size);
  const bData = bImg.data;
  const heights = new Float32Array(size * size);

  let seed = 48271;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Directional brushed pile: fine stipple blended with soft horizontal pile streaks
  for (let y = 0; y < size; y++) {
    let rowStreak = rand();
    for (let x = 0; x < size; x++) {
      rowStreak = rowStreak * 0.62 + rand() * 0.38;
      const micro = rand();
      const h = 0.55 * rowStreak + 0.45 * micro;
      heights[y * size + x] = h;
      const byte = Math.floor(h * 255);
      const idx = (y * size + x) * 4;
      bData[idx] = byte;
      bData[idx + 1] = byte;
      bData[idx + 2] = byte;
      bData[idx + 3] = 255;
    }
  }
  bCtx.putImageData(bImg, 0, 0);

  const nImg = nCtx.createImageData(size, size);
  const nData = nImg.data;
  const strength = 1.65;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const len = Math.sqrt(dx * dx + dy * dy + 1);
      const nx = -dx / len;
      const ny = -dy / len;
      const nz = 1 / len;
      const idx = (y * size + x) * 4;
      nData[idx] = Math.floor((nx * 0.5 + 0.5) * 255);
      nData[idx + 1] = Math.floor((ny * 0.5 + 0.5) * 255);
      nData[idx + 2] = Math.floor((nz * 0.5 + 0.5) * 255);
      nData[idx + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(20, 12);
  bumpMap.needsUpdate = true;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(20, 12);
  normalMap.needsUpdate = true;

  return { bumpMap, normalMap };
}

/** Shared outer meridian curve (bottom foot -> rounded shoulder -> parting seam -> domed lid apex) */
function sampleClosedOuterMeridian(): Array<{ r: number; y: number; nr: number; ny: number }> {
  const pts: Array<{ r: number; y: number; nr: number; ny: number }> = [];
  const R = GIFT_BOX_OUTER_RADIUS; // 2.54

  // 1. Flat circular bottom foot: r = 0 -> 1.48, y = -1.79
  for (let i = 0; i <= 5; i++) {
    pts.push({ r: (i / 5) * 1.48, y: GIFT_BOX_BOTTOM_Y, nr: 0, ny: -1 });
  }

  // 2. Generous softly rounded bottom shoulder (macaron bowl silhouette)
  const shoulderArc = new THREE.CubicBezierCurve(
    new THREE.Vector2(1.48, GIFT_BOX_BOTTOM_Y),
    new THREE.Vector2(2.08, GIFT_BOX_BOTTOM_Y),
    new THREE.Vector2(R, -1.42),
    new THREE.Vector2(R, -0.78)
  );
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    const p = shoulderArc.getPoint(t);
    const tan = shoulderArc.getTangent(t).normalize();
    pts.push({ r: p.x, y: p.y, nr: tan.y, ny: -tan.x });
  }

  // 3. Lower base outer curve approaching parting seam (+0.28)
  const lowerWall = new THREE.CubicBezierCurve(
    new THREE.Vector2(R, -0.78),
    new THREE.Vector2(R, -0.25),
    new THREE.Vector2(2.50, 0.08),
    new THREE.Vector2(2.43, GIFT_BOX_PARTING_Y - 0.015)
  );
  for (let i = 1; i <= 7; i++) {
    const t = i / 7;
    const p = lowerWall.getPoint(t);
    const tan = lowerWall.getTangent(t).normalize();
    pts.push({ r: p.x, y: p.y, nr: tan.y, ny: -tan.x });
  }

  // 4. Thin chamfered parting seam notch
  pts.push({ r: 2.38, y: GIFT_BOX_PARTING_Y, nr: 1, ny: 0 });
  pts.push({ r: 2.43, y: GIFT_BOX_PARTING_Y + 0.015, nr: 0.9, ny: 0.4 });

  // 5. Upper lid rounded shoulder -> shallow domed roof up to r = 0, y = +1.79
  const lidDome = new THREE.CubicBezierCurve(
    new THREE.Vector2(2.43, GIFT_BOX_PARTING_Y + 0.015),
    new THREE.Vector2(R + 0.04, 0.72),
    new THREE.Vector2(2.12, 1.56),
    new THREE.Vector2(1.18, GIFT_BOX_TOP_Y - 0.08)
  );
  for (let i = 1; i <= 11; i++) {
    const t = i / 11;
    const p = lidDome.getPoint(t);
    const tan = lidDome.getTangent(t).normalize();
    pts.push({ r: p.x, y: p.y, nr: tan.y, ny: -tan.x });
  }

  const domeCrown = new THREE.CubicBezierCurve(
    new THREE.Vector2(1.18, GIFT_BOX_TOP_Y - 0.08),
    new THREE.Vector2(0.76, GIFT_BOX_TOP_Y),
    new THREE.Vector2(0.35, GIFT_BOX_TOP_Y),
    new THREE.Vector2(0.0, GIFT_BOX_TOP_Y)
  );
  for (let i = 1; i <= 6; i++) {
    const t = i / 6;
    const p = domeCrown.getPoint(t);
    const tan = domeCrown.getTangent(t).normalize();
    pts.push({ r: p.x, y: p.y, nr: tan.y, ny: -tan.x });
  }

  return pts;
}

/** Builds outer lower base + inner cavity bowl via LatheGeometry */
function buildCircularBaseGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const full = sampleClosedOuterMeridian();

  // Keep points cleanly from bottom center up to parting lip (index 22 -> r=2.43, y=+0.265)
  for (let i = 0; i <= 22; i++) {
    pts.push(new THREE.Vector2(full[i].r, full[i].y));
  }

  // Seam lip ledge & interior circular cavity wall down into cushion housing
  pts.push(new THREE.Vector2(2.26, GIFT_BOX_PARTING_Y));
  pts.push(new THREE.Vector2(GIFT_BOX_OPENING_RADIUS, GIFT_BOX_PARTING_Y - 0.04));
  pts.push(new THREE.Vector2(2.00, 0.14));
  pts.push(new THREE.Vector2(1.94, -1.46));
  pts.push(new THREE.Vector2(0.0, -1.46));

  const geo = new THREE.LatheGeometry(pts, 72);
  geo.computeVertexNormals();
  return geo;
}

/** Builds hollow upper domed lid + recessed inner ceiling dome relative to box center (shifted after) */
function buildCircularLidGeometries(): {
  outerLidGeo: THREE.BufferGeometry;
  innerLiningGeo: THREE.BufferGeometry;
  innerRimGeo: THREE.BufferGeometry;
} {
  const full = sampleClosedOuterMeridian();

  // Outer domed shell starting right above parting seam (index 24: r=2.43, y=PARTING_Y+0.015) to dome apex
  const outerPts: THREE.Vector2[] = [new THREE.Vector2(2.28, 0.0)];
  for (let i = 24; i < full.length; i++) {
    outerPts.push(new THREE.Vector2(full[i].r, full[i].y - GIFT_BOX_PARTING_Y));
  }
  const outerLidGeo = new THREE.LatheGeometry(outerPts, 72);
  outerLidGeo.computeVertexNormals();

  // Recessed interior navy dome lining seals flush behind outer rim lip (r=2.30) with zero gap
  const liningPts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 1.24),
    new THREE.Vector2(0.85, 1.21),
    new THREE.Vector2(1.52, 1.08),
    new THREE.Vector2(1.88, 0.78),
    new THREE.Vector2(1.98, 0.34),
    new THREE.Vector2(2.04, 0.08),
    new THREE.Vector2(2.30, 0.0),
  ];
  const innerLiningGeo = new THREE.LatheGeometry(liningPts, 72);
  innerLiningGeo.computeVertexNormals();

  // Separate upholstered circular rim collar inside lid mouth
  const innerRimGeo = new THREE.TorusGeometry(2.14, 0.115, 20, 72);
  innerRimGeo.rotateX(Math.PI / 2);
  innerRimGeo.translate(0, 0.06, 0);

  return { outerLidGeo, innerLiningGeo, innerRimGeo };
}

/**
 * Builds one smooth subdivided D-shaped convex velvet cushion pad (`sideSign = +1` front, `-1` back)
 * with zero diagonal fan artifacts, soft plush pillow arch, and tight slot hugging the band thickness.
 */
function buildConvexVelvetPadGeometry(sideSign: 1 | -1): THREE.BufferGeometry {
  const outerR = 1.98;
  const slitHalf = 0.068;
  const floorY = -1.46;
  const nx = 32;
  const nz = 14;
  const maxX = Math.sqrt(outerR * outerR - slitHalf * slitHalf);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Top sculpted grid rows: (ix = 0..nx, iz = 0..nz)
  for (let iz = 0; iz <= nz; iz++) {
    const tz = iz / nz;
    for (let ix = 0; ix <= nx; ix++) {
      const tx = ix / nx;
      const x = -maxX + tx * (2 * maxX);
      const circleEdgeZ = Math.max(slitHalf + 0.02, Math.sqrt(Math.max(0, outerR * outerR - x * x)));
      const zAbs = slitHalf + tz * (circleEdgeZ - slitHalf);
      const z = sideSign * zAbs;

      const radialFrac = Math.min(1, Math.hypot(x, zAbs) / outerR);
      const lipRound = Math.sin(Math.min(1, tz / 0.24) * Math.PI * 0.5);
      const outerRound = 1 - Math.pow(radialFrac, 4) * 0.55;
      const centerCrown = 0.24 * Math.sin(tz * Math.PI) * (1 - 0.52 * (x / outerR) * (x / outerR));
      const y = -0.08 + 0.24 * lipRound * outerRound + centerCrown;

      positions.push(x, y, z);
      uvs.push(tx, tz);
    }
  }

  const stride = nx + 1;
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iz * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      if (sideSign === 1) {
        indices.push(a, c, b, b, c, d);
      } else {
        indices.push(a, b, c, b, d, c);
      }
    }
  }

  // Inner slot vertical wall drop at iz = 0 down to floorY so central slit is light-tight
  const innerWallStart = positions.length / 3;
  for (let ix = 0; ix <= nx; ix++) {
    const x = positions[ix * 3];
    const z = positions[ix * 3 + 2];
    positions.push(x, floorY, z);
    uvs.push(ix / nx, 1);
  }
  for (let ix = 0; ix < nx; ix++) {
    const tA = ix;
    const tB = ix + 1;
    const bA = innerWallStart + ix;
    const bB = innerWallStart + ix + 1;
    if (sideSign === 1) {
      indices.push(tA, tB, bB, tA, bB, bA);
    } else {
      indices.push(tA, bB, tB, tA, bA, bB);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Builds progressive draw-range satin strip hugging exact surface path points */
function buildProgressRibbonStripGeometry(
  points: THREE.Vector3[],
  normals: THREE.Vector3[],
  width: number,
  thickness: number,
  taperTip = false
): { geometry: THREE.BufferGeometry; maxSlices: number } {
  const sliceCount = points.length;
  const hw = width * 0.5;
  const ht = thickness * 0.5;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < sliceCount; i++) {
    const p = points[i];
    const n = normals[i].clone().normalize();
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(sliceCount - 1, i + 1)];
    const t = next.clone().sub(prev).normalize();
    const b = new THREE.Vector3().crossVectors(t, n).normalize();

    const s = i / Math.max(sliceCount - 1, 1);
    const localHalfW = taperTip && s > 0.86 ? hw * (1.0 - (s - 0.86) * 3.2) : hw;

    const vTL = p.clone().addScaledVector(b, -localHalfW).addScaledVector(n, ht);
    const vTR = p.clone().addScaledVector(b, localHalfW).addScaledVector(n, ht);
    const vBR = p.clone().addScaledVector(b, localHalfW).addScaledVector(n, -ht);
    const vBL = p.clone().addScaledVector(b, -localHalfW).addScaledVector(n, -ht);

    positions.push(
      vTL.x, vTL.y, vTL.z,
      vTR.x, vTR.y, vTR.z,
      vBR.x, vBR.y, vBR.z,
      vBL.x, vBL.y, vBL.z
    );
    uvs.push(0, s, 1, s, 1, s, 0, s);
  }

  for (let i = 0; i < sliceCount - 1; i++) {
    const a = i * 4;
    const b = (i + 1) * 4;
    indices.push(a + 0, a + 1, b + 1, a + 0, b + 1, b + 0);
    indices.push(a + 1, a + 2, b + 2, a + 1, b + 2, b + 1);
    indices.push(a + 3, a + 0, b + 0, a + 3, b + 0, b + 3);
    indices.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return { geometry: geo, maxSlices: sliceCount - 1 };
}

/** Samples closed-round box wrap half-path fitted cleanly over the curved velvet shell */
function sampleRoundRibbonHalfPath(
  axis: 'z' | 'x',
  sign: 1 | -1,
  normalLift: number
): { points: THREE.Vector3[]; normals: THREE.Vector3[] } {
  const meridian = sampleClosedOuterMeridian();
  const points: THREE.Vector3[] = [];
  const normals: THREE.Vector3[] = [];

  for (let idx = 0; idx < meridian.length; idx++) {
    // Skip recessed seam notch vertex (index 23) so tight satin ribbon bridges smoothly over parting groove
    if (idx === 23) continue;
    const m = meridian[idx];
    const rOff = m.r + m.nr * normalLift;
    const yOff = m.y + m.ny * normalLift;
    if (axis === 'z') {
      points.push(new THREE.Vector3(0, yOff, sign * rOff));
      normals.push(new THREE.Vector3(0, m.ny, sign * m.nr).normalize());
    } else {
      points.push(new THREE.Vector3(sign * rOff, yOff, 0));
      normals.push(new THREE.Vector3(sign * m.nr, m.ny, 0).normalize());
    }
  }

  return { points, normals };
}

/** Builds a sculpted proportionate satin bow loop resting above dome curvature */
function buildBowLoopGeometry(
  loopSpanX: number,
  loopHeightY: number,
  loopSpreadZ: number,
  ribbonWidth: number
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.0, 0.02, 0.0),
      new THREE.Vector3(loopSpanX * 0.42, loopHeightY * 0.72, loopSpreadZ * 0.52),
      new THREE.Vector3(loopSpanX * 0.94, loopHeightY * 0.80, loopSpreadZ * 0.30),
      new THREE.Vector3(loopSpanX * 1.0, loopHeightY * 0.28, 0.0),
      new THREE.Vector3(loopSpanX * 0.78, loopHeightY * 0.02, -loopSpreadZ * 0.28),
      new THREE.Vector3(loopSpanX * 0.28, 0.01, -loopSpreadZ * 0.14),
      new THREE.Vector3(0.0, 0.02, 0.0),
    ],
    false,
    'catmullrom',
    0.5
  );

  const steps = 36;
  const pts: THREE.Vector3[] = [];
  const norms: THREE.Vector3[] = [];
  const radial = new THREE.Vector3();
  const loopCenter = new THREE.Vector3(loopSpanX * 0.5, loopHeightY * 0.3, 0);

  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    const p = curve.getPoint(s);
    pts.push(p);
    radial.copy(p).sub(loopCenter).normalize();
    norms.push(radial.clone());
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const ht = 0.014;

  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    const pinch = 0.34 + 0.66 * Math.sin(s * Math.PI);
    const hw = ribbonWidth * 0.5 * pinch;
    const p = pts[i];
    const t = curve.getTangent(s).normalize();
    const n = norms[i];
    const b = new THREE.Vector3().crossVectors(t, n).normalize();

    const vTL = p.clone().addScaledVector(b, -hw).addScaledVector(n, ht);
    const vTR = p.clone().addScaledVector(b, hw).addScaledVector(n, ht);
    const vBR = p.clone().addScaledVector(b, hw).addScaledVector(n, -ht);
    const vBL = p.clone().addScaledVector(b, -hw).addScaledVector(n, -ht);

    positions.push(
      vTL.x, vTL.y, vTL.z,
      vTR.x, vTR.y, vTR.z,
      vBR.x, vBR.y, vBR.z,
      vBL.x, vBL.y, vBL.z
    );
    uvs.push(0, s, 1, s, 1, s, 0, s);
  }

  for (let i = 0; i < steps; i++) {
    const a = i * 4;
    const b = (i + 1) * 4;
    indices.push(a + 0, a + 1, b + 1, a + 0, b + 1, b + 0);
    indices.push(a + 1, a + 2, b + 2, a + 1, b + 2, b + 1);
    indices.push(a + 3, a + 0, b + 0, a + 3, b + 0, b + 3);
    indices.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Builds a draped ribbon tail conforming cleanly to the spherical dome crown curvature */
function buildDomeDrapedTailGeometry(sideSign: 1 | -1): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.0, 0.02, 0.0),
      new THREE.Vector3(sideSign * 0.26, 0.03, 0.28),
      new THREE.Vector3(sideSign * 0.52, -0.02, 0.62),
      new THREE.Vector3(sideSign * 0.72, -0.10, 0.94),
      new THREE.Vector3(sideSign * 0.84, -0.18, 1.18),
    ],
    false,
    'catmullrom',
    0.45
  );
  const steps = 24;
  const pts: THREE.Vector3[] = [];
  const norms: THREE.Vector3[] = [];
  for (let i = 0; i <= steps; i++) {
    const pt = curve.getPoint(i / steps);
    pts.push(pt);
    norms.push(new THREE.Vector3(pt.x * 0.14, 1.0, pt.z * 0.18).normalize());
  }
  return buildProgressRibbonStripGeometry(pts, norms, 0.28, 0.018, true).geometry;
}

function setMaterialOpacity(mat: THREE.Material, opacity: number) {
  const transparent = opacity < 0.995;
  if (mat.transparent !== transparent || mat.opacity !== opacity) {
    mat.transparent = transparent;
    mat.opacity = opacity;
    mat.depthWrite = !transparent;
    mat.needsUpdate = true;
  }
}

export function HeroGiftBoxMesh({
  rigRef,
}: {
  rigRef: MutableRefObject<HeroGiftBoxRig | null>;
}) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const lidPivotGroupRef = useRef<THREE.Group>(null);
  const interiorGroupRef = useRef<THREE.Group>(null);
  const ribbonGroupRef = useRef<THREE.Group>(null);
  const bowGroupRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const loopMainLRef = useRef<THREE.Mesh>(null);
  const loopMainRRef = useRef<THREE.Mesh>(null);
  const loopInnerLRef = useRef<THREE.Mesh>(null);
  const loopInnerRRef = useRef<THREE.Mesh>(null);
  const tailLRef = useRef<THREE.Mesh>(null);
  const tailRRef = useRef<THREE.Mesh>(null);
  const endPullLRef = useRef<THREE.Mesh>(null);
  const endPullRRef = useRef<THREE.Mesh>(null);

  const built = useMemo(() => {
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const outerTex = createVelvetFabricTextures();
    const rimBump = outerTex.bumpMap ? outerTex.bumpMap.clone() : null;
    const rimNormal = outerTex.normalMap ? outerTex.normalMap.clone() : null;
    if (rimBump) {
      rimBump.repeat.set(30, 3);
      rimBump.needsUpdate = true;
    }
    if (rimNormal) {
      rimNormal.repeat.set(30, 3);
      rimNormal.needsUpdate = true;
    }

    // Authentic midnight navy plush fabric velvet (#0C1738)
    const navyShellVelvetMat = new THREE.MeshPhysicalMaterial({
      color: '#0C1738',
      roughness: 0.94,
      metalness: 0.0,
      sheen: 0.92,
      sheenRoughness: 0.64,
      sheenColor: new THREE.Color('#274386'),
      bumpMap: outerTex.bumpMap,
      bumpScale: 0.011,
      normalMap: outerTex.normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
    });

    // Separate upholstered rim collar & lid lip with restrained matte-velvet sheen
    const navyRimVelvetMat = new THREE.MeshPhysicalMaterial({
      color: '#0D193D',
      roughness: 0.93,
      metalness: 0.0,
      sheen: 0.72,
      sheenRoughness: 0.68,
      sheenColor: new THREE.Color('#274386'),
      bumpMap: rimBump ?? outerTex.bumpMap,
      bumpScale: 0.011,
      normalMap: rimNormal ?? outerTex.normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
    });

    // Deeper shaded cavity / cushion suede pads & recessed lid interior (#08112B)
    const navyLiningVelvetMat = new THREE.MeshPhysicalMaterial({
      color: '#08112B',
      roughness: 0.95,
      metalness: 0.0,
      sheen: 0.78,
      sheenRoughness: 0.68,
      sheenColor: new THREE.Color('#1D346C'),
      bumpMap: outerTex.bumpMap,
      bumpScale: 0.009,
      normalMap: outerTex.normalMap,
      normalScale: new THREE.Vector2(0.26, 0.26),
    });

    // Deep slot interior crevice shadow
    const slotCreviceMat = new THREE.MeshStandardMaterial({
      color: '#040814',
      roughness: 0.98,
      metalness: 0.0,
    });

    // Subtle understated champagne satin ribbon (#DFC59C)
    const satinRibbonMat = new THREE.MeshPhysicalMaterial({
      color: '#DFC59C',
      roughness: 0.42,
      metalness: 0.04,
      sheen: 0.85,
      sheenRoughness: 0.34,
      sheenColor: new THREE.Color('#FBF1DF'),
      clearcoat: 0.1,
      clearcoatRoughness: 0.4,
      side: THREE.DoubleSide,
    });

    materials.push(
      navyShellVelvetMat,
      navyRimVelvetMat,
      navyLiningVelvetMat,
      slotCreviceMat,
      satinRibbonMat
    );

    // 1. Compact circular velvet base bowl + rolled upholstered opening collar
    const baseGeo = buildCircularBaseGeometry();
    const baseRimGeo = new THREE.TorusGeometry(2.14, 0.115, 20, 72);
    baseRimGeo.rotateX(Math.PI / 2);
    baseRimGeo.translate(0, GIFT_BOX_PARTING_Y - 0.05, 0);
    geometries.push(baseGeo, baseRimGeo);

    // 2. Twin convex upholstered navy cushions shaping the central ring slit
    const cushionBackGeo = buildConvexVelvetPadGeometry(-1);
    const cushionFrontGeo = buildConvexVelvetPadGeometry(1);
    const slotThroatGeo = new THREE.BoxGeometry(3.75, 0.95, 0.22);
    geometries.push(cushionBackGeo, cushionFrontGeo, slotThroatGeo);

    // 3. Hinged shallow domed lid aligned relative to exact rear hinge
    const lidParts = buildCircularLidGeometries();
    lidParts.outerLidGeo.translate(0, 0, -GIFT_BOX_HINGE_Z);
    lidParts.innerLiningGeo.translate(0, 0, -GIFT_BOX_HINGE_Z);
    lidParts.innerRimGeo.translate(0, 0, -GIFT_BOX_HINGE_Z);
    geometries.push(lidParts.outerLidGeo, lidParts.innerLiningGeo, lidParts.innerRimGeo);

    // 4. Four contoured surface-fitted satin ribbon meridian wraps strictly outside shell
    const zFront = sampleRoundRibbonHalfPath('z', 1, 0.022);
    const zBack = sampleRoundRibbonHalfPath('z', -1, 0.022);
    const xRight = sampleRoundRibbonHalfPath('x', 1, 0.036);
    const xLeft = sampleRoundRibbonHalfPath('x', -1, 0.036);

    const stripFront = buildProgressRibbonStripGeometry(zFront.points, zFront.normals, 0.34, 0.022);
    const stripBack = buildProgressRibbonStripGeometry(zBack.points, zBack.normals, 0.34, 0.022);
    const stripRight = buildProgressRibbonStripGeometry(xRight.points, xRight.normals, 0.34, 0.022);
    const stripLeft = buildProgressRibbonStripGeometry(xLeft.points, xLeft.normals, 0.34, 0.022);
    geometries.push(
      stripFront.geometry,
      stripBack.geometry,
      stripRight.geometry,
      stripLeft.geometry
    );

    // 5. Proportionate satin knot, folded bow loops, draw strands & curved draped tails
    const knotGeo = new THREE.SphereGeometry(0.16, 22, 16);
    knotGeo.scale(1.05, 0.72, 1.18);
    geometries.push(knotGeo);

    const loopMainLGeo = buildBowLoopGeometry(-0.84, 0.46, 0.22, 0.32);
    const loopMainRGeo = buildBowLoopGeometry(0.84, 0.46, 0.22, 0.32);
    const loopInnerLGeo = buildBowLoopGeometry(-0.62, 0.36, 0.16, 0.24);
    const loopInnerRGeo = buildBowLoopGeometry(0.62, 0.36, 0.16, 0.24);
    const tailLGeo = buildDomeDrapedTailGeometry(-1);
    const tailRGeo = buildDomeDrapedTailGeometry(1);
    const drawStrandGeo = new THREE.BoxGeometry(0.76, 0.02, 0.28);
    drawStrandGeo.translate(0.38, 0.012, 0);
    geometries.push(
      loopMainLGeo,
      loopMainRGeo,
      loopInnerLGeo,
      loopInnerRGeo,
      tailLGeo,
      tailRGeo,
      drawStrandGeo
    );

    return {
      outerBump: outerTex.bumpMap,
      outerNormal: outerTex.normalMap,
      rimBump,
      rimNormal,
      navyShellVelvetMat,
      navyRimVelvetMat,
      navyLiningVelvetMat,
      slotCreviceMat,
      satinRibbonMat,
      baseGeo,
      baseRimGeo,
      cushionBackGeo,
      cushionFrontGeo,
      slotThroatGeo,
      outerLidGeo: lidParts.outerLidGeo,
      innerLiningGeo: lidParts.innerLiningGeo,
      innerRimGeo: lidParts.innerRimGeo,
      stripFront,
      stripBack,
      stripRight,
      stripLeft,
      knotGeo,
      loopMainLGeo,
      loopMainRGeo,
      loopInnerLGeo,
      loopInnerRGeo,
      tailLGeo,
      tailRGeo,
      drawStrandGeo,
      geometries,
      materials,
    };
  }, []);

  useEffect(() => {
    return () => {
      built.outerBump?.dispose();
      built.outerNormal?.dispose();
      built.rimBump?.dispose();
      built.rimNormal?.dispose();
      for (const g of built.geometries) g.dispose();
      for (const m of built.materials) m.dispose();
    };
  }, [built]);

  useEffect(() => {
    rigRef.current = {
      update: (anim: HeroGiftBoxAnimState) => {
        const root = rootGroupRef.current;
        if (!root) return;

        root.visible = anim.boxVisible;
        if (!anim.boxVisible) return;

        root.position.set(0, anim.boxOffsetY, 0);

        setMaterialOpacity(built.navyShellVelvetMat, anim.boxOpacity);
        setMaterialOpacity(built.navyRimVelvetMat, anim.boxOpacity);
        setMaterialOpacity(built.navyLiningVelvetMat, anim.boxOpacity);
        setMaterialOpacity(built.slotCreviceMat, anim.boxOpacity);
        setMaterialOpacity(built.satinRibbonMat, anim.boxOpacity);

        // Rotate lid strictly around real rear hinge from open (-104deg) -> closed seam (0)
        if (lidPivotGroupRef.current) {
          lidPivotGroupRef.current.rotation.x = THREE.MathUtils.lerp(
            GIFT_BOX_LID_OPEN_RAD,
            0,
            anim.lidCloseT
          );
        }

        // Occlude interior pads once lid shuts flush cleanly
        if (interiorGroupRef.current) {
          interiorGroupRef.current.visible = anim.lidCloseT < 0.992;
        }

        // Ribbon wrap around curved circular dome + tighten bow atop
        if (ribbonGroupRef.current) {
          ribbonGroupRef.current.visible = anim.ribbonWrapT > 0.002;
          if (ribbonGroupRef.current.visible) {
            const setStripProgress = (
              strip: { geometry: THREE.BufferGeometry; maxSlices: number },
              frac: number
            ) => {
              const clamped = Math.max(0, Math.min(1, frac));
              const slices = Math.round(clamped * strip.maxSlices);
              strip.geometry.setDrawRange(0, slices * 24);
            };
            const zWrap = THREE.MathUtils.smoothstep(anim.ribbonWrapT, 0.0, 0.72);
            const xWrap = THREE.MathUtils.smoothstep(anim.ribbonWrapT, 0.16, 0.88);
            setStripProgress(built.stripFront, zWrap);
            setStripProgress(built.stripBack, zWrap);
            setStripProgress(built.stripLeft, xWrap);
            setStripProgress(built.stripRight, xWrap);

            const pullActive = anim.ribbonWrapT > 0.56 && anim.bowFormT < 0.72;
            const pullScale = 1.0 - THREE.MathUtils.smoothstep(anim.bowFormT, 0.0, 0.65);
            if (endPullLRef.current && endPullRRef.current) {
              endPullLRef.current.visible = pullActive && pullScale > 0.04;
              endPullRRef.current.visible = pullActive && pullScale > 0.04;
              endPullLRef.current.scale.set(pullScale, 1, 1);
              endPullRRef.current.scale.set(pullScale, 1, 1);
            }

            if (bowGroupRef.current) {
              const bowVis = anim.bowFormT > 0.01;
              bowGroupRef.current.visible = bowVis;
              if (bowVis) {
                const cinchScale = 1.0 - 0.11 * anim.bowTightenT;
                const unfurl = THREE.MathUtils.smoothstep(anim.bowFormT, 0.04, 0.82);
                const innerUnfurl = THREE.MathUtils.smoothstep(anim.bowFormT, 0.2, 0.94);
                const tailUnfurl = THREE.MathUtils.smoothstep(anim.bowFormT, 0.24, 0.98);
                const knotScale = THREE.MathUtils.smoothstep(anim.bowFormT, 0.0, 0.45);

                if (knotRef.current) {
                  const ks = Math.max(0.01, knotScale) * (1.06 - 0.09 * anim.bowTightenT);
                  knotRef.current.scale.set(ks, ks, ks);
                }
                if (loopMainLRef.current && loopMainRRef.current) {
                  const lx = Math.max(0.01, unfurl) * cinchScale;
                  const ly = Math.max(0.01, 0.25 + 0.75 * unfurl) * (1 + 0.06 * anim.bowTightenT);
                  loopMainLRef.current.scale.set(lx, ly, Math.max(0.15, unfurl));
                  loopMainRRef.current.scale.set(lx, ly, Math.max(0.15, unfurl));
                  const liftAngle = (1 - unfurl) * -0.45;
                  loopMainLRef.current.rotation.z = -liftAngle;
                  loopMainRRef.current.rotation.z = liftAngle;
                }
                if (loopInnerLRef.current && loopInnerRRef.current) {
                  const ix = Math.max(0.01, innerUnfurl) * cinchScale;
                  const iy = Math.max(0.01, 0.2 + 0.8 * innerUnfurl);
                  loopInnerLRef.current.scale.set(ix, iy, Math.max(0.15, innerUnfurl));
                  loopInnerRRef.current.scale.set(ix, iy, Math.max(0.15, innerUnfurl));
                }
                if (tailLRef.current && tailRRef.current) {
                  const ts = Math.max(0.01, tailUnfurl);
                  tailLRef.current.scale.set(ts, 1, ts);
                  tailRRef.current.scale.set(ts, 1, ts);
                }
              }
            }
          }
        }
      },
    };
    return () => {
      rigRef.current = null;
    };
  }, [rigRef, built]);

  return (
    <group ref={rootGroupRef} name="VelvetGiftBoxRoot" visible={false}>
      {/* Compact Circular Navy Velvet Base & Upholstered Rolled Rim */}
      <mesh geometry={built.baseGeo} material={built.navyShellVelvetMat} />
      <mesh geometry={built.baseRimGeo} material={built.navyRimVelvetMat} />

      {/* Twin Convex Navy Velvet Cushion Pads Forming Center Band Slit */}
      <group ref={interiorGroupRef}>
        <mesh geometry={built.cushionBackGeo} material={built.navyLiningVelvetMat} />
        <mesh geometry={built.cushionFrontGeo} material={built.navyLiningVelvetMat} />
        <mesh
          geometry={built.slotThroatGeo}
          material={built.slotCreviceMat}
          position={[0, -0.78, 0]}
        />
      </group>

      {/* Shallow Domed Lid Rotating Around Exact Rear Hinge */}
      <group
        ref={lidPivotGroupRef}
        name="VelvetBoxLidPivot"
        position={[0, GIFT_BOX_PARTING_Y, GIFT_BOX_HINGE_Z]}
      >
        <mesh geometry={built.outerLidGeo} material={built.navyShellVelvetMat} />
        <mesh geometry={built.innerLiningGeo} material={built.navyLiningVelvetMat} />
        <mesh geometry={built.innerRimGeo} material={built.navyRimVelvetMat} />
      </group>

      {/* Fitted Champagne Satin Ribbon & Proportionate Tightening Bow */}
      <group ref={ribbonGroupRef} name="ChampagneSatinRibbon" visible={false}>
        <mesh geometry={built.stripFront.geometry} material={built.satinRibbonMat} />
        <mesh geometry={built.stripBack.geometry} material={built.satinRibbonMat} />
        <mesh geometry={built.stripRight.geometry} material={built.satinRibbonMat} />
        <mesh geometry={built.stripLeft.geometry} material={built.satinRibbonMat} />

        <mesh
          ref={endPullLRef}
          geometry={built.drawStrandGeo}
          material={built.satinRibbonMat}
          position={[0, GIFT_BOX_TOP_Y + 0.025, 0]}
          rotation={[0, Math.PI, 0]}
        />
        <mesh
          ref={endPullRRef}
          geometry={built.drawStrandGeo}
          material={built.satinRibbonMat}
          position={[0, GIFT_BOX_TOP_Y + 0.025, 0]}
        />

        <group ref={bowGroupRef} position={[0, GIFT_BOX_TOP_Y + 0.022, 0]} visible={false}>
          <mesh ref={knotRef} geometry={built.knotGeo} material={built.satinRibbonMat} />
          <mesh
            ref={loopMainLRef}
            geometry={built.loopMainLGeo}
            material={built.satinRibbonMat}
            rotation={[0.06, -0.18, 0]}
          />
          <mesh
            ref={loopMainRRef}
            geometry={built.loopMainRGeo}
            material={built.satinRibbonMat}
            rotation={[0.06, 0.18, 0]}
          />
          <mesh
            ref={loopInnerLRef}
            geometry={built.loopInnerLGeo}
            material={built.satinRibbonMat}
            rotation={[-0.12, 0.26, 0]}
          />
          <mesh
            ref={loopInnerRRef}
            geometry={built.loopInnerRGeo}
            material={built.satinRibbonMat}
            rotation={[-0.12, -0.26, 0]}
          />
          <mesh ref={tailLRef} geometry={built.tailLGeo} material={built.satinRibbonMat} />
          <mesh ref={tailRRef} geometry={built.tailRGeo} material={built.satinRibbonMat} />
        </group>
      </group>
    </group>
  );
}

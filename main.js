import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ---------------------------------------------------------------------------
// Procedural Textures
// ---------------------------------------------------------------------------
function createWoodTexture(baseHex = '#b57c4a', grainHex = '#7c4b24', repeatX = 2, repeatY = 2) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const alpha = 0.08 + Math.abs(Math.sin(y * 0.04)) * 0.16;
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1 + (y % 6 === 0 ? 1.4 : 0.5);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + y * 0.05) * 4.5);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFantasySailTexture(withEmblem = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Warm parchment-cream canvas
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#fff9e6');
  grad.addColorStop(1, '#f3e2be');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle vertical cloth panel seams
  ctx.strokeStyle = 'rgba(160, 120, 70, 0.22)';
  ctx.lineWidth = 2;
  for (let x = 32; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  // Gold embroidered border
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 240);

  if (withEmblem) {
    // Celestial Compass-Sun Fantasy Sigil
    ctx.save();
    ctx.translate(128, 128);
    ctx.strokeStyle = '#b45309';
    ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 8-point star
    ctx.fillStyle = '#d97706';
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.beginPath();
      ctx.moveTo(0, -64);
      ctx.lineTo(9, -18);
      ctx.lineTo(-9, -18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCorkTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#cf9e63';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 0.8 + Math.random() * 3.4;
    ctx.fillStyle = Math.random() > 0.45 ? 'rgba(95, 55, 24, 0.42)' : 'rgba(242, 208, 158, 0.38)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSketchpadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f5ebd6';
  ctx.fillRect(0, 0, 256, 320);

  ctx.strokeStyle = 'rgba(90, 72, 55, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 30, 208, 250);
  ctx.beginPath();
  ctx.moveTo(24, 140);
  ctx.lineTo(232, 140);
  ctx.moveTo(128, 30);
  ctx.lineTo(128, 280);
  ctx.arc(128, 195, 52, 0, Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowTexture(inner = 'rgba(255, 250, 215, 1)', mid = 'rgba(255, 195, 85, 0.72)') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.28, mid);
  grad.addColorStop(0.62, 'rgba(255, 145, 50, 0.18)');
  grad.addColorStop(1, 'rgba(255, 90, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

// ---------------------------------------------------------------------------
// Scene, Camera, Renderer & Post-processing
// ---------------------------------------------------------------------------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8e7259);
scene.fog = new THREE.FogExp2(0x7c6049, 0.026);

const camera = new THREE.PerspectiveCamera(
  40,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

function resetCameraPosition() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const isPortrait = h > w;
  const isMobileLandscape = !isPortrait && h < 540;

  if (isPortrait) {
    camera.position.set(0.18, 0.88, 8.6);
  } else if (isMobileLandscape) {
    // Shift camera slightly left so bottle sits cleanly to the right of the compact landscape HUD
    camera.position.set(-0.35, 0.48, 6.2);
  } else {
    camera.position.set(0.18, 0.62, 6.25);
  }
}
resetCameraPosition();

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.38,
  0.58,
  0.84
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Warm Studio IBL
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const roomEnv = new RoomEnvironment();
scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
scene.environmentIntensity = 0.85;
roomEnv.dispose();
pmremGenerator.dispose();

// OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0.12, -0.08, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 3.8;
controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI * 0.56;
controls.enabled = false;

// ---------------------------------------------------------------------------
// Workshop Lighting (supports Day / Mystic Night transition)
// ---------------------------------------------------------------------------
const ambientLight = new THREE.AmbientLight(0xfff1dc, 0.85);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x6b442a, 0.65);
scene.add(hemiLight);

const keyLight = new THREE.SpotLight(0xfff4de, 52, 24, Math.PI * 0.34, 0.55, 1.35);
keyLight.position.set(3.2, 6.2, 5.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.bias = -0.0003;
keyLight.target.position.set(0, -0.2, 0);
scene.add(keyLight, keyLight.target);

const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.9);
rimLight.position.set(-4.8, 3.2, -3.5);
scene.add(rimLight);

const warmBackLight = new THREE.PointLight(0xffb35c, 5.0, 14, 1.4);
warmBackLight.position.set(3.2, 2.4, -3.5);
scene.add(warmBackLight);

// ---------------------------------------------------------------------------
// Cozy Workshop Room: Wooden Desk, Wall, Shelf, Potted Plants, Sketchpad, String Lights
// ---------------------------------------------------------------------------
const deskTex = createWoodTexture('#c88b52', '#8e5529', 4, 3);
const deskMat = new THREE.MeshPhysicalMaterial({
  map: deskTex,
  roughness: 0.42,
  metalness: 0.04,
  clearcoat: 0.28,
  clearcoatRoughness: 0.35,
});
const desk = new THREE.Mesh(new THREE.BoxGeometry(22, 0.4, 12), deskMat);
desk.position.set(0, -1.78, -1.0);
desk.receiveShadow = true;
scene.add(desk);

const wallMat = new THREE.MeshStandardMaterial({ color: 0xa6896f, roughness: 0.92 });
const backWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), wallMat);
backWall.position.set(0, 3.2, -5.6);
backWall.receiveShadow = true;
scene.add(backWall);

const shelfMat = new THREE.MeshStandardMaterial({
  map: createWoodTexture('#8c5a34', '#5c371c', 2, 1),
  roughness: 0.65,
});
const leftShelf = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 0.9), shelfMat);
leftShelf.position.set(-3.8, 2.25, -4.9);
scene.add(leftShelf);

const bookColors = [0x3b6e8c, 0x9b3b2e, 0x4b7a57, 0xc28a3d];
for (let i = 0; i < 4; i++) {
  const book = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.68 + (i % 2) * 0.12, 0.52),
    new THREE.MeshStandardMaterial({ color: bookColors[i], roughness: 0.75 })
  );
  book.position.set(-2.6 + i * 0.27, 2.68, -4.85);
  scene.add(book);
}

const potMat = new THREE.MeshStandardMaterial({ color: 0xb85d3b, roughness: 0.78 });
const succulentMat = new THREE.MeshStandardMaterial({ color: 0x4f8f5b, roughness: 0.55 });
const leftPotGroup = new THREE.Group();
leftPotGroup.position.set(-3.55, -1.34, -0.2);
scene.add(leftPotGroup);

const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.23, 0.46, 20), potMat);
potBody.castShadow = true;
leftPotGroup.add(potBody);
const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.34, 0.08, 20), potMat);
potRim.position.y = 0.22;
leftPotGroup.add(potRim);

for (let i = 0; i < 9; i++) {
  const a = (i / 9) * Math.PI * 2;
  const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 6), succulentMat);
  leaf.position.set(Math.cos(a) * 0.11, 0.36, Math.sin(a) * 0.11);
  leaf.rotation.z = -Math.cos(a) * 0.45;
  leaf.rotation.x = Math.sin(a) * 0.45;
  leftPotGroup.add(leaf);
}

const sketchpad = new THREE.Mesh(
  new THREE.BoxGeometry(1.45, 0.07, 1.75),
  new THREE.MeshStandardMaterial({ map: createSketchpadTexture(), roughness: 0.85 })
);
sketchpad.position.set(-2.95, -1.54, 1.55);
sketchpad.rotation.y = 0.28;
sketchpad.receiveShadow = true;
scene.add(sketchpad);

// Background warm string lights
const stringGroup = new THREE.Group();
scene.add(stringGroup);
const bulbPoints = [];
for (let i = 0; i <= 12; i++) {
  const t = i / 12;
  const x = -0.5 + t * 7.5;
  const y = 3.15 - Math.sin(t * Math.PI) * 1.1;
  const z = -4.6;
  bulbPoints.push(new THREE.Vector3(x, y, z));

  if (i > 0 && i < 12 && i % 2 === 1) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 12, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 0.9) })
    );
    bulb.position.set(x, y - 0.09, z);
    stringGroup.add(bulb);
  }
}
const wireCurve = new THREE.CatmullRomCurve3(bulbPoints);
stringGroup.add(
  new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 32, 0.012, 6, false),
    new THREE.MeshBasicMaterial({ color: 0x3b271a })
  )
);

// ---------------------------------------------------------------------------
// Bottle Profile Helper
// ---------------------------------------------------------------------------
function getBottleInnerRadius(x) {
  if (x < -2.32) return 0;
  if (x < -1.9) {
    const t = (x - -2.32) / 0.42;
    return 1.32 * Math.sin(t * Math.PI * 0.5);
  }
  if (x <= 1.05) return 1.32;
  if (x <= 1.82) {
    const t = (x - 1.05) / 0.77;
    const smooth = t * t * (3 - 2 * t);
    return THREE.MathUtils.lerp(1.32, 0.44, smooth);
  }
  if (x <= 2.48) return 0.44;
  return 0;
}

// ---------------------------------------------------------------------------
// Static Bottle & Wooden Stand Group ("Cái chai đứng yên")
// ---------------------------------------------------------------------------
const bottleAnchor = new THREE.Group();
scene.add(bottleAnchor);

const standWoodTex = createWoodTexture('#a86e3e', '#693d1d', 2, 2);
const standMat = new THREE.MeshStandardMaterial({
  map: standWoodTex,
  roughness: 0.55,
  metalness: 0.05,
});

function createCradleSupport(xPos) {
  const group = new THREE.Group();
  group.position.set(xPos, -1.28, 0);

  const shape = new THREE.Shape();
  shape.moveTo(-1.02, -0.3);
  shape.lineTo(-0.62, -0.3);
  shape.quadraticCurveTo(0, -0.06, 0.62, -0.3);
  shape.lineTo(1.02, -0.3);
  shape.lineTo(0.88, 0.42);
  shape.absarc(0, 1.28, 1.38, -Math.PI * 0.25, -Math.PI * 0.75, true);
  shape.lineTo(-0.88, 0.42);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  extrudeGeo.center();
  const saddle = new THREE.Mesh(extrudeGeo, standMat);
  saddle.rotation.y = Math.PI / 2;
  saddle.castShadow = true;
  saddle.receiveShadow = true;
  group.add(saddle);

  return group;
}

bottleAnchor.add(createCradleSupport(-1.12));
bottleAnchor.add(createCradleSupport(0.72));

for (const zOff of [-0.52, 0.52]) {
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.15), standMat);
  bar.position.set(-0.2, -1.42, zOff);
  bar.castShadow = true;
  bar.receiveShadow = true;
  bottleAnchor.add(bar);
}

// Glass Bottle
const lathePoints = [];
const steps = 64;
for (let i = 0; i <= steps; i++) {
  const t = i / steps;
  const x = THREE.MathUtils.lerp(-2.38, 2.46, t);
  let r = getBottleInnerRadius(x) + 0.065;
  if (x < -2.34) r = Math.max(0.01, (x + 2.38) * 6.5);
  lathePoints.push(new THREE.Vector2(r, x));
}
lathePoints.push(new THREE.Vector2(0.56, 2.47));
lathePoints.push(new THREE.Vector2(0.58, 2.62));
lathePoints.push(new THREE.Vector2(0.51, 2.66));
lathePoints.push(new THREE.Vector2(0.44, 2.6));

const bottleGeo = new THREE.LatheGeometry(lathePoints, 72);
const bottleMat = new THREE.MeshPhysicalMaterial({
  color: 0xdcf4ff,
  transparent: true,
  opacity: 0.25,
  roughness: 0.05,
  metalness: 0.02,
  ior: 1.52,
  reflectivity: 0.98,
  clearcoat: 1.0,
  clearcoatRoughness: 0.03,
  envMapIntensity: 1.85,
  depthWrite: false,
  side: THREE.FrontSide,
});
const bottleMesh = new THREE.Mesh(bottleGeo, bottleMat);
bottleMesh.rotation.z = -Math.PI / 2;
bottleMesh.renderOrder = 10;
bottleAnchor.add(bottleMesh);

const innerRimMat = new THREE.MeshBasicMaterial({
  color: 0xe0f2fe,
  transparent: true,
  opacity: 0.14,
  side: THREE.BackSide,
  depthWrite: false,
});
const innerBottleMesh = new THREE.Mesh(bottleGeo, innerRimMat);
innerBottleMesh.rotation.z = -Math.PI / 2;
innerBottleMesh.scale.set(0.985, 0.985, 0.985);
innerBottleMesh.renderOrder = 9;
bottleAnchor.add(innerBottleMesh);

// Cork Stopper
const corkMat = new THREE.MeshStandardMaterial({
  map: createCorkTexture(),
  roughness: 0.9,
  metalness: 0.02,
});
const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.41, 0.72, 36), corkMat);
cork.rotation.z = -Math.PI / 2;
cork.position.set(2.65, 0, 0);
cork.castShadow = true;
bottleAnchor.add(cork);

// Coiled Hemp Rope & Hanging Brass Compass Star Charm
const ropeMat = new THREE.MeshStandardMaterial({
  color: 0xc8a16b,
  roughness: 0.88,
  metalness: 0.02,
});
for (let i = 0; i < 5; i++) {
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.038, 12, 36), ropeMat);
  coil.rotation.y = Math.PI / 2;
  coil.position.set(2.02 + i * 0.075, 0, 0);
  coil.castShadow = true;
  bottleAnchor.add(coil);
}

const charmPivot = new THREE.Group();
charmPivot.position.set(2.18, -0.5, 0);
bottleAnchor.add(charmPivot);

const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.36, 8), ropeMat);
cord.position.y = -0.18;
charmPivot.add(cord);

const brassMat = new THREE.MeshStandardMaterial({
  color: 0xfbbf24,
  metalness: 0.88,
  roughness: 0.24,
});
const compassRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 10, 28), brassMat);
compassRing.position.y = -0.46;
charmPivot.add(compassRing);

for (let i = 0; i < 4; i++) {
  const starArm = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), brassMat);
  starArm.scale.set(0.45, 3.4, 0.45);
  starArm.position.y = -0.46;
  starArm.rotation.z = (i * Math.PI) / 4;
  charmPivot.add(starArm);
}

// ---------------------------------------------------------------------------
// Interior Diorama: Sun/Moon, Clouds, Ocean Waves + Curling Wave, Dolphin
// ---------------------------------------------------------------------------
const interiorGroup = new THREE.Group();
bottleAnchor.add(interiorGroup);

const glowTex = createGlowTexture();
const sunMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.0, 0.85) });
const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 24), sunMat);
sunMesh.position.set(0.75, 0.78, -0.35);
interiorGroup.add(sunMesh);

const sunHalo = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
sunHalo.position.copy(sunMesh.position);
sunHalo.scale.set(1.2, 1.2, 1);
interiorGroup.add(sunHalo);

const cloudMat = new THREE.MeshStandardMaterial({
  color: 0xf8fafc,
  roughness: 0.88,
  metalness: 0.0,
});
const clouds = [];
function createCloud(x, y, z, scale = 1) {
  const g = new THREE.Group();
  const puffs = [
    [0, 0, 0, 0.15],
    [-0.14, -0.02, 0.02, 0.11],
    [0.14, -0.02, -0.02, 0.12],
    [0.04, 0.07, 0.02, 0.11],
  ];
  for (const [px, py, pz, pr] of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(pr, 14, 14), cloudMat);
    m.position.set(px, py, pz);
    g.add(m);
  }
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  interiorGroup.add(g);
  clouds.push({ group: g, baseX: x, phase: Math.random() * Math.PI * 2 });
}
createCloud(-1.28, 0.66, -0.22, 1.1);
createCloud(-0.58, 0.88, -0.32, 0.72);
createCloud(-1.62, 0.36, -0.18, 0.65);
createCloud(1.12, 0.48, -0.2, 0.92);

// Dynamic Ocean Surface
const waterPivot = new THREE.Group();
waterPivot.position.set(0, -0.38, 0);
interiorGroup.add(waterPivot);

const waterSegX = 36;
const waterSegZ = 18;
const waterGeo = new THREE.PlaneGeometry(3.85, 2.4, waterSegX, waterSegZ);
waterGeo.rotateX(-Math.PI / 2);

const waterPosAttr = waterGeo.attributes.position;
const waterBaseXZ = [];
const waterActive = [];

for (let i = 0; i < waterPosAttr.count; i++) {
  let x = waterPosAttr.getX(i) - 0.18;
  let z = waterPosAttr.getZ(i);
  const maxR = Math.max(0.05, getBottleInnerRadius(x) - 0.05);
  const yFloor = -0.38;
  const maxZ = Math.sqrt(Math.max(0.001, maxR * maxR - yFloor * yFloor));
  if (Math.abs(z) > maxZ) z = Math.sign(z) * maxZ;
  waterPosAttr.setX(i, x);
  waterPosAttr.setZ(i, z);
  waterBaseXZ.push([x, z, maxZ]);
  waterActive.push(maxR > 0.38);
}
waterGeo.computeVertexNormals();

const waterMat = new THREE.MeshPhysicalMaterial({
  color: 0x18a8c4,
  emissive: 0x08586e,
  emissiveIntensity: 0.28,
  roughness: 0.14,
  metalness: 0.04,
  clearcoat: 0.92,
  clearcoatRoughness: 0.08,
  transparent: true,
  opacity: 0.88,
  side: THREE.DoubleSide,
});
const waterMesh = new THREE.Mesh(waterGeo, waterMat);
waterMesh.receiveShadow = true;
waterPivot.add(waterMesh);

const deepWaterGeo = new THREE.CylinderGeometry(
  1.28,
  1.28,
  3.05,
  48,
  1,
  false,
  -Math.PI * 0.4,
  Math.PI * 0.8
);
deepWaterGeo.rotateZ(-Math.PI / 2);
deepWaterGeo.rotateX(Math.PI);
const deepWaterMat = new THREE.MeshPhysicalMaterial({
  color: 0x0a647a,
  roughness: 0.25,
  transparent: true,
  opacity: 0.76,
});
const deepWater = new THREE.Mesh(deepWaterGeo, deepWaterMat);
deepWater.position.set(-0.45, -0.02, 0);
waterPivot.add(deepWater);

// Large Curling Wave + Seafoam
const foamMat = new THREE.MeshStandardMaterial({
  color: 0xf0f9ff,
  roughness: 0.52,
  metalness: 0.0,
});
const waveCurlGroup = new THREE.Group();
waveCurlGroup.position.set(-1.54, 0.16, -0.04);
waterPivot.add(waveCurlGroup);

const waveMain = new THREE.Mesh(
  new THREE.TorusGeometry(0.42, 0.16, 16, 28, Math.PI * 1.18),
  waterMat
);
waveMain.rotation.z = Math.PI * 0.08;
waveCurlGroup.add(waveMain);

for (let i = 0; i < 10; i++) {
  const foam = new THREE.Mesh(
    new THREE.SphereGeometry(0.082 + (i % 3) * 0.022, 10, 10),
    foamMat
  );
  const a = 0.35 + i * 0.25;
  foam.position.set(
    Math.cos(a) * 0.42,
    Math.sin(a) * 0.42,
    (Math.random() - 0.5) * 0.22
  );
  waveCurlGroup.add(foam);
}

// Leaping Dolphin
const dolphinPivot = new THREE.Group();
dolphinPivot.position.set(0.92, -0.34, 0.18);
interiorGroup.add(dolphinPivot);

const dolphinGroup = new THREE.Group();
dolphinPivot.add(dolphinGroup);

const dolphinMat = new THREE.MeshPhysicalMaterial({
  color: 0x73a5c6,
  roughness: 0.25,
  clearcoat: 0.8,
});
const dBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.2, 8, 14), dolphinMat);
dBody.rotation.z = Math.PI / 2;
dolphinGroup.add(dBody);
const dSnout = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.078, 10), dolphinMat);
dSnout.rotation.z = -Math.PI / 2;
dSnout.position.set(0.15, -0.012, 0);
dolphinGroup.add(dSnout);
const dFin = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.075, 6), dolphinMat);
dFin.position.set(-0.01, 0.068, 0);
dFin.rotation.z = 0.38;
dolphinGroup.add(dFin);
const dTail = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.016, 0.11), dolphinMat);
dTail.position.set(-0.15, 0.012, 0);
dolphinGroup.add(dTail);

// ---------------------------------------------------------------------------
// Highly Detailed Fantasy Arcane Galleon (Independent Tilt & Yaw!)
// ---------------------------------------------------------------------------
const shipTiltGroup = new THREE.Group();
shipTiltGroup.position.set(-0.18, -0.3, 0);
interiorGroup.add(shipTiltGroup);

const shipYawGroup = new THREE.Group();
shipTiltGroup.add(shipYawGroup);

const shipBobGroup = new THREE.Group();
shipYawGroup.add(shipBobGroup);

const hullWoodMat = new THREE.MeshStandardMaterial({
  color: 0x8f3322,
  roughness: 0.48,
  metalness: 0.1,
});
const darkWoodMat = new THREE.MeshStandardMaterial({
  color: 0x3b1d0f,
  roughness: 0.62,
});
const deckWoodMat = new THREE.MeshStandardMaterial({
  color: 0xc9935b,
  roughness: 0.7,
});
const goldTrimMat = new THREE.MeshStandardMaterial({
  color: 0xfbbf24,
  metalness: 0.88,
  roughness: 0.22,
});
const lanternGlowMat = new THREE.MeshBasicMaterial({
  color: new THREE.Color(2.7, 1.95, 0.72),
});
const arcaneCrystalMat = new THREE.MeshBasicMaterial({
  color: new THREE.Color(0.55, 2.4, 2.8),
});

const plainSailMat = new THREE.MeshStandardMaterial({
  map: createFantasySailTexture(false),
  roughness: 0.72,
  side: THREE.DoubleSide,
});
const emblemSailMat = new THREE.MeshStandardMaterial({
  map: createFantasySailTexture(true),
  roughness: 0.7,
  side: THREE.DoubleSide,
});

// Sculpted Galleon Hull
const hullShape = new THREE.Shape();
hullShape.moveTo(-0.76, -0.05);
hullShape.quadraticCurveTo(-0.84, 0.18, -0.74, 0.34);
hullShape.lineTo(-0.38, 0.34);
hullShape.lineTo(-0.34, 0.2);
hullShape.lineTo(0.46, 0.2);
hullShape.quadraticCurveTo(0.76, 0.25, 0.92, 0.4);
hullShape.quadraticCurveTo(0.74, 0.02, 0.46, -0.14);
hullShape.lineTo(-0.54, -0.14);
hullShape.quadraticCurveTo(-0.72, -0.12, -0.76, -0.05);

const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
  depth: 0.38,
  bevelEnabled: true,
  bevelThickness: 0.08,
  bevelSize: 0.06,
  bevelSegments: 4,
});
hullGeo.center();
const hullMesh = new THREE.Mesh(hullGeo, hullWoodMat);
hullMesh.position.y = 0.05;
hullMesh.castShadow = true;
shipBobGroup.add(hullMesh);

// Dark Keel & Gold Filigree Trim Ribs along Hull
const keel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.07), darkWoodMat);
keel.position.set(0.02, -0.16, 0);
shipBobGroup.add(keel);

for (let i = 0; i < 6; i++) {
  const rx = -0.36 + i * 0.165;
  const rib = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.011, 6, 18, Math.PI), goldTrimMat);
  rib.rotation.y = Math.PI / 2;
  rib.rotation.x = Math.PI;
  rib.position.set(rx, 0.11, 0);
  shipBobGroup.add(rib);
}

// Main Deck, Forecastle & Helm (Ship's Wheel)
const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.032, 0.4), deckWoodMat);
mainDeck.position.set(0.04, 0.19, 0);
shipBobGroup.add(mainDeck);

const helmWheel = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 8, 16), goldTrimMat);
helmWheel.rotation.y = Math.PI / 2;
helmWheel.position.set(-0.36, 0.39, 0);
shipBobGroup.add(helmWheel);

// Deck Barrels & Miniature Brass Cannons
for (const [bx, bz] of [[-0.14, 0.12], [-0.18, 0.08], [0.22, -0.12]]) {
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.055, 10), darkWoodMat);
  barrel.position.set(bx, 0.23, bz);
  shipBobGroup.add(barrel);
}

for (let i = 0; i < 4; i++) {
  const cx = -0.22 + i * 0.18;
  for (const cz of [-0.235, 0.235]) {
    const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.017, 0.08, 8), goldTrimMat);
    cannon.rotation.x = Math.PI / 2;
    cannon.position.set(cx, 0.15, cz);
    shipBobGroup.add(cannon);
  }
}

// Ornate Multi-Tiered Stern Castle & Balcony
const sternCabin = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.21, 0.38), hullWoodMat);
sternCabin.position.set(-0.56, 0.29, 0);
shipBobGroup.add(sternCabin);

const sternRoof = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.42), goldTrimMat);
sternRoof.position.set(-0.56, 0.4, 0);
shipBobGroup.add(sternRoof);

// Balcony Balustrade at Stern
const balcony = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.38), goldTrimMat);
balcony.position.set(-0.78, 0.24, 0);
shipBobGroup.add(balcony);

// Glowing Arched Stained-Glass Cabin Windows (sides + rear)
for (const zSide of [-0.195, 0.195]) {
  for (let w = 0; w < 3; w++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.09), lanternGlowMat);
    win.position.set(-0.65 + w * 0.085, 0.29, zSide);
    if (zSide < 0) win.rotation.y = Math.PI;
    shipBobGroup.add(win);
  }
}
for (let w = -1; w <= 1; w++) {
  const rearWin = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.09), lanternGlowMat);
  rearWin.rotation.y = -Math.PI / 2;
  rearWin.position.set(-0.755, 0.31, w * 0.1);
  shipBobGroup.add(rearWin);
}

// Gold Trim Rails & Glowing Arcane Rune Crystals along Hull
const rail = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.028, 0.5), goldTrimMat);
rail.position.set(0.02, 0.21, 0);
shipBobGroup.add(rail);

for (let i = 0; i < 5; i++) {
  const px = -0.34 + i * 0.18;
  for (const pz of [-0.245, 0.245]) {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), arcaneCrystalMat);
    gem.scale.set(1, 1.35, 0.6);
    gem.position.set(px, 0.075, pz);
    shipBobGroup.add(gem);
  }
}

// Dragon-Crest Figurehead + Levitating Arcane Mana Crystal at Bow
const prowCrest = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), goldTrimMat);
prowCrest.rotation.z = -Math.PI * 0.28;
prowCrest.position.set(0.84, 0.34, 0);
shipBobGroup.add(prowCrest);

const bowCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), arcaneCrystalMat);
bowCrystal.scale.set(0.75, 1.45, 0.75);
bowCrystal.position.set(0.95, 0.44, 0);
shipBobGroup.add(bowCrystal);

// Bowsprit, Anchor & Hanging Arcane Lanterns
const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.028, 0.66, 10), darkWoodMat);
bowsprit.rotation.z = -Math.PI * 0.36;
bowsprit.position.set(0.94, 0.35, 0);
shipBobGroup.add(bowsprit);

const anchor = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 16, Math.PI), goldTrimMat);
anchor.position.set(0.6, 0.12, 0.24);
anchor.rotation.z = Math.PI;
shipBobGroup.add(anchor);

// Twin Golden Stern Lanterns + Bow Lantern
for (const lz of [-0.15, 0.15]) {
  const sl = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), lanternGlowMat);
  sl.position.set(-0.79, 0.44, lz);
  shipBobGroup.add(sl);
}
const bowLantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), lanternGlowMat);
bowLantern.position.set(1.22, 0.48, 0);
shipBobGroup.add(bowLantern);

// Billowing Fantasy Sails
function createBillowingSail(width, height, mat) {
  const geo = new THREE.PlaneGeometry(width, height, 10, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / (width * 0.5);
    const v = pos.getY(i) / (height * 0.5);
    const bulge = Math.cos(u * Math.PI * 0.5) * Math.cos(v * Math.PI * 0.5) * 0.115;
    pos.setZ(i, bulge);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.y = Math.PI / 2;
  mesh.castShadow = true;
  return mesh;
}

const mastSpecs = [
  { x: -0.46, height: 0.88, yBase: 0.36, crowNest: false, sails: [[0.34, 0.28, 0.52, false]] },
  { x: 0.02, height: 1.16, yBase: 0.19, crowNest: true, sails: [[0.48, 0.36, 0.48, true], [0.36, 0.28, 0.86, false]] },
  { x: 0.48, height: 0.96, yBase: 0.19, crowNest: true, sails: [[0.38, 0.3, 0.46, true], [0.28, 0.24, 0.78, false]] },
];

for (const spec of mastSpecs) {
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.025, spec.height, 10),
    darkWoodMat
  );
  mast.position.set(spec.x, spec.yBase + spec.height / 2, 0);
  mast.castShadow = true;
  shipBobGroup.add(mast);

  if (spec.crowNest) {
    const nest = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.038, 0.055, 12), darkWoodMat);
    nest.position.set(spec.x, spec.yBase + spec.height * 0.66, 0);
    shipBobGroup.add(nest);
  }

  for (const [sw, sh, sy, useEmblem] of spec.sails) {
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, sw + 0.08, 8), darkWoodMat);
    yard.rotation.x = Math.PI / 2;
    yard.position.set(spec.x, spec.yBase + sy + sh * 0.5, 0);
    shipBobGroup.add(yard);

    const sail = createBillowingSail(sw, sh, useEmblem ? emblemSailMat : plainSailMat);
    sail.position.set(spec.x + 0.025, spec.yBase + sy, 0);
    shipBobGroup.add(sail);
  }
}

// Swept-back Fantasy Spanker Sail on Mizzenmast
const spankerShape = new THREE.Shape();
spankerShape.moveTo(0, 0);
spankerShape.lineTo(-0.34, -0.05);
spankerShape.lineTo(-0.28, 0.32);
spankerShape.lineTo(0, 0.22);
spankerShape.closePath();
const spankerSail = new THREE.Mesh(new THREE.ShapeGeometry(spankerShape), plainSailMat);
spankerSail.position.set(-0.46, 0.56, 0);
shipBobGroup.add(spankerSail);

// Detailed Crisscrossing Rigging & Shrouds
const rigPts = [];
for (const spec of mastSpecs) {
  const topY = spec.yBase + spec.height * 0.92;
  for (const zSide of [-0.22, 0.22]) {
    rigPts.push(new THREE.Vector3(spec.x, topY, 0));
    rigPts.push(new THREE.Vector3(spec.x - 0.1, 0.21, zSide));
    rigPts.push(new THREE.Vector3(spec.x, topY, 0));
    rigPts.push(new THREE.Vector3(spec.x + 0.1, 0.21, zSide));
  }
}
// Stays between masts & bowsprit
rigPts.push(new THREE.Vector3(-0.46, 1.18, 0), new THREE.Vector3(0.02, 1.32, 0));
rigPts.push(new THREE.Vector3(0.02, 1.32, 0), new THREE.Vector3(0.48, 1.12, 0));
rigPts.push(new THREE.Vector3(0.48, 1.12, 0), new THREE.Vector3(1.18, 0.5, 0));
const rigGeo = new THREE.BufferGeometry().setFromPoints(rigPts);
shipBobGroup.add(new THREE.LineSegments(rigGeo, new THREE.LineBasicMaterial({ color: 0x3b2314 })));

// Two Large Triangular Jib Sails
for (const [jx, jy, jw, jh] of [
  [0.72, 0.62, 0.48, 0.44],
  [0.9, 0.5, 0.38, 0.34],
]) {
  const jibShape = new THREE.Shape();
  jibShape.moveTo(0, 0);
  jibShape.lineTo(jw, -jh * 0.46);
  jibShape.lineTo(0.04, jh * 0.56);
  jibShape.closePath();
  const jib = new THREE.Mesh(new THREE.ShapeGeometry(jibShape), plainSailMat);
  jib.position.set(jx - 0.18, jy, 0);
  shipBobGroup.add(jib);
}

// Flowing Crimson & Gold Fantasy Pennants at Mastheads
const pennantMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, side: THREE.DoubleSide });
const flagMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.085, 6, 1), pennantMat);
flagMesh.position.set(-0.1, 1.33, 0);
shipBobGroup.add(flagMesh);

const foreFlag = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.06, 4, 1), pennantMat);
foreFlag.position.set(0.4, 1.13, 0);
shipBobGroup.add(foreFlag);

// ---------------------------------------------------------------------------
// Arcane Mana Spores inside the Bottle + Warm Dust Motes in Room
// ---------------------------------------------------------------------------
const sporeCount = 48;
const sporePos = new Float32Array(sporeCount * 3);
const sporeAngles = new Float32Array(sporeCount);
const sporeRadii = new Float32Array(sporeCount);
for (let i = 0; i < sporeCount; i++) {
  sporeAngles[i] = Math.random() * Math.PI * 2;
  sporeRadii[i] = 0.35 + Math.random() * 0.85;
  sporePos[i * 3] = (Math.random() - 0.5) * 2.8;
  sporePos[i * 3 + 1] = -0.25 + Math.random() * 1.1;
  sporePos[i * 3 + 2] = (Math.random() - 0.5) * 1.1;
}
const sporeGeo = new THREE.BufferGeometry();
sporeGeo.setAttribute('position', new THREE.BufferAttribute(sporePos, 3));
const sporeMat = new THREE.PointsMaterial({
  map: glowTex,
  color: new THREE.Color(0.6, 2.2, 2.5),
  size: 0.085,
  transparent: true,
  opacity: 0.72,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const arcaneSpores = new THREE.Points(sporeGeo, sporeMat);
interiorGroup.add(arcaneSpores);

const dustCount = 80;
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  dustPos[i * 3] = (Math.random() - 0.5) * 10;
  dustPos[i * 3 + 1] = Math.random() * 5 - 1.2;
  dustPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({
  map: glowTex,
  color: new THREE.Color(2.0, 1.6, 0.8),
  size: 0.13,
  transparent: true,
  opacity: 0.5,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const dustParticles = new THREE.Points(dustGeo, dustMat);
scene.add(dustParticles);

// ---------------------------------------------------------------------------
// Ship State, Orientation-Aware Gyroscope & Mobile Landscape Support
// ---------------------------------------------------------------------------
const shipState = {
  targetRollDeg: 0,
  targetPitchDeg: 0,
  targetYawDeg: 0,
  currentRoll: 0,
  currentPitch: 0,
  currentYaw: 0,
  autoSpin: false,
  controlMode: 'ship',
  gyroEnabled: false,
  gyroBaselineBeta: null,
  gyroBaselineGamma: null,
  lastBeta: null,
  lastGamma: null,
  mysticNight: false,
};

const hud = document.getElementById('hud');
const toggleHudBtn = document.getElementById('btn-toggle-hud');
const modeShipBtn = document.getElementById('btn-mode-ship');
const modeOrbitBtn = document.getElementById('btn-mode-orbit');
const sliderRoll = document.getElementById('slider-roll');
const sliderPitch = document.getElementById('slider-pitch');
const sliderYaw = document.getElementById('slider-yaw');
const valRoll = document.getElementById('val-roll');
const valPitch = document.getElementById('val-pitch');
const valYaw = document.getElementById('val-yaw');
const gyroBtn = document.getElementById('btn-gyro');
const landscapeBtn = document.getElementById('btn-landscape');
const recenterBtn = document.getElementById('btn-recenter');
const atmosphereBtn = document.getElementById('btn-atmosphere');
const spinBtn = document.getElementById('btn-spin');
const gyroStatus = document.getElementById('gyro-status');

function syncSlidersFromState() {
  sliderRoll.value = shipState.targetRollDeg.toFixed(1);
  sliderPitch.value = shipState.targetPitchDeg.toFixed(1);
  const wrappedYaw = ((shipState.targetYawDeg + 180) % 360 + 360) % 360 - 180;
  sliderYaw.value = Math.round(wrappedYaw);
  valRoll.textContent = `${Math.round(shipState.targetRollDeg)}°`;
  valPitch.textContent = `${Math.round(shipState.targetPitchDeg)}°`;
  valYaw.textContent = `${Math.round(wrappedYaw)}°`;
}

toggleHudBtn.addEventListener('click', () => {
  hud.classList.toggle('collapsed');
});

modeShipBtn.addEventListener('click', () => {
  shipState.controlMode = 'ship';
  controls.enabled = false;
  modeShipBtn.classList.add('active');
  modeOrbitBtn.classList.remove('active');
});

modeOrbitBtn.addEventListener('click', () => {
  shipState.controlMode = 'orbit';
  controls.enabled = true;
  modeOrbitBtn.classList.add('active');
  modeShipBtn.classList.remove('active');
});

sliderRoll.addEventListener('input', (e) => {
  shipState.targetRollDeg = parseFloat(e.target.value);
  valRoll.textContent = `${Math.round(shipState.targetRollDeg)}°`;
});

sliderPitch.addEventListener('input', (e) => {
  shipState.targetPitchDeg = parseFloat(e.target.value);
  valPitch.textContent = `${Math.round(shipState.targetPitchDeg)}°`;
});

sliderYaw.addEventListener('input', (e) => {
  shipState.targetYawDeg = parseFloat(e.target.value);
  valYaw.textContent = `${Math.round(shipState.targetYawDeg)}°`;
});

let isDraggingShip = false;
let lastPointerX = 0;
let lastPointerY = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (shipState.controlMode !== 'ship') return;
  isDraggingShip = true;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!isDraggingShip || shipState.controlMode !== 'ship') return;
  const dx = e.clientX - lastPointerX;
  const dy = e.clientY - lastPointerY;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;

  if (e.shiftKey) {
    shipState.targetRollDeg = THREE.MathUtils.clamp(shipState.targetRollDeg + dx * 0.25, -35, 35);
  } else {
    shipState.targetYawDeg += dx * 0.45;
  }
  shipState.targetPitchDeg = THREE.MathUtils.clamp(shipState.targetPitchDeg + dy * 0.22, -30, 30);
  syncSlidersFromState();
});

window.addEventListener('pointerup', () => {
  isDraggingShip = false;
});

function getScreenOrientationAngle() {
  if (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === 'number') {
    return window.screen.orientation.angle;
  }
  return typeof window.orientation === 'number' ? window.orientation : 0;
}

function handleDeviceOrientation(e) {
  if (!shipState.gyroEnabled) return;
  if (e.beta === null || e.gamma === null) return;

  shipState.lastBeta = e.beta;
  shipState.lastGamma = e.gamma;

  if (shipState.gyroBaselineBeta === null || shipState.gyroBaselineGamma === null) {
    shipState.gyroBaselineBeta = e.beta;
    shipState.gyroBaselineGamma = e.gamma;
  }

  const dBeta = e.beta - shipState.gyroBaselineBeta;
  const dGamma = e.gamma - shipState.gyroBaselineGamma;
  const angle = ((getScreenOrientationAngle() % 360) + 360) % 360;

  let roll = dGamma;
  let pitch = dBeta;
  if (angle === 90) {
    roll = -dBeta;
    pitch = dGamma;
  } else if (angle === 270) {
    roll = dBeta;
    pitch = -dGamma;
  } else if (angle === 180) {
    roll = -dGamma;
    pitch = -dBeta;
  }

  shipState.targetRollDeg = THREE.MathUtils.clamp(roll, -35, 35);
  shipState.targetPitchDeg = THREE.MathUtils.clamp(pitch, -30, 30);
  syncSlidersFromState();

  gyroStatus.textContent = `📱 Nghiêng: ${Math.round(shipState.targetRollDeg)}° / ${Math.round(shipState.targetPitchDeg)}°`;
}

async function enableGyroscope() {
  if (typeof window.DeviceOrientationEvent === 'undefined') {
    gyroStatus.textContent = 'Thiết bị không hỗ trợ cảm biến nghiêng';
    gyroStatus.classList.remove('hidden');
    return;
  }

  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    try {
      const response = await DeviceOrientationEvent.requestPermission();
      if (response !== 'granted') {
        gyroStatus.textContent = 'Chưa cấp quyền cảm biến nghiêng';
        gyroStatus.classList.remove('hidden');
        return;
      }
    } catch {
      gyroStatus.textContent = 'Không thể bật cảm biến trên trình duyệt này';
      gyroStatus.classList.remove('hidden');
      return;
    }
  }

  shipState.gyroEnabled = true;
  shipState.gyroBaselineBeta = null;
  shipState.gyroBaselineGamma = null;
  window.addEventListener('deviceorientation', handleDeviceOrientation);
  gyroBtn.textContent = '📱 Cảm biến: Bật';
  gyroBtn.classList.add('active-glow');
  gyroStatus.textContent = '📱 Đang theo dõi chuyển động điện thoại...';
  gyroStatus.classList.remove('hidden');
}

function disableGyroscope() {
  shipState.gyroEnabled = false;
  window.removeEventListener('deviceorientation', handleDeviceOrientation);
  gyroBtn.textContent = '📱 Cảm biến: Tắt';
  gyroBtn.classList.remove('active-glow');
  gyroStatus.classList.add('hidden');
}

gyroBtn.addEventListener('click', () => {
  if (shipState.gyroEnabled) disableGyroscope();
  else enableGyroscope();
});

// Landscape Fullscreen Mode Button for Mobile
landscapeBtn.addEventListener('click', async () => {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
    if (screen.orientation && screen.orientation.lock) {
      const isCurrentlyLandscape = window.innerWidth > window.innerHeight;
      await screen.orientation.lock(isCurrentlyLandscape ? 'portrait' : 'landscape');
      landscapeBtn.textContent = isCurrentlyLandscape ? '📲 Xoay ngang' : '📱 Xoay dọc';
    } else {
      gyroStatus.textContent = 'Hãy xoay ngang điện thoại để xem toàn màn hình';
      gyroStatus.classList.remove('hidden');
    }
  } catch {
    gyroStatus.textContent = 'Hãy xoay ngang điện thoại để xem toàn màn hình';
    gyroStatus.classList.remove('hidden');
  }
});

recenterBtn.addEventListener('click', () => {
  if (shipState.gyroEnabled && shipState.lastBeta !== null) {
    shipState.gyroBaselineBeta = shipState.lastBeta;
    shipState.gyroBaselineGamma = shipState.lastGamma;
  }
  shipState.targetRollDeg = 0;
  shipState.targetPitchDeg = 0;
  shipState.targetYawDeg = 0;
  syncSlidersFromState();
  resetCameraPosition();
  controls.target.set(0.12, -0.08, 0);
  controls.update();
});

atmosphereBtn.addEventListener('click', () => {
  shipState.mysticNight = !shipState.mysticNight;
  if (shipState.mysticNight) {
    atmosphereBtn.textContent = '☀️ Ban ngày';
    scene.background.setHex(0x161c2e);
    scene.fog.color.setHex(0x141a2b);
    ambientLight.intensity = 0.35;
    hemiLight.intensity = 0.25;
    keyLight.intensity = 18;
    sunMat.color.setRGB(1.4, 2.0, 2.8);
    bloomPass.strength = 0.62;
  } else {
    atmosphereBtn.textContent = '🌙 Đêm huyền bí';
    scene.background.setHex(0x8e7259);
    scene.fog.color.setHex(0x7c6049);
    ambientLight.intensity = 0.85;
    hemiLight.intensity = 0.65;
    keyLight.intensity = 52;
    sunMat.color.setRGB(2.5, 2.0, 0.85);
    bloomPass.strength = 0.38;
  }
});

spinBtn.addEventListener('click', () => {
  shipState.autoSpin = !shipState.autoSpin;
  spinBtn.textContent = `🧭 Tự xoay: ${shipState.autoSpin ? 'Bật' : 'Tắt'}`;
});

if (
  typeof window.DeviceOrientationEvent !== 'undefined' &&
  typeof DeviceOrientationEvent.requestPermission !== 'function' &&
  /Mobi|Android/i.test(navigator.userAgent)
) {
  enableGyroscope();
}

function handleResizeAndOrientation() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  composer.setSize(window.innerWidth, window.innerHeight);
  resetCameraPosition();
  if (shipState.gyroEnabled) {
    shipState.gyroBaselineBeta = null;
    shipState.gyroBaselineGamma = null;
  }
}

window.addEventListener('resize', handleResizeAndOrientation);
window.addEventListener('orientationchange', () => {
  setTimeout(handleResizeAndOrientation, 120);
});

// ---------------------------------------------------------------------------
// Animation Loop
// ---------------------------------------------------------------------------
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (shipState.autoSpin) {
    shipState.targetYawDeg += delta * 28;
    syncSlidersFromState();
  }

  const targetRollRad = THREE.MathUtils.degToRad(-shipState.targetRollDeg);
  const targetPitchRad = THREE.MathUtils.degToRad(shipState.targetPitchDeg);
  const targetYawRad = THREE.MathUtils.degToRad(shipState.targetYawDeg);

  shipState.currentRoll = THREE.MathUtils.lerp(shipState.currentRoll, targetRollRad, 0.12);
  shipState.currentPitch = THREE.MathUtils.lerp(shipState.currentPitch, targetPitchRad, 0.12);
  shipState.currentYaw = THREE.MathUtils.lerp(shipState.currentYaw, targetYawRad, 0.12);

  shipTiltGroup.rotation.z = shipState.currentRoll;
  shipTiltGroup.rotation.x = shipState.currentPitch;
  shipYawGroup.rotation.y = shipState.currentYaw;

  shipBobGroup.position.y = Math.sin(t * 2.1) * 0.028;
  shipBobGroup.rotation.z = Math.sin(t * 1.6) * 0.035;
  shipBobGroup.rotation.x = Math.cos(t * 1.9) * 0.025;

  // Levitating bow arcane crystal gentle bob & spin
  bowCrystal.position.y = 0.44 + Math.sin(t * 3.2) * 0.025;
  bowCrystal.rotation.y = t * 1.4;

  // Fluttering fantasy pennants
  flagMesh.rotation.y = Math.sin(t * 7.5) * 0.24;
  foreFlag.rotation.y = Math.sin(t * 8.2 + 1.0) * 0.22;

  waterPivot.rotation.z = THREE.MathUtils.lerp(waterPivot.rotation.z, shipState.currentRoll * 0.38, 0.1);
  waterPivot.rotation.x = THREE.MathUtils.lerp(waterPivot.rotation.x, shipState.currentPitch * 0.38, 0.1);

  charmPivot.rotation.z = THREE.MathUtils.lerp(
    charmPivot.rotation.z,
    shipState.currentRoll * 0.55 + Math.sin(t * 1.7) * 0.04,
    0.1
  );
  charmPivot.rotation.x = THREE.MathUtils.lerp(charmPivot.rotation.x, shipState.currentPitch * 0.55, 0.1);

  for (let i = 0; i < waterPosAttr.count; i++) {
    if (!waterActive[i]) continue;
    const [bx, bz] = waterBaseXZ[i];
    const wave =
      Math.sin(bx * 3.1 + t * 2.2) * 0.038 +
      Math.cos(bz * 4.2 + t * 1.8) * 0.022;
    waterPosAttr.setY(i, wave);
  }
  waterPosAttr.needsUpdate = true;
  waterGeo.computeVertexNormals();

  const jumpCycle = (t * 0.65) % (Math.PI * 2);
  if (jumpCycle < Math.PI) {
    const arc = Math.sin(jumpCycle);
    dolphinGroup.position.y = arc * 0.38 - 0.05;
    dolphinGroup.position.x = Math.cos(jumpCycle) * -0.15;
    dolphinGroup.rotation.z = Math.cos(jumpCycle) * 0.78;
    dolphinGroup.visible = true;
  } else {
    dolphinGroup.position.y = -0.22;
    dolphinGroup.visible = false;
  }

  for (const c of clouds) {
    c.group.position.x = c.baseX + Math.sin(t * 0.35 + c.phase) * 0.06;
  }

  // Swirling arcane mana spores inside the bottle
  const sAttr = sporeGeo.getAttribute('position');
  for (let i = 0; i < sporeCount; i++) {
    sporeAngles[i] += delta * 0.4;
    let y = sAttr.array[i * 3 + 1] + delta * 0.16;
    if (y > 0.95) y = -0.32;
    sAttr.array[i * 3 + 1] = y;
    sAttr.array[i * 3 + 2] = Math.sin(sporeAngles[i]) * sporeRadii[i] * 0.65;
  }
  sAttr.needsUpdate = true;

  dustParticles.rotation.y = t * 0.025;

  if (controls.enabled) {
    controls.update();
  }
  composer.render();
}

animate();

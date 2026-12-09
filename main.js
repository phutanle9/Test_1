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
function createWoodTexture(baseHex = '#6e472b', grainHex = '#4a2c18', repeatX = 2, repeatY = 2) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const alpha = 0.06 + Math.abs(Math.sin(y * 0.045)) * 0.14;
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1 + (y % 5 === 0 ? 1.2 : 0.4);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + y * 0.05) * 4);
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

function createCorkTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c4935a';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 0.8 + Math.random() * 3.2;
    ctx.fillStyle = Math.random() > 0.45 ? 'rgba(92, 54, 24, 0.38)' : 'rgba(235, 198, 145, 0.35)';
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

function createGlowTexture(inner = 'rgba(255, 252, 225, 1)', mid = 'rgba(255, 190, 90, 0.7)') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.28, mid);
  grad.addColorStop(0.62, 'rgba(255, 140, 50, 0.16)');
  grad.addColorStop(1, 'rgba(255, 90, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

// ---------------------------------------------------------------------------
// Scene, Camera, Renderer & Post-processing
// ---------------------------------------------------------------------------
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x160d08, 0.032);

const camera = new THREE.PerspectiveCamera(
  42,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

function resetCameraPosition() {
  const isPortrait = window.innerHeight > window.innerWidth;
  camera.position.set(0.15, isPortrait ? 0.95 : 0.75, isPortrait ? 8.2 : 6.1);
}
resetCameraPosition();

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
document.body.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.42,
  0.6,
  0.82
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Warm Studio IBL
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const roomEnv = new RoomEnvironment();
scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
scene.environmentIntensity = 0.75;
roomEnv.dispose();
pmremGenerator.dispose();

// OrbitControls (disabled by default when in Ship Control mode so the bottle stays still!)
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0.1, -0.05, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 3.5;
controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI * 0.56;
controls.enabled = false;

// ---------------------------------------------------------------------------
// Cozy Workshop Lighting
// ---------------------------------------------------------------------------
const ambientLight = new THREE.AmbientLight(0xffe8cc, 0.55);
scene.add(ambientLight);

const keyLight = new THREE.SpotLight(0xfff1d6, 48, 22, Math.PI * 0.32, 0.55, 1.4);
keyLight.position.set(3.5, 6.2, 5.2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.bias = -0.0003;
keyLight.target.position.set(0, -0.2, 0);
scene.add(keyLight, keyLight.target);

const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.85);
rimLight.position.set(-4.5, 3.0, -4.0);
scene.add(rimLight);

const warmBackLight = new THREE.PointLight(0xffa94d, 4.5, 12, 1.5);
warmBackLight.position.set(2.8, 2.2, -3.2);
scene.add(warmBackLight);

// ---------------------------------------------------------------------------
// Cozy Wooden Desk & Background Fairy String Lights
// ---------------------------------------------------------------------------
const deskTex = createWoodTexture('#7c4f2b', '#4d2d16', 4, 3);
const deskMat = new THREE.MeshPhysicalMaterial({
  map: deskTex,
  roughness: 0.45,
  metalness: 0.05,
  clearcoat: 0.25,
  clearcoatRoughness: 0.35,
});
const desk = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 0.28, 64), deskMat);
desk.position.y = -1.69;
desk.receiveShadow = true;
scene.add(desk);

// Background warm string lights
const stringGroup = new THREE.Group();
scene.add(stringGroup);
const bulbPoints = [];
for (let i = 0; i <= 10; i++) {
  const t = i / 10;
  const x = -5.5 + t * 11;
  const y = 3.2 - Math.sin(t * Math.PI) * 1.15;
  const z = -4.8;
  bulbPoints.push(new THREE.Vector3(x, y, z));

  if (i > 0 && i < 10) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 12, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.85, 0.85) })
    );
    bulb.position.set(x, y - 0.08, z);
    stringGroup.add(bulb);
  }
}
const wireCurve = new THREE.CatmullRomCurve3(bulbPoints);
const wireGeo = new THREE.TubeGeometry(wireCurve, 32, 0.012, 6, false);
const wireMesh = new THREE.Mesh(wireGeo, new THREE.MeshBasicMaterial({ color: 0x2b1b12 }));
stringGroup.add(wireMesh);

// ---------------------------------------------------------------------------
// Bottle Profile Helper (used by both glass shell & interior ocean)
// ---------------------------------------------------------------------------
function getBottleInnerRadius(x) {
  if (x < -2.42) return 0;
  if (x < -2.05) {
    // Rounded bottom heel
    const t = (x - -2.42) / 0.37;
    return 1.2 * Math.sin(t * Math.PI * 0.5);
  }
  if (x <= 1.2) {
    return 1.2;
  }
  if (x <= 1.92) {
    // Smooth shoulder taper
    const t = (x - 1.2) / 0.72;
    const smooth = t * t * (3 - 2 * t);
    return THREE.MathUtils.lerp(1.2, 0.38, smooth);
  }
  if (x <= 2.58) {
    return 0.38;
  }
  return 0;
}

// ---------------------------------------------------------------------------
// Static Bottle & Wooden Stand Group ("Cái chai đứng yên")
// ---------------------------------------------------------------------------
const bottleAnchor = new THREE.Group();
scene.add(bottleAnchor);

// Wooden Cradle Stand
const standWoodTex = createWoodTexture('#8a5a36', '#56331b', 2, 2);
const standMat = new THREE.MeshStandardMaterial({
  map: standWoodTex,
  roughness: 0.52,
  metalness: 0.06,
});

function createCradleSupport(xPos) {
  const group = new THREE.Group();
  group.position.set(xPos, -1.25, 0);

  // Curved saddle block carved out to hold the bottle
  const shape = new THREE.Shape();
  shape.moveTo(-1.05, -0.3);
  shape.lineTo(1.05, -0.3);
  shape.lineTo(0.92, 0.38);
  // Concave arc cradling the bottle (radius ~1.26)
  shape.absarc(0, 1.25, 1.26, -Math.PI * 0.24, -Math.PI * 0.76, true);
  shape.lineTo(-0.92, 0.38);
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
bottleAnchor.add(createCradleSupport(0.88));

// Stretcher bars connecting the two cradle supports
for (const zOff of [-0.55, 0.55]) {
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.16), standMat);
  bar.position.set(-0.12, -1.42, zOff);
  bar.castShadow = true;
  bar.receiveShadow = true;
  bottleAnchor.add(bar);
}

// Glass Bottle (LatheGeometry rotated horizontally along X)
const lathePoints = [];
const steps = 60;
for (let i = 0; i <= steps; i++) {
  const t = i / steps;
  const x = THREE.MathUtils.lerp(-2.48, 2.55, t);
  let r = getBottleInnerRadius(x) + 0.06;
  if (x < -2.44) r = Math.max(0.01, (x + 2.48) * 6);
  lathePoints.push(new THREE.Vector2(r, x));
}
// Bottle lip at the mouth
lathePoints.push(new THREE.Vector2(0.51, 2.56));
lathePoints.push(new THREE.Vector2(0.52, 2.68));
lathePoints.push(new THREE.Vector2(0.45, 2.71));
lathePoints.push(new THREE.Vector2(0.39, 2.66));

const bottleGeo = new THREE.LatheGeometry(lathePoints, 72);
const bottleMat = new THREE.MeshPhysicalMaterial({
  color: 0xe6f7ff,
  transparent: true,
  opacity: 0.22,
  roughness: 0.05,
  metalness: 0.02,
  ior: 1.5,
  reflectivity: 0.95,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
  envMapIntensity: 1.65,
  depthWrite: false,
  side: THREE.FrontSide,
});
const bottleMesh = new THREE.Mesh(bottleGeo, bottleMat);
bottleMesh.rotation.z = -Math.PI / 2;
bottleMesh.renderOrder = 10;
bottleAnchor.add(bottleMesh);

// Subtle inner glass rim highlight
const innerRimMat = new THREE.MeshBasicMaterial({
  color: 0xdbeafe,
  transparent: true,
  opacity: 0.09,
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
  roughness: 0.88,
  metalness: 0.02,
});
const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.36, 0.66, 36), corkMat);
cork.rotation.z = -Math.PI / 2;
cork.position.set(2.68, 0, 0);
cork.castShadow = true;
bottleAnchor.add(cork);

// Coiled Hemp Rope around Neck
const ropeMat = new THREE.MeshStandardMaterial({
  color: 0xc29b66,
  roughness: 0.86,
  metalness: 0.02,
});
for (let i = 0; i < 5; i++) {
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.465, 0.036, 12, 36), ropeMat);
  coil.rotation.y = Math.PI / 2;
  coil.position.set(2.12 + i * 0.072, 0, 0);
  coil.castShadow = true;
  bottleAnchor.add(coil);
}

// Hanging Brass Compass Charm (swings gently with ship tilt / gyroscope!)
const charmPivot = new THREE.Group();
charmPivot.position.set(2.26, -0.45, 0);
bottleAnchor.add(charmPivot);

const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), ropeMat);
cord.position.y = -0.17;
charmPivot.add(cord);

const brassMat = new THREE.MeshStandardMaterial({
  color: 0xfbbf24,
  metalness: 0.88,
  roughness: 0.24,
});
const compassRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 10, 28), brassMat);
compassRing.position.y = -0.43;
charmPivot.add(compassRing);

for (let i = 0; i < 4; i++) {
  const starArm = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), brassMat);
  starArm.scale.set(0.45, 3.2, 0.45);
  starArm.position.y = -0.43;
  starArm.rotation.z = (i * Math.PI) / 4;
  charmPivot.add(starArm);
}

// ---------------------------------------------------------------------------
// Interior Diorama: Sun, Clouds, Ocean Waves, Ship & Jumping Dolphin
// ---------------------------------------------------------------------------
const interiorGroup = new THREE.Group();
bottleAnchor.add(interiorGroup);

// Glowing Sun inside the upper-right of the bottle
const glowTex = createGlowTexture();
const sunMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.19, 24, 24),
  new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 0.75) })
);
sunMesh.position.set(0.85, 0.68, -0.35);
interiorGroup.add(sunMesh);

const sunHalo = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
sunHalo.position.copy(sunMesh.position);
sunHalo.scale.set(1.05, 1.05, 1);
interiorGroup.add(sunHalo);

// Fluffy 3D Clouds
const cloudMat = new THREE.MeshStandardMaterial({
  color: 0xf8fafc,
  roughness: 0.9,
  metalness: 0.0,
});
const clouds = [];
function createCloud(x, y, z, scale = 1) {
  const g = new THREE.Group();
  const puffs = [
    [0, 0, 0, 0.14],
    [-0.12, -0.02, 0.02, 0.1],
    [0.13, -0.02, -0.02, 0.11],
    [0.04, 0.06, 0.02, 0.1],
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
createCloud(-1.25, 0.62, -0.25, 1.05);
createCloud(-0.45, 0.82, -0.35, 0.72);
createCloud(1.15, 0.42, -0.22, 0.88);

// ---------------------------------------------------------------------------
// Dynamic Ocean Surface (clamped cleanly inside bottle inner radius)
// ---------------------------------------------------------------------------
const waterPivot = new THREE.Group();
waterPivot.position.set(0, -0.34, 0);
interiorGroup.add(waterPivot);

const waterSegX = 36;
const waterSegZ = 18;
const waterGeo = new THREE.PlaneGeometry(3.95, 2.2, waterSegX, waterSegZ);
waterGeo.rotateX(-Math.PI / 2);

const waterPosAttr = waterGeo.attributes.position;
const waterBaseXZ = [];
const waterActive = [];

for (let i = 0; i < waterPosAttr.count; i++) {
  let x = waterPosAttr.getX(i) - 0.15;
  let z = waterPosAttr.getZ(i);
  const maxR = Math.max(0.05, getBottleInnerRadius(x) - 0.05);
  const yFloor = -0.34;
  // Cross-section chord width at y = -0.34 inside circle of radius maxR
  const maxZ = Math.sqrt(Math.max(0.001, maxR * maxR - yFloor * yFloor));
  if (Math.abs(z) > maxZ) {
    z = Math.sign(z) * maxZ;
  }
  waterPosAttr.setX(i, x);
  waterPosAttr.setZ(i, z);
  waterBaseXZ.push([x, z, maxZ]);
  waterActive.push(maxR > 0.35);
}
waterGeo.computeVertexNormals();

const waterMat = new THREE.MeshPhysicalMaterial({
  color: 0x0ea5a5,
  emissive: 0x064e5b,
  emissiveIntensity: 0.25,
  roughness: 0.14,
  metalness: 0.05,
  clearcoat: 0.92,
  clearcoatRoughness: 0.08,
  transparent: true,
  opacity: 0.88,
  side: THREE.DoubleSide,
});
const waterMesh = new THREE.Mesh(waterGeo, waterMat);
waterMesh.receiveShadow = true;
waterPivot.add(waterMesh);

// Deep water lower volume fill so the bottom of the bottle looks rich teal
const deepWaterGeo = new THREE.CylinderGeometry(1.17, 1.17, 3.25, 48, 1, false, -Math.PI * 0.4, Math.PI * 0.8);
deepWaterGeo.rotateZ(-Math.PI / 2);
deepWaterGeo.rotateX(Math.PI);
const deepWaterMat = new THREE.MeshPhysicalMaterial({
  color: 0x075968,
  roughness: 0.25,
  transparent: true,
  opacity: 0.72,
});
const deepWater = new THREE.Mesh(deepWaterGeo, deepWaterMat);
deepWater.position.set(-0.42, -0.02, 0);
waterPivot.add(deepWater);

// Dramatic Curling Wave on the left (matching the reference image!)
const foamMat = new THREE.MeshStandardMaterial({
  color: 0xf0f9ff,
  roughness: 0.55,
  metalness: 0.0,
});
const waveCurlGroup = new THREE.Group();
waveCurlGroup.position.set(-1.52, 0.06, -0.05);
waterPivot.add(waveCurlGroup);

const waveBody = new THREE.Mesh(
  new THREE.TorusGeometry(0.28, 0.11, 14, 24, Math.PI * 1.15),
  waterMat
);
waveBody.rotation.z = Math.PI * 0.15;
waveCurlGroup.add(waveBody);

for (let i = 0; i < 6; i++) {
  const foam = new THREE.Mesh(new THREE.SphereGeometry(0.065 + (i % 2) * 0.02, 10, 10), foamMat);
  const a = 0.7 + i * 0.34;
  foam.position.set(Math.cos(a) * 0.28, Math.sin(a) * 0.28, (Math.random() - 0.5) * 0.12);
  waveCurlGroup.add(foam);
}

// ---------------------------------------------------------------------------
// Jumping Dolphin
// ---------------------------------------------------------------------------
const dolphinPivot = new THREE.Group();
dolphinPivot.position.set(0.95, -0.34, 0.16);
interiorGroup.add(dolphinPivot);

const dolphinGroup = new THREE.Group();
dolphinPivot.add(dolphinGroup);

const dolphinMat = new THREE.MeshPhysicalMaterial({
  color: 0x60a5fa,
  roughness: 0.25,
  clearcoat: 0.8,
});
const dBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.18, 8, 14), dolphinMat);
dBody.rotation.z = Math.PI / 2;
dolphinGroup.add(dBody);

const dSnout = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 10), dolphinMat);
dSnout.rotation.z = -Math.PI / 2;
dSnout.position.set(0.14, -0.01, 0);
dolphinGroup.add(dSnout);

const dFin = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.065, 6), dolphinMat);
dFin.position.set(-0.01, 0.06, 0);
dFin.rotation.z = 0.35;
dolphinGroup.add(dFin);

const dTail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.09), dolphinMat);
dTail.position.set(-0.14, 0.01, 0);
dolphinGroup.add(dTail);

// ---------------------------------------------------------------------------
// Detailed 3D Sailing Ship (Independent Tilt & Yaw!)
// ---------------------------------------------------------------------------
// shipTiltGroup handles screen-relative Roll (Z) and Pitch (X),
// shipYawGroup inside handles independent 360° Yaw (Y) rotation!
const shipTiltGroup = new THREE.Group();
shipTiltGroup.position.set(-0.16, -0.26, 0);
interiorGroup.add(shipTiltGroup);

const shipYawGroup = new THREE.Group();
shipTiltGroup.add(shipYawGroup);

const shipBobGroup = new THREE.Group();
shipYawGroup.add(shipBobGroup);

// Ship Materials
const hullWoodMat = new THREE.MeshStandardMaterial({
  color: 0x8b3a22,
  roughness: 0.55,
  metalness: 0.08,
});
const darkWoodMat = new THREE.MeshStandardMaterial({
  color: 0x4a2511,
  roughness: 0.65,
});
const deckWoodMat = new THREE.MeshStandardMaterial({
  color: 0xc28e5c,
  roughness: 0.72,
});
const sailMat = new THREE.MeshStandardMaterial({
  color: 0xfff8e7,
  roughness: 0.75,
  side: THREE.DoubleSide,
});
const goldTrimMat = new THREE.MeshStandardMaterial({
  color: 0xfbbf24,
  metalness: 0.85,
  roughness: 0.25,
});
const lanternGlowMat = new THREE.MeshBasicMaterial({
  color: new THREE.Color(2.6, 1.85, 0.65),
});

// Hull (sculpted with curved profile)
const hullShape = new THREE.Shape();
hullShape.moveTo(-0.72, -0.06);
hullShape.quadraticCurveTo(-0.78, 0.14, -0.68, 0.28);
hullShape.lineTo(-0.38, 0.28);
hullShape.lineTo(-0.34, 0.18);
hullShape.lineTo(0.44, 0.18);
hullShape.quadraticCurveTo(0.72, 0.22, 0.84, 0.34);
hullShape.quadraticCurveTo(0.7, 0.02, 0.45, -0.14);
hullShape.lineTo(-0.5, -0.14);
hullShape.quadraticCurveTo(-0.68, -0.12, -0.72, -0.06);

const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
  depth: 0.34,
  bevelEnabled: true,
  bevelThickness: 0.07,
  bevelSize: 0.05,
  bevelSegments: 4,
});
hullGeo.center();
const hullMesh = new THREE.Mesh(hullGeo, hullWoodMat);
hullMesh.position.y = 0.04;
hullMesh.castShadow = true;
shipBobGroup.add(hullMesh);

// Deck planks
const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.03, 0.36), deckWoodMat);
mainDeck.position.set(0.04, 0.18, 0);
shipBobGroup.add(mainDeck);

// Raised Stern Cabin
const sternCabin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.34), hullWoodMat);
sternCabin.position.set(-0.54, 0.27, 0);
shipBobGroup.add(sternCabin);

// Glowing Stern Windows
for (const zSide of [-0.175, 0.175]) {
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.07), lanternGlowMat);
  win.position.set(-0.54, 0.27, zSide);
  if (zSide < 0) win.rotation.y = Math.PI;
  shipBobGroup.add(win);
}

// Gold Trim Rails & Brass Portholes
const railGeo = new THREE.BoxGeometry(1.12, 0.025, 0.44);
const rail = new THREE.Mesh(railGeo, goldTrimMat);
rail.position.set(0.02, 0.195, 0);
shipBobGroup.add(rail);

for (let i = 0; i < 5; i++) {
  const px = -0.32 + i * 0.18;
  for (const pz of [-0.215, 0.215]) {
    const porthole = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 16), goldTrimMat);
    porthole.position.set(px, 0.07, pz);
    shipBobGroup.add(porthole);
  }
}

// Bowsprit (front spar)
const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, 0.56, 10), darkWoodMat);
bowsprit.rotation.z = -Math.PI * 0.36;
bowsprit.position.set(0.88, 0.32, 0);
shipBobGroup.add(bowsprit);

// Hanging Anchor on Starboard Bow
const anchor = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 8, 16, Math.PI), goldTrimMat);
anchor.position.set(0.54, 0.12, 0.22);
anchor.rotation.z = Math.PI;
shipBobGroup.add(anchor);

// Warm Stern & Bow Lanterns
const sternLantern = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), lanternGlowMat);
sternLantern.position.set(-0.74, 0.4, 0);
shipBobGroup.add(sternLantern);

const bowLantern = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), lanternGlowMat);
bowLantern.position.set(1.12, 0.42, 0);
shipBobGroup.add(bowLantern);

// Helper to create curved billowing square sail
function createBillowingSail(width, height) {
  const geo = new THREE.PlaneGeometry(width, height, 10, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / (width * 0.5);
    const v = pos.getY(i) / (height * 0.5);
    // Curve forward (+X when rotated)
    const bulge = Math.cos(u * Math.PI * 0.5) * Math.cos(v * Math.PI * 0.5) * 0.085;
    pos.setZ(i, bulge);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, sailMat);
  mesh.rotation.y = Math.PI / 2;
  mesh.castShadow = true;
  return mesh;
}

// 3 Masts (Mizzen, Main, Fore)
const mastSpecs = [
  { x: -0.44, height: 0.78, yBase: 0.34, sails: [[0.28, 0.24, 0.52]] },
  { x: 0.02, height: 1.02, yBase: 0.18, sails: [[0.38, 0.28, 0.48], [0.3, 0.24, 0.8]] },
  { x: 0.46, height: 0.86, yBase: 0.18, sails: [[0.32, 0.26, 0.45], [0.24, 0.2, 0.73]] },
];

for (const spec of mastSpecs) {
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.022, spec.height, 10),
    darkWoodMat
  );
  mast.position.set(spec.x, spec.yBase + spec.height / 2, 0);
  mast.castShadow = true;
  shipBobGroup.add(mast);

  for (const [sw, sh, sy] of spec.sails) {
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, sw + 0.08, 8), darkWoodMat);
    yard.rotation.x = Math.PI / 2;
    yard.position.set(spec.x, spec.yBase + sy + sh * 0.5, 0);
    shipBobGroup.add(yard);

    const sail = createBillowingSail(sw, sh);
    sail.position.set(spec.x + 0.02, spec.yBase + sy, 0);
    shipBobGroup.add(sail);
  }
}

// Triangular Jib Sails on the bowsprit
for (const [jx, jy, jw, jh] of [
  [0.74, 0.56, 0.42, 0.38],
  [0.88, 0.47, 0.34, 0.28],
]) {
  const jibShape = new THREE.Shape();
  jibShape.moveTo(0, 0);
  jibShape.lineTo(jw, -jh * 0.45);
  jibShape.lineTo(0.04, jh * 0.55);
  jibShape.closePath();
  const jib = new THREE.Mesh(new THREE.ShapeGeometry(jibShape), sailMat);
  jib.position.set(jx - 0.18, jy, 0);
  shipBobGroup.add(jib);
}

// Red Flag at Mainmast Top
const flagMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(0.14, 0.075),
  new THREE.MeshStandardMaterial({ color: 0xe11d48, side: THREE.DoubleSide })
);
flagMesh.position.set(-0.05, 1.18, 0);
shipBobGroup.add(flagMesh);

// Festive Birthday Bunting Flags between Masts
const buntingColors = [0xf472b6, 0xfbbf24, 0x38bdf8, 0x4ade80, 0xfb7185, 0xa78bfa];
const buntingLinePts = [
  new THREE.Vector3(-0.44, 1.06, 0),
  new THREE.Vector3(0.02, 1.16, 0),
  new THREE.Vector3(0.46, 0.98, 0),
];
const buntingGeo = new THREE.BufferGeometry().setFromPoints(buntingLinePts);
shipBobGroup.add(new THREE.Line(buntingGeo, new THREE.LineBasicMaterial({ color: 0x3b2314 })));

for (let i = 0; i < 9; i++) {
  const t = (i + 1) / 10;
  const x = THREE.MathUtils.lerp(-0.42, 0.44, t);
  const y = 1.13 - Math.abs(x - 0.02) * 0.25;
  const pennant = new THREE.Mesh(
    new THREE.ConeGeometry(0.024, 0.055, 3),
    new THREE.MeshStandardMaterial({ color: buntingColors[i % buntingColors.length] })
  );
  pennant.rotation.z = Math.PI;
  pennant.position.set(x, y - 0.025, 0);
  shipBobGroup.add(pennant);
}

// ---------------------------------------------------------------------------
// Golden Dust & Birthday Confetti
// ---------------------------------------------------------------------------
const dustCount = 90;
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
  size: 0.14,
  transparent: true,
  opacity: 0.65,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const dustParticles = new THREE.Points(dustGeo, dustMat);
scene.add(dustParticles);

const confettiGroup = new THREE.Group();
scene.add(confettiGroup);
const confettiPieces = [];
const confettiPalette = [0xf472b6, 0xfbbf24, 0x38bdf8, 0x4ade80, 0xc084fc, 0xfb7185];

function spawnConfetti(amount = 110) {
  for (let i = 0; i < amount; i++) {
    const piece = new THREE.Mesh(
      new THREE.PlaneGeometry(0.09, 0.048),
      new THREE.MeshStandardMaterial({
        color: confettiPalette[i % confettiPalette.length],
        emissive: confettiPalette[i % confettiPalette.length],
        emissiveIntensity: 0.4,
        roughness: 0.25,
        side: THREE.DoubleSide,
      })
    );
    piece.position.set((Math.random() - 0.5) * 3.8, 2.2 + Math.random() * 0.8, (Math.random() - 0.5) * 2.2);
    confettiGroup.add(piece);
    confettiPieces.push({
      mesh: piece,
      vx: (Math.random() - 0.5) * 3.5,
      vy: 1.4 + Math.random() * 2.4,
      vz: (Math.random() - 0.5) * 3.2,
      rx: (Math.random() - 0.5) * 9,
      ry: (Math.random() - 0.5) * 9,
      life: 1.0,
    });
  }
}

// ---------------------------------------------------------------------------
// Web Audio Happy Birthday Chime
// ---------------------------------------------------------------------------
let audioCtx = null;
let musicPlaying = false;
let musicTimer = null;
const melody = [
  [261.63, 0.3], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [349.23, 0.5], [329.63, 0.9],
  [261.63, 0.3], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [392.0, 0.5], [349.23, 0.9],
  [261.63, 0.3], [261.63, 0.2], [523.25, 0.5], [440.0, 0.5], [349.23, 0.5], [329.63, 0.5], [293.66, 0.8],
  [466.16, 0.3], [466.16, 0.2], [440.0, 0.5], [349.23, 0.5], [392.0, 0.5], [349.23, 1.0],
];

function playNote(freq, duration) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.11, audioCtx.currentTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration + 0.02);
}

function scheduleMelody(step = 0) {
  if (!musicPlaying) return;
  const [freq, dur] = melody[step % melody.length];
  playNote(freq, dur * 0.9);
  musicTimer = setTimeout(() => scheduleMelody(step + 1), dur * 650);
}

// ---------------------------------------------------------------------------
// Ship State, Pointer Drag & Mobile Gyroscope (DeviceOrientationEvent)
// ---------------------------------------------------------------------------
const shipState = {
  targetRollDeg: 0, // Nghiêng ngang (-35..35)
  targetPitchDeg: 0, // Nghiêng dọc (-30..30)
  targetYawDeg: 0, // Xoay riêng con tàu (-180..180)
  currentRoll: 0,
  currentPitch: 0,
  currentYaw: 0,
  autoSpin: false,
  controlMode: 'ship', // 'ship' | 'orbit'
  gyroEnabled: false,
  gyroBaselineBeta: null,
  gyroBaselineGamma: null,
  lastBeta: null,
  lastGamma: null,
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
const recenterBtn = document.getElementById('btn-recenter');
const celebrateBtn = document.getElementById('btn-celebrate');
const musicBtn = document.getElementById('btn-music');
const spinBtn = document.getElementById('btn-spin');
const gyroStatus = document.getElementById('gyro-status');

function syncSlidersFromState() {
  sliderRoll.value = shipState.targetRollDeg.toFixed(1);
  sliderPitch.value = shipState.targetPitchDeg.toFixed(1);
  // Wrap yaw to -180..180 for slider display
  let wrappedYaw = ((shipState.targetYawDeg + 180) % 360 + 360) % 360 - 180;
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

// Direct pointer/touch drag on canvas in 'ship' mode:
// Horizontal drag rotates the ship (yaw), Vertical drag tilts pitch; Shift+drag tilts roll!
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

// Mobile Gyroscope (DeviceOrientationEvent)
function handleDeviceOrientation(e) {
  if (!shipState.gyroEnabled) return;
  if (e.beta === null || e.gamma === null) return;

  shipState.lastBeta = e.beta;
  shipState.lastGamma = e.gamma;

  if (shipState.gyroBaselineBeta === null || shipState.gyroBaselineGamma === null) {
    shipState.gyroBaselineBeta = e.beta;
    shipState.gyroBaselineGamma = e.gamma;
  }

  const deltaGamma = THREE.MathUtils.clamp(e.gamma - shipState.gyroBaselineGamma, -35, 35);
  const deltaBeta = THREE.MathUtils.clamp(e.beta - shipState.gyroBaselineBeta, -30, 30);

  shipState.targetRollDeg = deltaGamma;
  shipState.targetPitchDeg = deltaBeta;
  syncSlidersFromState();

  gyroStatus.textContent = `📱 Nghiêng: ${Math.round(deltaGamma)}° / ${Math.round(deltaBeta)}°`;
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
  if (shipState.gyroEnabled) {
    disableGyroscope();
  } else {
    enableGyroscope();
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
  controls.target.set(0.1, -0.05, 0);
  controls.update();
});

celebrateBtn.addEventListener('click', () => {
  spawnConfetti(120);
});

musicBtn.addEventListener('click', () => {
  musicPlaying = !musicPlaying;
  if (musicPlaying) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    musicBtn.textContent = '🎵 Nhạc: Bật';
    scheduleMelody(0);
  } else {
    clearTimeout(musicTimer);
    musicBtn.textContent = '🎵 Nhạc: Tắt';
  }
});

spinBtn.addEventListener('click', () => {
  shipState.autoSpin = !shipState.autoSpin;
  spinBtn.textContent = `🧭 Tự xoay tàu: ${shipState.autoSpin ? 'Bật' : 'Tắt'}`;
});

// Auto-enable passive gyroscope listener on Android/browsers that don't require permission
if (
  typeof window.DeviceOrientationEvent !== 'undefined' &&
  typeof DeviceOrientationEvent.requestPermission !== 'function' &&
  /Mobi|Android/i.test(navigator.userAgent)
) {
  enableGyroscope();
}

// Responsive Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  composer.setSize(window.innerWidth, window.innerHeight);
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

  // Smooth spring damping for ship tilt & independent rotation
  const targetRollRad = THREE.MathUtils.degToRad(-shipState.targetRollDeg);
  const targetPitchRad = THREE.MathUtils.degToRad(shipState.targetPitchDeg);
  const targetYawRad = THREE.MathUtils.degToRad(shipState.targetYawDeg);

  shipState.currentRoll = THREE.MathUtils.lerp(shipState.currentRoll, targetRollRad, 0.12);
  shipState.currentPitch = THREE.MathUtils.lerp(shipState.currentPitch, targetPitchRad, 0.12);
  shipState.currentYaw = THREE.MathUtils.lerp(shipState.currentYaw, targetYawRad, 0.12);

  // Bottle stays still; ship tilts & spins inside!
  shipTiltGroup.rotation.z = shipState.currentRoll;
  shipTiltGroup.rotation.x = shipState.currentPitch;
  shipYawGroup.rotation.y = shipState.currentYaw;

  // Natural ocean wave bobbing on the ship
  shipBobGroup.position.y = Math.sin(t * 2.1) * 0.028;
  shipBobGroup.rotation.z = Math.sin(t * 1.6) * 0.035;
  shipBobGroup.rotation.x = Math.cos(t * 1.9) * 0.025;

  // Fluttering top red flag
  flagMesh.rotation.y = Math.sin(t * 7.5) * 0.22;

  // Water sloshes subtly in response to tilt/gyroscope
  waterPivot.rotation.z = THREE.MathUtils.lerp(waterPivot.rotation.z, shipState.currentRoll * 0.38, 0.1);
  waterPivot.rotation.x = THREE.MathUtils.lerp(waterPivot.rotation.x, shipState.currentPitch * 0.38, 0.1);

  // Hanging brass compass charm swings gently with tilt
  charmPivot.rotation.z = THREE.MathUtils.lerp(
    charmPivot.rotation.z,
    shipState.currentRoll * 0.55 + Math.sin(t * 1.7) * 0.04,
    0.1
  );
  charmPivot.rotation.x = THREE.MathUtils.lerp(charmPivot.rotation.x, shipState.currentPitch * 0.55, 0.1);

  // Animate ocean surface vertices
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

  // Jumping dolphin arc every ~4.5 seconds
  const jumpCycle = (t * 0.65) % (Math.PI * 2);
  if (jumpCycle < Math.PI) {
    const arc = Math.sin(jumpCycle);
    dolphinGroup.position.y = arc * 0.34 - 0.06;
    dolphinGroup.position.x = Math.cos(jumpCycle) * -0.14;
    dolphinGroup.rotation.z = Math.cos(jumpCycle) * 0.75;
    dolphinGroup.visible = true;
  } else {
    dolphinGroup.position.y = -0.22;
    dolphinGroup.visible = false;
  }

  // Gentle cloud drift
  for (const c of clouds) {
    c.group.position.x = c.baseX + Math.sin(t * 0.35 + c.phase) * 0.06;
  }

  // Floating dust motes
  dustParticles.rotation.y = t * 0.025;

  // Confetti physics
  for (let i = confettiPieces.length - 1; i >= 0; i--) {
    const p = confettiPieces[i];
    p.vy -= 4.2 * delta;
    p.mesh.position.x += p.vx * delta;
    p.mesh.position.y += p.vy * delta;
    p.mesh.position.z += p.vz * delta;
    p.mesh.rotation.x += p.rx * delta;
    p.mesh.rotation.y += p.ry * delta;
    p.life -= delta * 0.25;

    if (p.life <= 0 || p.mesh.position.y < -1.55) {
      confettiGroup.remove(p.mesh);
      p.mesh.geometry.dispose();
      p.mesh.material.dispose();
      confettiPieces.splice(i, 1);
    }
  }

  if (controls.enabled) {
    controls.update();
  }
  composer.render();
}

animate();

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// Flavor themes (Patisserie Palette)
const flavors = [
  {
    name: 'Dâu Kem',
    buttercream: 0xfff1f2,
    glazeColor: 0xe11d48,
    ribbon: 0xf59e0b,
    berry: 0xbe123c,
    macaron: 0xf472b6,
  },
  {
    name: 'Matcha Vàng',
    buttercream: 0xecfdf5,
    glazeColor: 0x15803d,
    ribbon: 0xfacc15,
    berry: 0xe11d48,
    macaron: 0x86efac,
  },
  {
    name: 'Socola Berry',
    buttercream: 0x4a2c1d,
    glazeColor: 0x26130b,
    ribbon: 0xf59e0b,
    berry: 0x9f1239,
    macaron: 0xfda4af,
  },
];
let flavorIndex = 0;

// Procedural Canvas Textures
function createButtercreamBumpMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    const v = 128 + Math.sin(y * 0.35) * 18 + (Math.random() - 0.5) * 14;
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 2);
  }
  for (let i = 0; i < 3500; i++) {
    const v = 110 + Math.random() * 40;
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.5);
  return tex;
}

function createMarbleTableTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  grad.addColorStop(0, '#2a183b');
  grad.addColorStop(0.6, '#150b20');
  grad.addColorStop(1, '#07030c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(255, 228, 240, 0.06)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 22; i++) {
    ctx.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 8; s++) {
      x += (Math.random() - 0.5) * 120;
      y += (Math.random() - 0.5) * 120;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  return new THREE.CanvasTexture(canvas);
}

function createGlowTexture(inner = 'rgba(255, 252, 225, 1)', mid = 'rgba(255, 180, 70, 0.7)') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.25, mid);
  grad.addColorStop(0.6, 'rgba(255, 120, 40, 0.16)');
  grad.addColorStop(1, 'rgba(255, 60, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

// Scene, Camera, Renderer
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x09040f, 0.042);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 3.0, 6.0);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

// Post-processing Composer with UnrealBloomPass for cinematic glow
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.52, // strength
  0.65, // radius
  0.78  // threshold (only bright flames, sparkles, and gold highlights bloom)
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Studio IBL Environment
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const roomEnv = new RoomEnvironment();
scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
scene.environmentIntensity = 0.65;
roomEnv.dispose();
pmremGenerator.dispose();

// OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.1, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.65;
controls.minDistance = 3.0;
controls.maxDistance = 10.5;
controls.maxPolarAngle = Math.PI * 0.52;

// Studio Lighting
const ambientLight = new THREE.AmbientLight(0xffe8ef, 0.35);
scene.add(ambientLight);

const keySpot = new THREE.SpotLight(0xfff5eb, 44, 20, Math.PI * 0.28, 0.55, 1.5);
keySpot.position.set(4.2, 6.8, 4.8);
keySpot.castShadow = true;
keySpot.shadow.mapSize.set(2048, 2048);
keySpot.shadow.bias = -0.0003;
keySpot.target.position.set(0, 1.0, 0);
scene.add(keySpot, keySpot.target);

const fillLight = new THREE.DirectionalLight(0xd8b4fe, 0.75);
fillLight.position.set(-4.5, 3.5, -3.5);
scene.add(fillLight);

const candleGlow = new THREE.PointLight(0xff9e3d, 3.4, 8.0, 1.7);
candleGlow.position.set(0, 2.85, 0);
candleGlow.castShadow = true;
candleGlow.shadow.mapSize.set(512, 512);
scene.add(candleGlow);

// Glossy Dark Marble Tabletop
const tableMat = new THREE.MeshPhysicalMaterial({
  map: createMarbleTableTexture(),
  roughness: 0.18,
  metalness: 0.15,
  clearcoat: 0.85,
  clearcoatRoughness: 0.12,
});
const table = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 7.8, 0.2, 64), tableMat);
table.position.y = -0.69;
table.receiveShadow = true;
scene.add(table);

// Cake Group
const cakeGroup = new THREE.Group();
scene.add(cakeGroup);

// Brushed Gold Cake Stand
const standMat = new THREE.MeshStandardMaterial({
  color: 0xfacc15,
  metalness: 0.92,
  roughness: 0.18,
});
const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 1.92, 0.09, 64), standMat);
plate.position.y = 0.05;
plate.castShadow = true;
plate.receiveShadow = true;
cakeGroup.add(plate);

const plateRim = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.032, 16, 64), standMat);
plateRim.rotation.x = Math.PI / 2;
plateRim.position.y = 0.09;
cakeGroup.add(plateRim);

const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.58, 0.55, 48), standMat);
pedestal.position.y = -0.25;
pedestal.castShadow = true;
cakeGroup.add(pedestal);

const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.04, 0.09, 48), standMat);
baseFoot.position.y = -0.55;
baseFoot.castShadow = true;
baseFoot.receiveShadow = true;
cakeGroup.add(baseFoot);

// Paper Doily
const doilyMat = new THREE.MeshStandardMaterial({ color: 0xfdf2f8, roughness: 0.85 });
const doily = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.012, 48), doilyMat);
doily.position.y = 0.1;
doily.receiveShadow = true;
cakeGroup.add(doily);

// Physical Materials
const buttercreamBump = createButtercreamBumpMap();
const buttercreamMat = new THREE.MeshPhysicalMaterial({
  color: flavors[0].buttercream,
  roughness: 0.55,
  metalness: 0.0,
  bumpMap: buttercreamBump,
  bumpScale: 0.012,
  sheen: 0.35,
  sheenRoughness: 0.55,
  sheenColor: new THREE.Color(0xffffff),
});

const glazeMat = new THREE.MeshPhysicalMaterial({
  color: flavors[0].glazeColor,
  roughness: 0.14,
  metalness: 0.02,
  clearcoat: 0.95,
  clearcoatRoughness: 0.1,
});

const ribbonMat = new THREE.MeshStandardMaterial({
  color: flavors[0].ribbon,
  metalness: 0.78,
  roughness: 0.22,
});

const berryMat = new THREE.MeshPhysicalMaterial({
  color: flavors[0].berry,
  roughness: 0.2,
  clearcoat: 0.78,
  clearcoatRoughness: 0.12,
  bumpMap: buttercreamBump,
  bumpScale: 0.008,
});

const macaronMat = new THREE.MeshPhysicalMaterial({
  color: flavors[0].macaron,
  roughness: 0.42,
  sheen: 0.25,
});

const goldLeafMat = new THREE.MeshStandardMaterial({
  color: 0xfef08a,
  emissive: 0x854d0e,
  emissiveIntensity: 0.25,
  metalness: 0.98,
  roughness: 0.14,
  side: THREE.DoubleSide,
});

// Helper to build a cake tier
function createTier(radius, height, yBottom, pearlCount, dripCount) {
  const tier = new THREE.Group();
  tier.position.y = yBottom;

  const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.008, height, 64), buttercreamMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  tier.add(body);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.022, radius + 0.026, 0.07, 64),
    glazeMat
  );
  cap.position.y = height + 0.015;
  cap.castShadow = true;
  cap.receiveShadow = true;
  tier.add(cap);

  for (let i = 0; i < dripCount; i++) {
    const angle = (i / dripCount) * Math.PI * 2 + (i % 2) * 0.05;
    const dripLen = 0.12 + ((i * 7) % 5) * 0.055;
    const dripRadius = 0.036 + (i % 2) * 0.01;
    const drip = new THREE.Mesh(new THREE.CapsuleGeometry(dripRadius, dripLen, 8, 10), glazeMat);
    drip.position.set(
      Math.cos(angle) * (radius + 0.008),
      height - dripLen * 0.45,
      Math.sin(angle) * (radius + 0.008)
    );
    drip.castShadow = true;
    tier.add(drip);
  }

  for (let i = 0; i < pearlCount; i++) {
    const angle = (i / pearlCount) * Math.PI * 2;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 14), buttercreamMat);
    pearl.scale.set(1.1, 0.85, 1.1);
    pearl.position.set(
      Math.cos(angle) * (radius + 0.015),
      0.048,
      Math.sin(angle) * (radius + 0.015)
    );
    pearl.castShadow = true;
    tier.add(pearl);
  }

  const ribbon = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.012, radius + 0.012, 0.06, 64, 1, true),
    ribbonMat
  );
  ribbon.position.y = 0.13;
  tier.add(ribbon);

  return tier;
}

const tier1 = createTier(1.6, 0.78, 0.11, 32, 20);
const tier2 = createTier(1.15, 0.68, 0.92, 24, 16);
const tier3 = createTier(0.76, 0.58, 1.63, 18, 12);
cakeGroup.add(tier1, tier2, tier3);

// Topper Berries
const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.42 });
for (let i = 0; i < 6; i++) {
  const angle = (i / 6) * Math.PI * 2 + 0.25;
  const berryGroup = new THREE.Group();
  berryGroup.position.set(Math.cos(angle) * 0.55, 2.27, Math.sin(angle) * 0.55);

  const berry = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 18), berryMat);
  berry.scale.set(1, 1.18, 1);
  berry.castShadow = true;
  berryGroup.add(berry);

  const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.065, 5), leafMat);
  leaf.position.y = 0.095;
  leaf.rotation.x = Math.PI;
  berryGroup.add(leaf);

  cakeGroup.add(berryGroup);
}

// 3 Mini French Macarons on Tier 1 rim
for (let i = 0; i < 3; i++) {
  const angle = (i / 3) * Math.PI * 2 + 0.4;
  const mac = new THREE.Group();
  mac.position.set(Math.cos(angle) * 1.38, 0.98, Math.sin(angle) * 1.38);
  mac.rotation.set(0.18, angle, 0.15);

  const topShell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), macaronMat);
  topShell.scale.set(1, 0.48, 1);
  topShell.position.y = 0.035;
  topShell.castShadow = true;

  const filling = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.035, 18), buttercreamMat);

  const botShell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), macaronMat);
  botShell.scale.set(1, 0.48, 1);
  botShell.position.y = -0.035;
  botShell.castShadow = true;

  mac.add(topShell, filling, botShell);
  cakeGroup.add(mac);
}

// Gold Leaf Flakes & Shimmering Gold Pearls on Tier 2
for (let i = 0; i < 12; i++) {
  const angle = (i / 12) * Math.PI * 2 + 0.15;
  const flake = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.055), goldLeafMat);
  flake.position.set(
    Math.cos(angle) * 1.168,
    1.12 + (i % 3) * 0.14,
    Math.sin(angle) * 1.168
  );
  flake.lookAt(0, flake.position.y, 0);
  flake.rotateZ(Math.random() * Math.PI);
  cakeGroup.add(flake);
}

// Candles & Bright Blooming Flames
const candles = [];
const candleColors = [0xf9a8d4, 0x93c5fd, 0xfde047, 0xc4b5fd, 0x6ee7b7];
const candleCount = 5;
const glowTexture = createGlowTexture();

for (let i = 0; i < candleCount; i++) {
  const angle = (i / candleCount) * Math.PI * 2;
  const radius = i === 0 ? 0 : 0.31;
  const cx = i === 0 ? 0 : Math.cos(angle) * radius;
  const cz = i === 0 ? 0 : Math.sin(angle) * radius;

  const candle = new THREE.Group();
  candle.position.set(cx, 2.23, cz);

  const waxMat = new THREE.MeshPhysicalMaterial({
    color: candleColors[i % candleColors.length],
    roughness: 0.32,
    transmission: 0.22,
    thickness: 0.2,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.4, 20), waxMat);
  body.position.y = 0.2;
  body.castShadow = true;
  candle.add(body);

  const wick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 0.045, 8),
    new THREE.MeshBasicMaterial({ color: 0x111827 })
  );
  wick.position.y = 0.42;
  candle.add(wick);

  // HDR-bright flame colors (> 1.0) so UnrealBloomPass creates a natural halo
  const outerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.038, 0.13, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.1, 0.25) })
  );
  outerFlame.position.y = 0.49;
  candle.add(outerFlame);

  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.018, 0.075, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.5, 3.2, 2.2) })
  );
  innerFlame.position.y = 0.47;
  candle.add(innerFlame);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.position.y = 0.49;
  halo.scale.set(0.55, 0.55, 1);
  candle.add(halo);

  cakeGroup.add(candle);
  candles.push({ outerFlame, innerFlame, halo, worldPos: new THREE.Vector3(cx, 2.7, cz), phase: i * 1.4 });
}

// Rising Smoke Wisps
const smokeGroup = new THREE.Group();
scene.add(smokeGroup);
const smokeParticles = [];

function spawnSmoke() {
  for (const c of candles) {
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xe5e7eb,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      });
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.03 + Math.random() * 0.025, 8, 8), mat);
      puff.position.copy(c.worldPos).add(
        new THREE.Vector3((Math.random() - 0.5) * 0.03, i * 0.05, (Math.random() - 0.5) * 0.03)
      );
      smokeGroup.add(puff);
      smokeParticles.push({
        mesh: puff,
        vx: (Math.random() - 0.5) * 0.15,
        vy: 0.35 + Math.random() * 0.25,
        vz: (Math.random() - 0.5) * 0.15,
        life: 1.0,
      });
    }
  }
}

// Twinkling Bokeh Sparkles + Rising Fairy Dust
const sparkleTex = createGlowTexture('rgba(255, 255, 255, 1)', 'rgba(253, 224, 71, 0.85)');
const sparkleCount = 220;
const sparklePos = new Float32Array(sparkleCount * 3);
for (let i = 0; i < sparkleCount; i++) {
  sparklePos[i * 3] = (Math.random() - 0.5) * 13;
  sparklePos[i * 3 + 1] = Math.random() * 6.5 - 0.3;
  sparklePos[i * 3 + 2] = (Math.random() - 0.5) * 13;
}
const sparkleGeo = new THREE.BufferGeometry();
sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
const sparkleMat = new THREE.PointsMaterial({
  map: sparkleTex,
  color: new THREE.Color(1.8, 1.5, 0.9),
  size: 0.18,
  transparent: true,
  opacity: 0.75,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const sparkles = new THREE.Points(sparkleGeo, sparkleMat);
scene.add(sparkles);

// Rising Golden Fairy Dust around the cake
const fairyCount = 65;
const fairyPos = new Float32Array(fairyCount * 3);
const fairyAngles = new Float32Array(fairyCount);
const fairyRadii = new Float32Array(fairyCount);
const fairySpeeds = new Float32Array(fairyCount);

for (let i = 0; i < fairyCount; i++) {
  fairyAngles[i] = Math.random() * Math.PI * 2;
  fairyRadii[i] = 1.65 + Math.random() * 1.4;
  fairySpeeds[i] = 0.25 + Math.random() * 0.45;
  fairyPos[i * 3] = Math.cos(fairyAngles[i]) * fairyRadii[i];
  fairyPos[i * 3 + 1] = Math.random() * 3.5;
  fairyPos[i * 3 + 2] = Math.sin(fairyAngles[i]) * fairyRadii[i];
}
const fairyGeo = new THREE.BufferGeometry();
fairyGeo.setAttribute('position', new THREE.BufferAttribute(fairyPos, 3));
const fairyMat = new THREE.PointsMaterial({
  map: sparkleTex,
  color: new THREE.Color(2.4, 1.8, 0.8),
  size: 0.14,
  transparent: true,
  opacity: 0.85,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const fairyDust = new THREE.Points(fairyGeo, fairyMat);
scene.add(fairyDust);

// Confetti System
const confettiGroup = new THREE.Group();
scene.add(confettiGroup);
const confettiPieces = [];
const confettiPalette = [0xf472b6, 0xfbbf24, 0x38bdf8, 0x4ade80, 0xc084fc, 0xfb7185];

function spawnConfetti(amount = 100) {
  for (let i = 0; i < amount; i++) {
    const piece = new THREE.Mesh(
      new THREE.PlaneGeometry(0.085, 0.045),
      new THREE.MeshStandardMaterial({
        color: confettiPalette[i % confettiPalette.length],
        emissive: confettiPalette[i % confettiPalette.length],
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.35,
        side: THREE.DoubleSide,
      })
    );
    piece.position.set(
      (Math.random() - 0.5) * 1.4,
      2.65 + Math.random() * 0.8,
      (Math.random() - 0.5) * 1.4
    );
    confettiGroup.add(piece);
    confettiPieces.push({
      mesh: piece,
      vx: (Math.random() - 0.5) * 3.8,
      vy: 1.8 + Math.random() * 2.8,
      vz: (Math.random() - 0.5) * 3.8,
      rx: (Math.random() - 0.5) * 8,
      ry: (Math.random() - 0.5) * 8,
      life: 1.0,
    });
  }
}

// Gentle Web Audio Happy Birthday Chime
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
  gain.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.03);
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

// HUD Interactions
let candlesLit = true;
const blowBtn = document.getElementById('btn-blow');
const confettiBtn = document.getElementById('btn-confetti');
const musicBtn = document.getElementById('btn-music');
const flavorBtn = document.getElementById('btn-flavor');
const orbitBtn = document.getElementById('btn-orbit');
const wishBanner = document.getElementById('wish-banner');

blowBtn.addEventListener('click', () => {
  candlesLit = !candlesLit;
  blowBtn.textContent = candlesLit ? '🕯️ Thổi nến' : '🔥 Thắp nến lại';
  if (!candlesLit) {
    spawnSmoke();
    spawnConfetti(120);
    wishBanner.classList.remove('hidden');
  } else {
    wishBanner.classList.add('hidden');
  }
});

confettiBtn.addEventListener('click', () => {
  spawnConfetti(100);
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

flavorBtn.addEventListener('click', () => {
  flavorIndex = (flavorIndex + 1) % flavors.length;
  const f = flavors[flavorIndex];
  buttercreamMat.color.setHex(f.buttercream);
  glazeMat.color.setHex(f.glazeColor);
  ribbonMat.color.setHex(f.ribbon);
  berryMat.color.setHex(f.berry);
  macaronMat.color.setHex(f.macaron);
  flavorBtn.textContent = `🍰 Vị: ${f.name}`;
});

orbitBtn.addEventListener('click', () => {
  controls.autoRotate = !controls.autoRotate;
  orbitBtn.textContent = `🔄 Tự xoay: ${controls.autoRotate ? 'Bật' : 'Tắt'}`;
});

// Responsive Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  composer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // Flickering candle flames + halo
  for (const c of candles) {
    const targetScale = candlesLit ? 1 : 0.001;
    const flicker = candlesLit ? 0.9 + Math.sin(t * 15 + c.phase) * 0.15 : 0.001;
    c.outerFlame.scale.set(
      THREE.MathUtils.lerp(c.outerFlame.scale.x, targetScale, 0.18),
      THREE.MathUtils.lerp(c.outerFlame.scale.y, targetScale * flicker, 0.18),
      THREE.MathUtils.lerp(c.outerFlame.scale.z, targetScale, 0.18)
    );
    c.innerFlame.scale.copy(c.outerFlame.scale);
    c.outerFlame.rotation.z = Math.sin(t * 9 + c.phase) * 0.08;
    c.halo.material.opacity = THREE.MathUtils.lerp(
      c.halo.material.opacity,
      candlesLit ? 0.7 + Math.sin(t * 12 + c.phase) * 0.14 : 0,
      0.16
    );
  }

  // Warm candle light flicker
  const targetIntensity = candlesLit ? 3.4 + Math.sin(t * 13) * 0.45 : 0;
  candleGlow.intensity = THREE.MathUtils.lerp(candleGlow.intensity, targetIntensity, 0.15);

  // Twinkling bokeh + rising golden fairy dust
  sparkles.rotation.y = t * 0.03;
  sparkleMat.opacity = 0.62 + Math.sin(t * 2.2) * 0.18;

  const fAttr = fairyGeo.getAttribute('position');
  for (let i = 0; i < fairyCount; i++) {
    fairyAngles[i] += delta * 0.35;
    let y = fAttr.array[i * 3 + 1] + fairySpeeds[i] * delta;
    if (y > 3.6) y = 0.0;
    fAttr.array[i * 3] = Math.cos(fairyAngles[i]) * fairyRadii[i];
    fAttr.array[i * 3 + 1] = y;
    fAttr.array[i * 3 + 2] = Math.sin(fairyAngles[i]) * fairyRadii[i];
  }
  fAttr.needsUpdate = true;

  // Smoke particles
  for (let i = smokeParticles.length - 1; i >= 0; i--) {
    const s = smokeParticles[i];
    s.mesh.position.x += s.vx * delta + Math.sin(t * 4 + i) * 0.002;
    s.mesh.position.y += s.vy * delta;
    s.mesh.position.z += s.vz * delta;
    s.mesh.scale.addScalar(delta * 0.9);
    s.life -= delta * 0.55;
    s.mesh.material.opacity = Math.max(0, s.life * 0.32);

    if (s.life <= 0) {
      smokeGroup.remove(s.mesh);
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
      smokeParticles.splice(i, 1);
    }
  }

  // Confetti physics
  for (let i = confettiPieces.length - 1; i >= 0; i--) {
    const p = confettiPieces[i];
    p.vy -= 4.8 * delta;
    p.mesh.position.x += p.vx * delta;
    p.mesh.position.y += p.vy * delta;
    p.mesh.position.z += p.vz * delta;
    p.mesh.rotation.x += p.rx * delta;
    p.mesh.rotation.y += p.ry * delta;
    p.life -= delta * 0.28;

    if (p.life <= 0 || p.mesh.position.y < -0.58) {
      confettiGroup.remove(p.mesh);
      p.mesh.geometry.dispose();
      p.mesh.material.dispose();
      confettiPieces.splice(i, 1);
    }
  }

  controls.update();
  composer.render();
}

animate();

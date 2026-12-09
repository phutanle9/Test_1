import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Flavor themes
const flavors = [
  {
    name: 'Dâu Kem',
    sponge: 0xffd1dc,
    icing: 0xfff5f7,
    drip: 0xf43f5e,
    ribbon: 0xfbbf24,
    berry: 0xe11d48,
  },
  {
    name: 'Matcha Vàng',
    sponge: 0xbbf7d0,
    icing: 0xf0fdf4,
    drip: 0x16a34a,
    ribbon: 0xfacc15,
    berry: 0xf43f5e,
  },
  {
    name: 'Socola Berry',
    sponge: 0x5c3a21,
    icing: 0xfef3c7,
    drip: 0x3b1f0e,
    ribbon: 0xf472b6,
    berry: 0xbe123c,
  },
];
let flavorIndex = 0;

// Scene, Camera, Renderer
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 3.2, 6.2);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.15, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.8;
controls.minDistance = 3.2;
controls.maxDistance = 11;
controls.maxPolarAngle = Math.PI * 0.55;

// Lights
const ambientLight = new THREE.AmbientLight(0xffe4e6, 0.7);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xfff1f2, 1.8);
keyLight.position.set(4, 7, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xc084fc, 1.1);
rimLight.position.set(-5, 4, -4);
scene.add(rimLight);

const candleGlow = new THREE.PointLight(0xffaa33, 2.4, 8);
candleGlow.position.set(0, 2.75, 0);
scene.add(candleGlow);

// Cake Group
const cakeGroup = new THREE.Group();
scene.add(cakeGroup);

// Cake Stand
const standMat = new THREE.MeshStandardMaterial({
  color: 0xfbbf24,
  metalness: 0.78,
  roughness: 0.22,
});
const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 1.95, 0.1, 48), standMat);
plate.position.y = 0.05;
plate.receiveShadow = true;
cakeGroup.add(plate);

const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.65, 0.55, 32), standMat);
pedestal.position.y = -0.25;
cakeGroup.add(pedestal);

const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.08, 32), standMat);
baseFoot.position.y = -0.55;
cakeGroup.add(baseFoot);

// Shared Materials (updated when changing flavor)
const spongeMat = new THREE.MeshStandardMaterial({ color: flavors[0].sponge, roughness: 0.65 });
const icingMat = new THREE.MeshStandardMaterial({ color: flavors[0].icing, roughness: 0.45 });
const dripMat = new THREE.MeshStandardMaterial({
  color: flavors[0].drip,
  roughness: 0.22,
  metalness: 0.08,
});
const ribbonMat = new THREE.MeshStandardMaterial({
  color: flavors[0].ribbon,
  metalness: 0.65,
  roughness: 0.28,
});
const berryMat = new THREE.MeshStandardMaterial({
  color: flavors[0].berry,
  roughness: 0.25,
});

// Helper to build a cake tier with frosting cap, drips, and piped cream pearls
function createTier(radius, height, yBottom, pearlCount, dripCount) {
  const tier = new THREE.Group();
  tier.position.y = yBottom;

  // Sponge body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 48), spongeMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  tier.add(body);

  // Top icing cap
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.03, radius + 0.03, 0.09, 48),
    dripMat
  );
  cap.position.y = height + 0.02;
  cap.castShadow = true;
  tier.add(cap);

  // Drips around the rim
  for (let i = 0; i < dripCount; i++) {
    const angle = (i / dripCount) * Math.PI * 2;
    const dripLen = 0.14 + (i % 3) * 0.09;
    const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, dripLen, 6, 8), dripMat);
    drip.position.set(
      Math.cos(angle) * (radius + 0.015),
      height - dripLen * 0.45,
      Math.sin(angle) * (radius + 0.015)
    );
    tier.add(drip);
  }

  // Piped cream pearls at bottom edge
  for (let i = 0; i < pearlCount; i++) {
    const angle = (i / pearlCount) * Math.PI * 2;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), icingMat);
    pearl.position.set(
      Math.cos(angle) * (radius + 0.02),
      0.06,
      Math.sin(angle) * (radius + 0.02)
    );
    tier.add(pearl);
  }

  // Golden/colored ribbon band
  const ribbon = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.015, radius + 0.015, 0.07, 48, 1, true),
    ribbonMat
  );
  ribbon.position.y = 0.16;
  tier.add(ribbon);

  return tier;
}

// 3 Tiers
const tier1 = createTier(1.6, 0.78, 0.1, 28, 18);
const tier2 = createTier(1.15, 0.68, 0.92, 22, 14);
const tier3 = createTier(0.75, 0.58, 1.64, 16, 10);
cakeGroup.add(tier1, tier2, tier3);

// Topper Berries around top tier
const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });
for (let i = 0; i < 6; i++) {
  const angle = (i / 6) * Math.PI * 2 + 0.25;
  const berryGroup = new THREE.Group();
  berryGroup.position.set(Math.cos(angle) * 0.55, 2.28, Math.sin(angle) * 0.55);

  const berry = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), berryMat);
  berry.scale.set(1, 1.15, 1);
  berryGroup.add(berry);

  const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.07, 5), leafMat);
  leaf.position.y = 0.09;
  leaf.rotation.x = Math.PI;
  berryGroup.add(leaf);

  cakeGroup.add(berryGroup);
}

// Colorful Sprinkles on Tier 1 & Tier 2
const sprinkleColors = [0xf472b6, 0xfacc15, 0x38bdf8, 0x4ade80, 0xfb7185];
for (let i = 0; i < 45; i++) {
  const isLower = i < 27;
  const r = isLower ? 1.25 + Math.random() * 0.3 : 0.85 + Math.random() * 0.25;
  const y = isLower ? 0.94 : 1.66;
  const angle = Math.random() * Math.PI * 2;
  const sprinkle = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.018, 0.045, 4, 6),
    new THREE.MeshStandardMaterial({
      color: sprinkleColors[i % sprinkleColors.length],
      roughness: 0.3,
    })
  );
  sprinkle.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
  sprinkle.rotation.set(Math.PI / 2, Math.random() * Math.PI, Math.random() * Math.PI);
  cakeGroup.add(sprinkle);
}

// Candles & Animated Flames
const candles = [];
const candleColors = [0xf472b6, 0x38bdf8, 0xfacc15, 0xa78bfa, 0x34d399];
const candleCount = 5;

for (let i = 0; i < candleCount; i++) {
  const angle = (i / candleCount) * Math.PI * 2;
  const radius = i === 0 ? 0 : 0.32;
  const cx = i === 0 ? 0 : Math.cos(angle) * radius;
  const cz = i === 0 ? 0 : Math.sin(angle) * radius;

  const candle = new THREE.Group();
  candle.position.set(cx, 2.24, cz);

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 0.38, 16),
    new THREE.MeshStandardMaterial({ color: candleColors[i % candleColors.length], roughness: 0.4 })
  );
  body.position.y = 0.19;
  body.castShadow = true;
  candle.add(body);

  const wick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.05, 8),
    new THREE.MeshBasicMaterial({ color: 0x1f2937 })
  );
  wick.position.y = 0.4;
  candle.add(wick);

  const outerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, 0.14, 12),
    new THREE.MeshBasicMaterial({ color: 0xff8c00, transparent: true, opacity: 0.9 })
  );
  outerFlame.position.y = 0.48;
  candle.add(outerFlame);

  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.022, 0.08, 10),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  innerFlame.position.y = 0.46;
  candle.add(innerFlame);

  cakeGroup.add(candle);
  candles.push({ outerFlame, innerFlame, phase: i * 1.3 });
}

// Floating Sparkles in Background
const sparkleCount = 180;
const sparklePos = new Float32Array(sparkleCount * 3);
for (let i = 0; i < sparkleCount; i++) {
  sparklePos[i * 3] = (Math.random() - 0.5) * 14;
  sparklePos[i * 3 + 1] = Math.random() * 7 - 1;
  sparklePos[i * 3 + 2] = (Math.random() - 0.5) * 14;
}
const sparkleGeo = new THREE.BufferGeometry();
sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
const sparkleMat = new THREE.PointsMaterial({
  color: 0xfde68a,
  size: 0.055,
  transparent: true,
  opacity: 0.75,
});
const sparkles = new THREE.Points(sparkleGeo, sparkleMat);
scene.add(sparkles);

// Confetti System
const confettiGroup = new THREE.Group();
scene.add(confettiGroup);
const confettiPieces = [];
const confettiPalette = [0xf472b6, 0xfbbf24, 0x38bdf8, 0x4ade80, 0xc084fc, 0xfb7185];

function spawnConfetti(amount = 90) {
  for (let i = 0; i < amount; i++) {
    const piece = new THREE.Mesh(
      new THREE.PlaneGeometry(0.09, 0.05),
      new THREE.MeshBasicMaterial({
        color: confettiPalette[i % confettiPalette.length],
        side: THREE.DoubleSide,
      })
    );
    piece.position.set(
      (Math.random() - 0.5) * 1.5,
      2.6 + Math.random() * 0.8,
      (Math.random() - 0.5) * 1.5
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
    spawnConfetti(110);
    wishBanner.classList.remove('hidden');
  } else {
    wishBanner.classList.add('hidden');
  }
});

confettiBtn.addEventListener('click', () => {
  spawnConfetti(90);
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
  spongeMat.color.setHex(f.sponge);
  icingMat.color.setHex(f.icing);
  dripMat.color.setHex(f.drip);
  ribbonMat.color.setHex(f.ribbon);
  berryMat.color.setHex(f.berry);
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
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // Flickering candle flames
  for (const c of candles) {
    const targetScale = candlesLit ? 1 : 0.001;
    const flicker = candlesLit ? 0.92 + Math.sin(t * 14 + c.phase) * 0.14 : 0.001;
    c.outerFlame.scale.set(
      THREE.MathUtils.lerp(c.outerFlame.scale.x, targetScale, 0.18),
      THREE.MathUtils.lerp(c.outerFlame.scale.y, targetScale * flicker, 0.18),
      THREE.MathUtils.lerp(c.outerFlame.scale.z, targetScale, 0.18)
    );
    c.innerFlame.scale.copy(c.outerFlame.scale);
    c.outerFlame.rotation.z = Math.sin(t * 8 + c.phase) * 0.08;
  }

  // Warm candle light flicker
  const targetIntensity = candlesLit ? 2.2 + Math.sin(t * 12) * 0.35 : 0;
  candleGlow.intensity = THREE.MathUtils.lerp(candleGlow.intensity, targetIntensity, 0.15);

  // Sparkles drift
  sparkles.rotation.y = t * 0.04;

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

    if (p.life <= 0 || p.mesh.position.y < -1.2) {
      confettiGroup.remove(p.mesh);
      p.mesh.geometry.dispose();
      p.mesh.material.dispose();
      confettiPieces.splice(i, 1);
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();

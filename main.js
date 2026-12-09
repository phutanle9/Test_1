import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Themes
const themes = [
  { name: 'Cyber', core: 0x0ea5e9, wire: 0x7dd3fc, ringA: 0x38bdf8, ringB: 0xa855f7, particles: 0xbae6fd },
  { name: 'Sunset', core: 0xf97316, wire: 0xfdba74, ringA: 0xfb7185, ringB: 0xfacc15, particles: 0xfef08a },
  { name: 'Emerald', core: 0x10b981, wire: 0x6ee7b7, ringA: 0x34d399, ringB: 0x22d3ee, particles: 0xa7f3d0 },
];
let themeIndex = 0;

// Scene, Camera, Renderer
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1.3, 4.8);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.9;

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.2);
keyLight.position.set(4, 5, 4);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xa855f7, 1.6);
rimLight.position.set(-4, -3, -2);
scene.add(rimLight);

const cursorLight = new THREE.PointLight(0xffffff, 2.5, 10);
cursorLight.position.set(0, 0, 3);
scene.add(cursorLight);

// Centerpiece: TorusKnot + Wireframe Aura
const knotGeo = new THREE.TorusKnotGeometry(0.85, 0.26, 128, 24);
const knotMat = new THREE.MeshStandardMaterial({
  color: themes[0].core,
  roughness: 0.2,
  metalness: 0.78,
});
const knotMesh = new THREE.Mesh(knotGeo, knotMat);
scene.add(knotMesh);

const wireMat = new THREE.MeshBasicMaterial({
  color: themes[0].wire,
  wireframe: true,
  transparent: true,
  opacity: 0.18,
});
const wireMesh = new THREE.Mesh(new THREE.TorusKnotGeometry(0.89, 0.28, 72, 14), wireMat);
scene.add(wireMesh);

// Orbital Rings
const ringAMat = new THREE.MeshBasicMaterial({
  color: themes[0].ringA,
  transparent: true,
  opacity: 0.45,
});
const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.015, 12, 96), ringAMat);
ringA.rotation.x = Math.PI * 0.35;
scene.add(ringA);

const ringBMat = new THREE.MeshBasicMaterial({
  color: themes[0].ringB,
  transparent: true,
  opacity: 0.4,
});
const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.012, 12, 96), ringBMat);
ringB.rotation.y = Math.PI * 0.25;
scene.add(ringB);

// Floating Particle Wave
const particleCount = 600;
const positions = new Float32Array(particleCount * 3);
const baseY = new Float32Array(particleCount);
const phases = new Float32Array(particleCount);

for (let i = 0; i < particleCount; i++) {
  const radius = 2.4 + Math.random() * 4.5;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  baseY[i] = radius * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 1] = baseY[i];
  positions[i * 3 + 2] = radius * Math.cos(phi);
  phases[i] = Math.random() * Math.PI * 2;
}

const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particleMat = new THREE.PointsMaterial({
  color: themes[0].particles,
  size: 0.035,
  transparent: true,
  opacity: 0.78,
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

// Interactive Mouse Light
window.addEventListener('pointermove', (e) => {
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = -(e.clientY / window.innerHeight) * 2 + 1;
  cursorLight.position.x = nx * 3.5;
  cursorLight.position.y = ny * 2.5;
});

// HUD Controls
let isPlaying = true;
const playBtn = document.getElementById('toggle-play');
const orbitBtn = document.getElementById('toggle-orbit');
const themeBtn = document.getElementById('cycle-theme');

playBtn.addEventListener('click', () => {
  isPlaying = !isPlaying;
  playBtn.textContent = isPlaying ? 'Pause' : 'Play';
});

orbitBtn.addEventListener('click', () => {
  controls.autoRotate = !controls.autoRotate;
  orbitBtn.textContent = `Auto-Orbit: ${controls.autoRotate ? 'On' : 'Off'}`;
});

themeBtn.addEventListener('click', () => {
  themeIndex = (themeIndex + 1) % themes.length;
  const t = themes[themeIndex];
  knotMat.color.setHex(t.core);
  wireMat.color.setHex(t.wire);
  ringAMat.color.setHex(t.ringA);
  ringBMat.color.setHex(t.ringB);
  particleMat.color.setHex(t.particles);
  keyLight.color.setHex(t.ringA);
  rimLight.color.setHex(t.ringB);
  themeBtn.textContent = `Theme: ${t.name}`;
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
let elapsedOffset = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  if (isPlaying) {
    elapsedOffset += delta;
    const t = elapsedOffset;

    // Gentle breathing scale & rotation
    const pulse = 1 + Math.sin(t * 2.0) * 0.04;
    knotMesh.scale.setScalar(pulse);
    knotMesh.rotation.y = t * 0.45;
    knotMesh.rotation.x = Math.sin(t * 0.35) * 0.3;

    wireMesh.scale.setScalar(pulse);
    wireMesh.rotation.copy(knotMesh.rotation);

    // Orbital rings
    ringA.rotation.z = t * 0.5;
    ringA.rotation.y = Math.sin(t * 0.4) * 0.4;
    ringB.rotation.x = -t * 0.35;
    ringB.rotation.z = Math.cos(t * 0.3) * 0.3;

    // Floating particle wave
    const posAttr = particleGeo.getAttribute('position');
    for (let i = 0; i < particleCount; i++) {
      posAttr.array[i * 3 + 1] = baseY[i] + Math.sin(t * 1.4 + phases[i]) * 0.14;
    }
    posAttr.needsUpdate = true;
    particles.rotation.y = -t * 0.06;
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();

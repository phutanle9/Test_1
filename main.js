import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Scene, Camera, Renderer
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1.2, 4.2);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.2);
keyLight.position.set(4, 5, 4);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xa855f7, 1.6);
rimLight.position.set(-4, -3, -2);
scene.add(rimLight);

// Centerpiece: Solid + Wireframe Icosahedron
const geometry = new THREE.IcosahedronGeometry(1.1, 1);
const coreMaterial = new THREE.MeshStandardMaterial({
  color: 0x0ea5e9,
  roughness: 0.25,
  metalness: 0.7,
  flatShading: true,
});
const coreMesh = new THREE.Mesh(geometry, coreMaterial);
scene.add(coreMesh);

const wireMaterial = new THREE.MeshBasicMaterial({
  color: 0x7dd3fc,
  wireframe: true,
  transparent: true,
  opacity: 0.35,
});
const wireMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.14, 1), wireMaterial);
scene.add(wireMesh);

// Orbiting Particles
const particleCount = 400;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  const radius = 2.4 + Math.random() * 4.5;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = radius * Math.cos(phi);
}

const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particleMaterial = new THREE.PointsMaterial({
  color: 0xbae6fd,
  size: 0.035,
  transparent: true,
  opacity: 0.75,
});
const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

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
  const elapsed = clock.getElapsedTime();

  coreMesh.rotation.y = elapsed * 0.45;
  coreMesh.rotation.x = Math.sin(elapsed * 0.3) * 0.2;
  wireMesh.rotation.copy(coreMesh.rotation);

  particles.rotation.y = -elapsed * 0.05;

  controls.update();
  renderer.render(scene, camera);
}

animate();

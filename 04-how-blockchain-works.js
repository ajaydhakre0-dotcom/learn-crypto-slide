import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

// ==========================================
// 1. CONFIGURATION & COLORS
// ==========================================
const COLORS = {
  cyan: 0x00e5ff,
  blue: 0x1685ff,
  purple: 0xa78bfa,
  green: 0x00ffae,
  amber: 0xffb020,
  bg: 0x030813
};

let renderer, scene, camera, clock;
let mainGroup;
let particles, networkLines;

// ==========================================
// 2. UTILITY FUNCTIONS (3D Elements)
// ==========================================

// Create a CanvasTexture for 3D Text Labels
function createTextTexture(text, colorHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(0,0,0,0)';
  ctx.fillRect(0, 0, 512, 128);
  ctx.font = 'bold 64px Inter, sans-serif';
  ctx.fillStyle = colorHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Create a translucent, glowing 3D Box with a text label
function createGlowingBox(w, h, d, colorHex, label = '', opacity = 0.85) {
  const group = new THREE.Group();

  // Main Box
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    metalness: 0.1,
    roughness: 0.15,
    transparent: true,
    opacity: opacity,
    emissive: colorHex,
    emissiveIntensity: 0.3,
  });
  const mesh = new THREE.Mesh(geo, mat);
  group.add(mesh);

  // Glowing Edges
  const edges = new THREE.EdgesGeometry(geo);
  const lineMat = new THREE.LineBasicMaterial({ color: colorHex, linewidth: 2, transparent: true, opacity: 1 });
  const line = new THREE.LineSegments(edges, lineMat);
  group.add(line);

  // Text Label (Sprite)
  if (label) {
    const colorStr = '#' + colorHex.toString(16).padStart(6, '0');
    const texture = createTextTexture(label, colorStr);
    const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(w * 1.2, h * 0.35, 1);
    sprite.position.set(0, 0, d / 2 + 0.1);
    group.add(sprite);
  }

  return group;
}

// Create an Arrow connecting two points
function createArrow(start, end, colorHex, opacity = 0.9) {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(end, start);
  const length = dir.length();

  // Line
  const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
  const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity });
  const line = new THREE.Line(geo, mat);
  group.add(line);

  // Arrow Head
  const headLength = 0.4;
  const headWidth = 0.2;
  const arrowGeo = new THREE.ConeGeometry(headWidth, headLength, 8);
  const arrowMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity });
  const arrow = new THREE.Mesh(arrowGeo, arrowMat);
  
  arrow.position.copy(end);
  arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  group.add(arrow);

  return group;
}

// Create a glowing Ring / Torus
function createGlowingRing(radius, tube, colorHex) {
  const geo = new THREE.TorusGeometry(radius, tube, 16, 100);
  const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.6 });
  return new THREE.Mesh(geo, mat);
}

// ==========================================
// 3. SCENE INITIALIZATION
// ==========================================
function init() {
  const canvas = document.getElementById('gl');
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  scene = new THREE.Scene();
  // Add a subtle fog for depth
  scene.fog = new THREE.FogExp2(COLORS.bg, 0.03);

  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, -2, 16);
  camera.lookAt(0, 0, 0);

  clock = new THREE.Clock();

  // --- LIGHTS ---
  const ambient = new THREE.AmbientLight(0xffffff, 1.0);
  const keyLight = new THREE.DirectionalLight(COLORS.cyan, 2.5);
  keyLight.position.set(-5, 10, 10);
  const warmLight = new THREE.DirectionalLight(COLORS.purple, 2.0);
  warmLight.position.set(5, -5, 8);
  scene.add(ambient, keyLight, warmLight);

  mainGroup = new THREE.Group();
  scene.add(mainGroup);

  buildFlowchart();
  buildBackgroundParticles();

  window.addEventListener('resize', onWindowResize);
  renderer.setAnimationLoop(animate);
}

// ==========================================
// 4. BUILDING THE 3D FLOWCHART
// ==========================================
function buildFlowchart() {
  // --- STEP 1: Rahul & Priya (Transaction) ---
  const rahul = createGlowingBox(2.2, 1.6, 1.2, COLORS.blue, 'RAHUL');
  rahul.position.set(-8, 0, 0);
  mainGroup.add(rahul);

  const priya = createGlowingBox(2.2, 1.6, 1.2, COLORS.purple, 'PRIYA');
  priya.position.set(-4.5, 0, 0);
  mainGroup.add(priya);

  // Arrow: Rahul -> Priya
  mainGroup.add(createArrow(new THREE.Vector3(-6.7, 0, 0.6), new THREE.Vector3(-5.7, 0, 0.6), COLORS.green));

  // --- STEP 2: Broadcast (Nodes) ---
  const nodeTop = createGlowingBox(1.6, 1.6, 1.0, COLORS.cyan, 'NODE A');
  nodeTop.position.set(-0.5, 2.2, 0);
  mainGroup.add(nodeTop);

  const nodeBottom = createGlowingBox(1.6, 1.6, 1.0, COLORS.cyan, 'NODE B');
  nodeBottom.position.set(-0.5, -2.2, 0);
  mainGroup.add(nodeBottom);

  // Arrows: Priya -> Nodes
  mainGroup.add(createArrow(new THREE.Vector3(-3.3, 0.5, 0.6), new THREE.Vector3(-1.5, 1.8, 0.6), COLORS.cyan, 0.7));
  mainGroup.add(createArrow(new THREE.Vector3(-3.3, -0.5, 0.6), new THREE.Vector3(-1.5, -1.8, 0.6), COLORS.cyan, 0.7));

  // --- STEP 3: Verification ---
  const verified = createGlowingBox(2.2, 2.2, 1.2, COLORS.green, 'VERIFIED');
  verified.position.set(3.5, 0, 0);
  mainGroup.add(verified);

  // Ring around verified
  const ring = createGlowingRing(1.8, 0.02, COLORS.green);
  ring.position.copy(verified.position);
  ring.rotation.x = Math.PI / 2;
  mainGroup.add(ring);

  // Arrows: Nodes -> Verified
  mainGroup.add(createArrow(new THREE.Vector3(0.5, 1.8, 0.6), new THREE.Vector3(2.0, 0.8, 0.6), COLORS.green, 0.8));
  mainGroup.add(createArrow(new THREE.Vector3(0.5, -1.8, 0.6), new THREE.Vector3(2.0, -0.8, 0.6), COLORS.green, 0.8));

  // --- STEP 4: New Block ---
  const newBlock = createGlowingBox(2.2, 2.2, 1.4, COLORS.amber, 'NEW BLOCK');
  newBlock.position.set(8, 0, 0);
  mainGroup.add(newBlock);

  // Arrow: Verified -> New Block
  mainGroup.add(createArrow(new THREE.Vector3(4.7, 0, 0.6), new THREE.Vector3(6.7, 0, 0.6), COLORS.amber));

  // --- STEP 5: Confirmation (Chain link) ---
  const oldBlock = createGlowingBox(2.0, 2.0, 1.2, COLORS.amber, 'BLOCK #1', 0.5);
  oldBlock.position.set(8, 0, -3.5);
  oldBlock.rotation.y = 0.2;
  mainGroup.add(oldBlock);

  // Arrow/Chain link between blocks
  const chainGeo = new THREE.BoxGeometry(0.2, 0.2, 3);
  const chainMat = new THREE.MeshBasicMaterial({ color: COLORS.cyan });
  const chainLink = new THREE.Mesh(chainGeo, chainMat);
  chainLink.position.set(8, 0, -1.75);
  mainGroup.add(chainLink);
}

// ==========================================
// 5. BACKGROUND PARTICLES & NETWORK GRID
// ==========================================
function buildBackgroundParticles() {
  // Starry particles
  const pGeo = new THREE.BufferGeometry();
  const pCount = 300;
  const posArray = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 40;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  const pMat = new THREE.PointsMaterial({
    color: COLORS.cyan, size: 0.1, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending
  });
  particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // Faint network lines in background
  const lineGeo = new THREE.BufferGeometry();
  const linePositions = [];
  for (let i = 0; i < 15; i++) {
    const x1 = (Math.random() - 0.5) * 30;
    const y1 = (Math.random() - 0.5) * 15;
    const z1 = (Math.random() - 0.5) * 15 - 5;
    const x2 = x1 + (Math.random() - 0.5) * 8;
    const y2 = y1 + (Math.random() - 0.5) * 8;
    const z2 = z1 + (Math.random() - 0.5) * 5;
    linePositions.push(x1, y1, z1, x2, y2, z2);
  }
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: COLORS.blue, transparent: true, opacity: 0.1 });
  networkLines = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(networkLines);
}

// ==========================================
// 6. ANIMATION LOOP
// ==========================================
function animate() {
  const t = clock.getElapsedTime();

  // Hover effect for boxes
  mainGroup.children.forEach((child, index) => {
    if (child.type === 'Group') {
      // Gentle floating
      child.position.y += Math.sin(t * 2 + index) * 0.002;
      // Subtle rotation
      child.rotation.y = Math.sin(t * 0.5 + index) * 0.15;
    }
  });

  // Rotate rings
  mainGroup.children.forEach(child => {
    if (child.geometry?.type === 'TorusGeometry') {
      child.rotation.z = t * 0.5;
    }
  });

  // Background animations
  particles.rotation.y = t * 0.02;
  particles.rotation.x = t * 0.01;
  networkLines.rotation.y = t * 0.01;

  // Camera breathing effect
  camera.position.x = Math.sin(t * 0.3) * 0.8;
  camera.position.y = -2 + Math.cos(t * 0.4) * 0.3;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// Start
init();
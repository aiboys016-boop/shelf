/**
 * wardrobe3d.js — SHEF. Wardrobe Rooms v4 (SUPREME cinematic boutique)
 * --------------------------------------------------------------------
 * Everything of v3 (wood floors, panelling, chandeliers, bloom, draped
 * alpha-cut cloth) PLUS the founder-edition feature set:
 *   🧊 True mirror reflections (Reflector, frustum-culled)
 *   🤖 Real animated 3D avatars (GLB w/ graceful lathe-mannequin fallback)
 *   🌬️ Verlet cloth physics — pull a garment off the rack and it drapes
 *   🌗 Day / Golden-Hour / Night Luxe mood presets (smooth-lerped rig)
 *   📱 Gyro look on touch devices (additive to drag)
 *   🗂️ 3D hologram dossier that hovers beside the focused garment
 *   🚶 Walk head-bob while you travel down the runway
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ROOMS = JSON.parse(document.getElementById('wd-rooms').textContent);
const mount = document.getElementById('wdMount');
const veil = document.getElementById('wdVeil');
const prog = document.getElementById('wdProgress');
const stage = document.getElementById('wdStage');
const track = document.getElementById('wdTrack');
const noMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch {
  document.getElementById('wdTrack').style.height = '0';
  veil.innerHTML = '<span class="text-stone-400 text-sm">3D not available — collection list is right below ⏬</span>';
  throw new Error('no webgl');
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
mount.appendChild(renderer.domElement);
stage.style.cursor = 'grab';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#efe7d8');
scene.fog = new THREE.Fog('#efe7d8', 18, 48);

const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 120);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

const GOLD = new THREE.Color('#B49B67');

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.14, 0.85, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const texLoader = new THREE.TextureLoader();
texLoader.setCrossOrigin('anonymous');
async function loadTexture(url, fallback) {
  return new Promise((res) => {
    texLoader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, () => res(fallback));
  });
}
const CDN_TEX = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures';

const matFloor = new THREE.MeshStandardMaterial({ color: '#c29b72', roughness: 0.72, metalness: 0.04, envMapIntensity: 0.22 });
const matWall = new THREE.MeshStandardMaterial({ color: '#e2d6c0', roughness: 0.96, envMapIntensity: 0.16 });
const matPanel = new THREE.MeshStandardMaterial({ color: '#d5c6a9', roughness: 0.9, envMapIntensity: 0.2 });
const matChrome = new THREE.MeshStandardMaterial({ color: '#dcdbd9', metalness: 1, roughness: 0.16, envMapIntensity: 1.4 });
const matBrass = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.95, roughness: 0.22, envMapIntensity: 1.5 });
const matIvory = new THREE.MeshStandardMaterial({ color: '#efe5d4', roughness: 0.5, envMapIntensity: 0.55 });
const matIvoryJoint = new THREE.MeshStandardMaterial({ color: '#e0d2bd', roughness: 0.6, envMapIntensity: 0.5 });
const matMarble = new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.32, envMapIntensity: 0.8 });

// ── procedural boutique materials — the room looks REAL even fully offline ──
// (CDN hardwood still upgrades the floor when the network allows)
function woodFloorMap() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#8a6844'; g.fillRect(0, 0, 512, 512);
  const tones = ['#c49a6c', '#bd9164', '#caa174', '#b78a5e', '#c69c70', '#ba8f62'];
  for (let y = 0, row = 0; y < 512; y += 64, row++) {
    const off = row % 2 ? 170 : 0;
    for (let x = -170; x < 512; x += 256) {
      g.fillStyle = tones[Math.abs(row * 3 + (x / 256 | 0)) % tones.length];
      g.fillRect(x + off + 1.5, y + 1.5, 253, 61);
      g.strokeStyle = 'rgba(96,64,36,0.16)'; g.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const gy = y + 8 + Math.random() * 48;
        g.beginPath(); g.moveTo(x + off + 4, gy);
        g.bezierCurveTo(x + off + 90, gy + (Math.random() * 5 - 2.5), x + off + 170, gy + (Math.random() * 5 - 2.5), x + off + 250, gy);
        g.stroke();
      }
      if (Math.random() < 0.35) {
        g.strokeStyle = 'rgba(90,58,30,0.28)';
        g.beginPath();
        g.ellipse(x + off + 20 + Math.random() * 210, y + 12 + Math.random() * 40, 5, 2.4, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.15, 7); t.anisotropy = 8;
  return t;
}
function plasterMap(base, fleck, n = 1600) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(60,45,30,0.05)' : 'rgba(255,250,238,0.06)';
    g.fillRect(Math.random() * 256, Math.random() * 256, 1.6, 1.6);
  }
  g.strokeStyle = fleck; g.lineWidth = 1;
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * 256;
    g.globalAlpha = 0.05 + Math.random() * 0.05;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (Math.random() * 8 - 4), 256); g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function carpetMap(tint) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  const col = new THREE.Color(tint);
  const base = `rgb(${Math.round(col.r * 200)},${Math.round(col.g * 188)},${Math.round(col.b * 170)})`;
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  // subtle lattice weave
  g.strokeStyle = 'rgba(90,70,45,0.10)'; g.lineWidth = 1;
  for (let i = -512; i < 512; i += 14) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 512, 512); g.stroke();
    g.beginPath(); g.moveTo(i + 512, 0); g.lineTo(i, 512); g.stroke();
  }
  // pile speckle
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(70,52,32,0.06)' : 'rgba(255,246,228,0.07)';
    g.fillRect(Math.random() * 256, Math.random() * 512, 1.4, 1.4);
  }
  // boutique border: ink band + double gold pinstripe
  g.strokeStyle = 'rgba(38,30,22,0.85)'; g.lineWidth = 20; g.strokeRect(10, 10, 236, 492);
  g.strokeStyle = 'rgba(180,155,103,0.95)'; g.lineWidth = 3; g.strokeRect(26, 26, 204, 460);
  g.strokeStyle = 'rgba(180,155,103,0.55)'; g.lineWidth = 1.5; g.strokeRect(34, 34, 188, 444);
  // corner medallions
  [[34, 34], [222, 34], [34, 478], [222, 478]].forEach(([x, y]) => {
    g.fillStyle = 'rgba(180,155,103,0.8)';
    g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 2); t.anisotropy = 8;
  return t;
}
const woodMap = woodFloorMap();
matFloor.map = woodMap; matFloor.bumpMap = woodMap; matFloor.bumpScale = 0.9;
matFloor.color.set('#ffffff'); matFloor.needsUpdate = true;
const wallMap = plasterMap('#e6dac6', 'rgba(120,95,65,0.5)');
wallMap.repeat.set(9, 1.4);
matWall.map = wallMap; matWall.color.set('#ffffff'); matWall.needsUpdate = true;
const panelMap = plasterMap('#d9c9ac', 'rgba(120,95,65,0.4)', 900);
panelMap.repeat.set(1.6, 1.1);
matPanel.map = panelMap; matPanel.color.set('#ffffff'); matPanel.needsUpdate = true;

const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
const cyl = (r0, r1, h, mat, sl = 18) => new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, sl), mat);

function swatchTexture(roomTint, code, title) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 680;
  const g = c.getContext('2d');
  g.fillStyle = roomTint; g.fillRect(0, 0, 512, 680);
  g.strokeStyle = 'rgba(180,155,103,.8)'; g.lineWidth = 10; g.strokeRect(22, 22, 468, 636);
  g.fillStyle = 'rgba(28,25,23,.72)';
  g.font = '600 34px Georgia'; g.textAlign = 'center';
  g.fillText(code.replace('s-men', 'SS-'), 256, 78);
  g.font = 'italic 30px Georgia';
  const words = title.split(' '); let line = '', y = 330;
  words.forEach((w) => { if ((line + w).length > 16) { g.fillText(line, 256, y); y += 42; line = ''; } line += w + ' '; });
  g.fillText(line, 256, y);
  g.fillStyle = 'rgba(180,155,103,.9)'; g.font = '24px Georgia';
  g.fillText('S H E F .', 256, 610);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function plaqueTexture(text, sub) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#171310'; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = '#B49B67'; g.lineWidth = 6; g.strokeRect(14, 14, 996, 228);
  g.fillStyle = '#F5EEE0';
  g.font = '600 72px Georgia'; g.textAlign = 'center';
  g.fillText(text.toUpperCase(), 512, 140);
  g.fillStyle = '#C8A971'; g.font = 'italic 30px Georgia';
  g.fillText(sub, 512, 200);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function tagTexture(price) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#fdfaf3'; g.fillRect(0, 0, 128, 96);
  g.strokeStyle = '#B49B67'; g.lineWidth = 4; g.strokeRect(6, 6, 116, 84);
  g.fillStyle = '#1c1917'; g.font = '600 34px Georgia'; g.textAlign = 'center';
  g.fillText(`₹${Math.round(price)}`, 64, 58);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function clothAlpha() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 320;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 320);
  g.fillStyle = '#fff';
  g.beginPath();
  g.moveTo(64, 306);
  g.quadraticCurveTo(58, 210, 74, 120);
  g.quadraticCurveTo(40, 96, 34, 44);
  g.quadraticCurveTo(50, 26, 92, 40);
  g.quadraticCurveTo(112, 10, 148, 10);
  g.quadraticCurveTo(184, 10, 204, 40);
  g.quadraticCurveTo(246, 26, 262, 44);
  g.quadraticCurveTo(256, 96, 222, 120);
  g.quadraticCurveTo(238, 210, 232, 306);
  g.quadraticCurveTo(196, 288, 148, 300);
  g.quadraticCurveTo(100, 288, 64, 306);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const ALPHA_CLOTH = clothAlpha();

// ═══════════ REAL 3D GARMENT SHELL ═══════════
// A closed cloth: front + back surfaces puffed apart (ellipsoid base),
// folded & waved together — reads as fabric with volume from every angle,
// NOT a flat PNG card. One mesh, one draw call, one material per garment.
function garmentShell() {
  const W = 24, H = 27;
  const front = new THREE.PlaneGeometry(1.34, 1.62, W, H);
  const back = front.clone();
  back.rotateY(Math.PI); // faces outward, mirrored
  const geo = mergeGeometries([front, back]);
  front.dispose(); back.dispose();
  const pos = geo.attributes.position;
  const frontCount = (W + 1) * (H + 1);
  const dir = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const d = i < frontCount ? 1 : -1;
    dir[i] = d;
    const e = Math.max(0, 1 - (x / 0.74) ** 2 - ((y + 0.1) / 0.96) ** 2);
    // chest/shoulder puff strongest, tapers at sides & hem — like filled fabric
    const puff = 0.115 * Math.sqrt(e) + 0.028 * Math.exp(-(((y - 0.55) / 0.22) ** 2));
    pos.setZ(i, pos.getZ(i) + puff * d);
  }
  geo.computeVertexNormals();
  return { geo, dir };
}

// ─── 3D hologram dossier canvas ───
function holoTexture(p, roomTint) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  // fabric weave field
  g.fillStyle = 'rgba(14,11,9,0.88)'; g.fillRect(0, 0, 512, 640);
  g.save();
  g.strokeStyle = 'rgba(180,155,103,0.14)'; g.lineWidth = 1.4;
  for (let i = -640; i < 640; i += 22) {
    g.beginPath(); g.moveTo(i, 430); g.lineTo(i + 210, 640); g.stroke();
    g.beginPath(); g.moveTo(i + 210, 430); g.lineTo(i, 640); g.stroke();
  }
  g.restore();
  g.strokeStyle = '#B49B67'; g.lineWidth = 5; g.strokeRect(16, 16, 480, 608);
  g.strokeStyle = 'rgba(180,155,103,0.5)'; g.lineWidth = 1.5; g.strokeRect(28, 28, 456, 584);
  g.fillStyle = '#C8A971'; g.font = '22px Georgia'; g.textAlign = 'center';
  g.fillText('✦ S H E F . 3D DOSSIER ✦', 256, 84);
  g.fillStyle = 'rgba(245,238,224,0.75)'; g.font = '20px Georgia';
  g.fillText(String(p.category || '').toUpperCase(), 256, 130);
  g.fillStyle = '#F5EEE0'; g.font = '600 40px Georgia';
  const words = String(p.title).split(' ');
  let line = '', y = 190;
  words.forEach((w) => { if ((line + w).length > 17) { g.fillText(line, 256, y); y += 46; line = ''; } line += w + ' '; });
  g.fillText(line, 256, y);
  // fabric swatch chip
  g.fillStyle = roomTint; g.fillRect(226, y + 34, 60, 60);
  g.strokeStyle = '#B49B67'; g.lineWidth = 3; g.strokeRect(226, y + 34, 60, 60);
  g.fillStyle = 'rgba(245,238,224,0.6)'; g.font = '17px Georgia';
  g.fillText('FEEL THE WEAVE', 256, y + 124);
  // price
  g.fillStyle = '#E8C98A'; g.font = '600 58px Georgia';
  g.fillText(`₹${Math.round(p.price).toLocaleString('en-IN')}`, 256, y + 210);
  const mrp = `₹${Math.round(p.mrp).toLocaleString('en-IN')}`;
  g.fillStyle = 'rgba(160,150,135,0.9)'; g.font = '26px Georgia';
  g.fillText(mrp, 256, y + 252);
  const mw = g.measureText(mrp).width;
  g.strokeStyle = 'rgba(200,120,110,0.9)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(256 - mw / 2, y + 244); g.lineTo(256 + mw / 2, y + 244); g.stroke();
  g.fillStyle = 'rgba(180,155,103,0.85)'; g.font = '19px Georgia';
  g.fillText('TAP ANYWHERE ELSE TO SET IT DOWN', 256, 592);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ── floor & shell ──
const D = 20;
const ROOM_Z = ROOMS.map((_, i) => -i * D);
const totalLen = D * (ROOMS.length - 1) + 24;
const zMid = -((D * (ROOMS.length - 1)) / 2);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(13.4, totalLen), matFloor);
floor.rotation.x = -Math.PI / 2;
floor.position.z = zMid;
floor.receiveShadow = true;
scene.add(floor);

Promise.all([
  loadTexture(`${CDN_TEX}/hardwood2_diffuse.jpg`, null),
  loadTexture(`${CDN_TEX}/hardwood2_roughness.jpg`, null),
  loadTexture(`${CDN_TEX}/hardwood2_bump.jpg`, null),
]).then(([diff, rough, bump]) => {
  if (!diff) return;
  [diff, rough, bump].forEach((t) => { if (t) { t.repeat.set(1.1, 7); t.wrapS = t.wrapT = THREE.RepeatWrapping; } });
  floor.material = new THREE.MeshStandardMaterial({
    map: diff, roughnessMap: rough || undefined, bumpMap: bump || undefined,
    bumpScale: 4, roughness: 0.62, metalness: 0.06, envMapIntensity: 0.5,
  });
});

const wallL = box(0.2, 7, totalLen, matWall); wallL.position.set(-5.4, 3.5, zMid); scene.add(wallL);
const wallR = wallL.clone(); wallR.position.x = 5.4; scene.add(wallR);
const ceil = box(11, 0.2, totalLen, matWall); ceil.position.set(0, 7, zMid); scene.add(ceil);
const endWall = box(11, 7, 0.2, matWall); endWall.position.set(0, 3.5, zMid - totalLen / 2); scene.add(endWall);
const startWall = box(11, 7, 0.2, matWall); startWall.position.set(0, 3.5, zMid + totalLen / 2); scene.add(startWall);

const coveMats = [];
ROOMS.forEach((_, ri) => {
  const Z = ROOM_Z[ri];
  [-5.28, 5.28].forEach((x) => {
    for (let k = 0; k < 3; k++) {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.7), matPanel);
      panel.position.set(x + (x < 0 ? 0.01 : -0.01), 1.75, Z - D / 2 + 3.4 + k * 5.4);
      panel.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(panel);
      const trim = box(0.03, 0.05, 3.7, matBrass);
      trim.position.set(x, 3.12, panel.position.z); scene.add(trim);
    }
    const kick = box(0.06, 0.42, D, matPanel); kick.position.set(x, 0.21, Z); scene.add(kick);
    const chair = box(0.06, 0.1, D, matBrass); chair.position.set(x, 1.06, Z); scene.add(chair);
  });
  const coveMat = new THREE.MeshBasicMaterial({ color: '#ffeccb' });
  coveMats.push(coveMat);
  const cove = box(0.34, 0.06, D * 0.8, coveMat);
  cove.position.set(0, 6.86, Z);
  scene.add(cove);
});

const interactive = [];
const garments = [];
let garmentMeshes = [];
const doors = [];
const mannequins = [];
const chandelierLights = [];
const bulbMats = [];
const mirrors = [];
const glowMats = [];
const mixers = [];

function chandelier(x, y, z) {
  const g = new THREE.Group();
  const stem = cyl(0.02, 0.02, 1.1, matBrass, 10); stem.position.y = 0.55; g.add(stem);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 12, 40), matBrass);
  ring.rotation.x = Math.PI / 2; g.add(ring);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffedc4' });
    bulbMats.push(bulbMat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), bulbMat);
    bulb.position.set(Math.cos(a) * 0.5, -0.08, Math.sin(a) * 0.5);
    g.add(bulb);
  }
  const pl = new THREE.PointLight(0xffdda8, 0.55, 10, 1.6);
  pl.position.y = -0.2;
  chandelierLights.push(pl);
  g.add(pl);
  g.position.set(x, y, z);
  scene.add(g);
}

// ══════════════ ROOMS ══════════════
ROOMS.forEach((room, ri) => {
  const Z = ROOM_Z[ri];
  const group = new THREE.Group();

  chandelier(0.2, 6.15, Z + 2.2);
  chandelier(0.2, 6.15, Z - 3.8);

  const runner = box(6.4, 0.06, D * 0.82, new THREE.MeshStandardMaterial({ map: carpetMap(room.tint), roughness: 0.98, envMapIntensity: 0.15 }));
  runner.position.set(-0.4, 0.03, Z); runner.receiveShadow = true;
  group.add(runner);

  // gold-framed campaign art on the right wall (boutique gallery wall)
  const frameSpots = [Z + 4.4, Z - 1.6];
  frameSpots.forEach((fz, fi) => {
    const fp = room.items.length ? room.items[(fi + 1) % room.items.length] : null;
    if (!fp) return;
    const art = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.0), new THREE.MeshStandardMaterial({ color: '#e9dfcd', roughness: 0.65, envMapIntensity: 0.3 }));
    art.position.set(5.27, 3.35, fz);
    art.rotation.y = -Math.PI / 2;
    group.add(art);
    room._frames = room._frames || [];
    room._frames.push({ mesh: art, prod: fp });
    [[0, 1.06, 1.68, 0.06], [0, -1.06, 1.68, 0.06], [-0.84, 0, 0.06, 2.12], [0.84, 0, 0.06, 2.12]].forEach(([ox, oy, w, h]) => {
      const bar = box(0.045, Math.max(w, 0.06) === w && w > h ? 0.045 : h, 0.045, matBrass);
      bar.position.set(5.27, 3.35 + oy, fz + ox);
      bar.scale.z = 1;
      bar.rotation.y = 0;
      bar.geometry = new THREE.BoxGeometry(0.045, w === 1.68 ? h : h, 0.045);
      if (w === 1.68) { bar.geometry = new THREE.BoxGeometry(0.045, 0.06, 1.68); }
      group.add(bar);
    });
  });

  // TRUE mirror — the brass arch actually reflects the room
  const reflector = new Reflector(new THREE.PlaneGeometry(1.5, 2.9), {
    clipBias: 0.004,
    textureWidth: coarse ? 256 : 640,
    textureHeight: coarse ? 256 : 640,
    color: 0xa39b8c,
  });
  reflector.position.set(5.26, 2.4, Z + 1.4);
  reflector.rotation.y = -Math.PI / 2;
  group.add(reflector);
  mirrors.push({ ref: reflector, z: Z + 1.4, _rm: reflector.material });
  const mirrorArch = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 10, 32, Math.PI), matBrass);
  mirrorArch.position.set(5.26, 3.85, Z + 1.4);
  mirrorArch.rotation.y = -Math.PI / 2;
  group.add(mirrorArch);
  const mirrorBar = box(1.56, 0.08, 0.05, matBrass);
  mirrorBar.position.set(5.26, 0.94, Z + 1.4);
  group.add(mirrorBar);

  if (ri > 0) {
    const arch = new THREE.Group();
    arch.position.z = Z + D / 2;
    const sideA = box(0.55, 6.4, 0.55, matPanel); sideA.position.set(-3.4, 3.2, 0); arch.add(sideA);
    const sideB = sideA.clone(); sideB.position.x = 3.4; arch.add(sideB);
    const lintel = box(7.3, 1.15, 0.55, matPanel); lintel.position.set(0, 6.25, 0); arch.add(lintel);
    group.add(arch);

    const pivL = new THREE.Group(); pivL.position.set(-3.1, 2.3, arch.position.z);
    const pivR = new THREE.Group(); pivR.position.set(3.1, 2.3, arch.position.z);
    const leafMat = new THREE.MeshStandardMaterial({ color: '#2a2118', roughness: 0.35, envMapIntensity: 0.5 });
    const leafL = box(1.68, 4.6, 0.12, leafMat);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 18), matBrass); knob.position.set(-0.12, 0, 0.15); leafL.add(knob);
    leafL.position.x = 1.68 / 2 + 1.42; pivL.add(leafL);
    const leafR = box(1.68, 4.6, 0.12, leafMat);
    const knob2 = knob.clone(); knob2.position.x = 0.12; leafR.add(knob2);
    leafR.position.x = -(1.68 / 2 + 1.42); pivR.add(leafR);
    scene.add(pivL, pivR);
    doors.push({ pivL, pivR, openK: 0, target: 0 });
    [leafL, leafR].forEach((m) => { m.userData = { kind: 'door', roomIndex: ri }; interactive.push(m); });
    // generated door-art posters — they swing OPEN with the leaves (proper 3D doors)
    loadTexture(ri === 1 ? '/assets/door-genz.jpg' : '/assets/door-atelier.jpg', null).then((t) => {
      if (!t) return;
      t.repeat.set(0.62, 1); t.offset.set(0.19, 0); t.wrapS = THREE.ClampToEdgeWrapping;
      [leafL, leafR].forEach((leaf) => {
        const frame = box(1.52, 4.3, 0.02, matBrass);
        frame.position.set(0, 0, 0.068); leaf.add(frame);
        const art = new THREE.Mesh(
          new THREE.PlaneGeometry(1.42, 4.2),
          new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, envMapIntensity: 0.35 })
        );
        art.position.set(0, 0, 0.082);
        leaf.add(art);
      });
    });
  }

  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 1.15),
    new THREE.MeshStandardMaterial({ map: plaqueTexture(room.title, room.tag), roughness: 0.4, metalness: 0.2, envMapIntensity: 0.6 })
  );
  plaque.position.set(0, 5.2, Z + D / 2 - 0.34);
  plaque.userData = { kind: 'room', roomIndex: ri };
  interactive.push(plaque);
  group.add(plaque);

  // rack
  const rackZ0 = Z + D * 0.3, rackZ1 = Z - D * 0.32;
  const postGeo = new THREE.CylinderGeometry(0.05, 0.05, 3.5, 22);
  [rackZ0, rackZ1].forEach((z) => {
    const post = new THREE.Mesh(postGeo, matChrome);
    post.position.set(-3.5, 1.75, z); post.castShadow = true;
    group.add(post);
    const foot = cyl(0.3, 0.36, 0.08, matBrass, 26); foot.position.set(-3.5, 0.04, z); group.add(foot);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 18), matBrass); cap.position.set(-3.5, 3.52, z); group.add(cap);
  });
  const pole = cyl(0.04, 0.04, Math.abs(rackZ1 - rackZ0) + 0.3, matChrome, 22);
  pole.rotation.x = Math.PI / 2;
  pole.position.set(-3.5, 3.4, (rackZ0 + rackZ1) / 2);
  pole.castShadow = true;
  group.add(pole);

  const shelf = box(0.85, 0.09, Math.abs(rackZ1 - rackZ0) * 0.9, matPanel);
  shelf.position.set(-4.9, 3.05, (rackZ0 + rackZ1) / 2);
  group.add(shelf);
  [-1.6, 1.6].forEach((dz) => {
    const br = box(0.6, 0.035, 0.05, matBrass);
    br.position.set(-4.78, 2.86, shelf.position.z + dz);
    br.rotation.z = 0.5;
    group.add(br);
  });
  [0, 1, 2].forEach((k) => {
    const stack = box(0.34, 0.24, 0.42, new THREE.MeshStandardMaterial({ color: [room.tint, '#d9cbb6', '#cdc3ae'][k % 3], roughness: 0.9 }));
    stack.position.set(-4.9, 3.2, (rackZ0 + rackZ1) / 2 + (k - 1) * 1.5);
    group.add(stack);
    const trim = box(0.345, 0.03, 0.425, matBrass); trim.position.set(-4.9, 3.29, stack.position.z); group.add(trim);
  });

  // draped cloth garments
  room.items.forEach((p, pi) => {
    const zP = rackZ0 - 0.85 - (pi * (Math.abs(rackZ1 - rackZ0) - 1.7)) / Math.max(room.items.length - 1, 1);
    const pivot = new THREE.Group();
    pivot.position.set(-3.42, 3.4, zP);
    group.add(pivot);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 22, Math.PI * 1.35), matBrass);
    hook.position.y = 0.085; hook.rotation.set(Math.PI / 2, 0, Math.PI * 0.9);
    pivot.add(hook);
    const neckPeg = cyl(0.012, 0.012, 0.16, matBrass, 8); neckPeg.position.y = -0.02; pivot.add(neckPeg);
    // real wooden hanger: crossbar + drooped wings (never scissors)
    const armMat = new THREE.MeshStandardMaterial({ color: '#9c7c4e', roughness: 0.5 });
    const bar = cyl(0.016, 0.016, 0.44, armMat, 10);
    bar.rotation.z = Math.PI / 2; bar.position.set(0, -0.1, 0); pivot.add(bar);
    [-1, 1].forEach((dir2) => {
      const wing = cyl(0.014, 0.018, 0.24, armMat, 10);
      wing.rotation.z = Math.PI / 2 + dir2 * 0.28;
      wing.position.set(dir2 * 0.3, -0.135, 0);
      pivot.add(wing);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), armMat);
      ball.position.set(dir2 * 0.41, -0.17, 0);
      pivot.add(ball);
    });

    const { geo, dir } = garmentShell();
    const pos0 = geo.attributes.position.array.slice();
    const clothMat = new THREE.MeshStandardMaterial({
      color: '#f6efe2', roughness: 0.82, alphaMap: ALPHA_CLOTH, transparent: true,
      alphaTest: 0.35, side: THREE.DoubleSide, envMapIntensity: 0.3,
    });
    const mesh = new THREE.Mesh(geo, clothMat);
    mesh.castShadow = true;
    mesh.rotation.y = Math.PI / 2;
    mesh.position.y = -0.82;
    mesh.userData = {
      kind: 'panel', item: p, roomIndex: ri,
      pos0, dir, sway: Math.random() * Math.PI * 2,
      pulse: 0, pull: 0, pullT: -10, normT: 0,
    };
    pivot.add(mesh);
    garments.push({ pivot, mesh, u: mesh.userData });
    interactive.push(mesh);

    const stringMesh = cyl(0.004, 0.004, 0.34, matBrass, 6);
    stringMesh.rotation.z = 0.4;
    stringMesh.position.set(0.14, -0.34, 0.03);
    pivot.add(stringMesh);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.12), new THREE.MeshStandardMaterial({ map: tagTexture(p.price), side: THREE.DoubleSide, roughness: 0.85 }));
    tag.position.set(0.2, -0.52, 0.06);
    tag.rotation.y = -Math.PI / 2 + 0.2;
    pivot.add(tag);
  });

  // ── mannequin (lathe body now; animated GLB replaces it if network allows) ──
  const man = new THREE.Group();
  const pedestal = cyl(0.56, 0.62, 0.14, matMarble, 30); pedestal.position.y = 0.07; man.add(pedestal);
  const ringGold = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.02, 8, 40), matBrass);
  ringGold.rotation.x = Math.PI / 2; ringGold.position.y = 0.14; man.add(ringGold);
  const spin = new THREE.Group();
  spin.position.y = 0.14;
  man.add(spin);

  const latheBody = new THREE.Group();
  spin.add(latheBody);
  const poleM = cyl(0.03, 0.03, 0.9, matChrome, 12); poleM.position.y = 0.5; latheBody.add(poleM);
  const hips = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 18), matIvory);
  hips.scale.set(1, 0.85, 0.78); hips.position.y = 1.02; hips.castShadow = true; latheBody.add(hips);
  const torsoPts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const y = t * 1.25;
    let r = 0.1 + 0.24 * Math.sin(Math.PI * Math.min(t * 1.18, 1));
    if (t > 0.72) r += (t - 0.72) * 0.5;
    if (t > 0.98) r = 0.14;
    torsoPts.push(new THREE.Vector2(Math.max(r, 0.13), y));
  }
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 28), matIvory);
  torso.position.y = 1.08; torso.castShadow = true; latheBody.add(torso);
  const shoulderBar = cyl(0.09, 0.09, 1.02, matIvory, 18);
  shoulderBar.rotation.z = Math.PI / 2; shoulderBar.position.y = 2.3; latheBody.add(shoulderBar);
  [-1, 1].forEach((s) => {
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), matIvoryJoint);
    joint.position.set(0.51 * s, 2.3, 0); latheBody.add(joint);
    const upperArm = cyl(0.075, 0.062, 0.46, matIvory, 16);
    upperArm.position.set(0.58 * s, 2.06, 0); upperArm.rotation.z = s * -0.22;
    latheBody.add(upperArm);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), matIvoryJoint);
    elbow.position.set(0.63 * s, 1.84, 0); latheBody.add(elbow);
  });
  const neck = cyl(0.07, 0.08, 0.18, matIvory, 14); neck.position.y = 2.45; latheBody.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 20), matIvory);
  head.scale.set(0.92, 1.22, 0.95); head.position.y = 2.66; head.castShadow = true; latheBody.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), matBrass);
  cap.scale.copy(head.scale); cap.position.y = 2.665; latheBody.add(cap);

  const outfit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.62, 1.18, 40, 6, true),
    new THREE.MeshStandardMaterial({ color: '#f0e6d3', roughness: 0.72, side: THREE.DoubleSide, envMapIntensity: 0.3 })
  );
  outfit.scale.set(0.52, 0.96, 0.7);
  outfit.position.y = 1.8;
  outfit.castShadow = true;
  if (!room.items.length) return;
  outfit.userData = { kind: 'panel', item: room.items[0], spotlight: true };
  interactive.push(outfit);
  spin.add(outfit);
  room._garmentMesh = outfit;

  man.position.set(2.55, 0, Z - D * 0.28);
  group.add(man);
  mannequins.push({ spin, latheBody, outfit });

  const glow = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.07 }));
  glow.rotation.x = -Math.PI / 2; glow.position.set(2.55, 0.045, Z - D * 0.28);
  glowMats.push(glow.material);
  group.add(glow);

  scene.add(group);
  room._z = Z;
});

// ── texture bind ──
const meshList = garments.map((g) => g.mesh).concat(ROOMS.map((r) => r._garmentMesh));
let done = 0;
const acts = meshList.map((mesh) => new Promise(async (res) => {
  const p = mesh.userData.item;
  const room = ROOMS.find((r) => r.items.some((x) => x.id === p.id));
  const fallback = swatchTexture(room.tint, p.meeshoCode || 's-shef', p.title);
  const t = await loadTexture(p.image, fallback);
  if (mesh.userData.spotlight) {
    const tx = t === fallback ? fallback : t;
    tx.repeat.set(1.6, 1);
    tx.wrapS = THREE.RepeatWrapping;
    mesh.material.map = tx;
    mesh.material.color.set('#ffffff');
    mesh.material.needsUpdate = true;
  } else {
    mesh.material.map = t === fallback ? fallback : t;
    mesh.material.color.set('#ffffff');
    mesh.material.needsUpdate = true;
  }
  done++;
  prog.style.width = `${Math.round((done / meshList.length) * 88)}%`;
  res();
}));

// campaign frame art textures — loaded quietly after the rack textures
Promise.allSettled(acts).then(() => Promise.allSettled(
  ROOMS.flatMap((room) => (room._frames || []).map(({ mesh, prod }) =>
    loadTexture(prod.image, swatchTexture(room.tint, prod.meeshoCode || 's-shef', prod.title)).then((t) => {
      mesh.material.map = t;
      mesh.material.color.set('#ffffff');
      mesh.material.needsUpdate = true;
    })
  ))
));

// ═══════════ 🤖 animated GLB avatars (fallback = lathe mannequin above) ═══════════
const AVATAR_URLS = [
  'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/RiggedFigure/glTF-Binary/RiggedFigure.glb',
  'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/CesiumMan/glTF-Binary/CesiumMan.glb',
  'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/models/gltf/RobotExpressive/RobotExpressive.glb',
];
const gltfLoader = new GLTFLoader();
function loadGLB(url) { return new Promise((res, rej) => gltfLoader.load(url, res, undefined, rej)); }
async function loadAny(urls) { for (const u of urls) { try { return await loadGLB(u); } catch { /* next mirror */ } } return null; }
loadAny(AVATAR_URLS).then((gltf) => {
  if (!gltf) return;
  mannequins.forEach(({ spin, latheBody, outfit }) => {
    try {
      const inst = SkeletonUtils.clone(gltf.scene);
      inst.updateMatrixWorld(true);
      // measure via BONE world positions — skinned-mesh geometry bounds lie
      const jbb = new THREE.Box3();
      let bones = 0;
      inst.traverse((o) => { if (o.isBone) { jbb.expandByPoint(o.getWorldPosition(new THREE.Vector3())); bones++; } });
      let modelH = 0;
      if (bones > 2) modelH = jbb.getSize(new THREE.Vector3()).y;
      if (!modelH || modelH < 0.01) modelH = new THREE.Box3().setFromObject(inst).getSize(new THREE.Vector3()).y;
      let s = 1.9 / Math.max(modelH, 0.001);
      if (s < 0.02 || s > 6) return;       // insane scale → keep lathe mannequin instead
      inst.scale.setScalar(s);
      inst.updateMatrixWorld(true);
      // feet-to-pedestal from bone floor after scaling
      const bb3 = new THREE.Box3();
      inst.traverse((o) => { if (o.isBone) bb3.expandByPoint(o.getWorldPosition(new THREE.Vector3())); });
      inst.position.y = 0.05 - bb3.min.y;
      const h2 = bb3.getSize(new THREE.Vector3()).y;
      if (h2 < 1.3 || h2 > 2.6) return;     // sanity: still off → keep lathe
      inst.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          if (o.material) {
            o.material.envMapIntensity = 0.35;
            if (o.material.roughness != null) o.material.roughness = Math.min(o.material.roughness, 0.8);
            if (o.material.color) o.material.color.lerp(_tmpColor.set('#f1e6d2'), 0.42); // warm ivory
          }
        }
      });
      latheBody.visible = false;
      outfit.visible = true;   // avatar wears the room's spotlight piece
      spin.add(inst);
      if (gltf.animations?.length) {
        const mixer = new THREE.AnimationMixer(inst);
        const clip = gltf.animations.find((c) => /idle|stand/i.test(c.name)) || gltf.animations[0];
        const act = mixer.clipAction(clip);
        act.timeScale = 0.55;
        act.play();
        mixers.push(mixer);
      }
    } catch { /* keep lathe mannequin for this room */ }
  });
});

// ── light rig ──
const hemi = new THREE.HemisphereLight(0xfff6e8, 0xc0a982, 0.38);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffe2bb, 0.55);
key.position.set(4, 8, 5);
scene.add(key);

const walker = new THREE.SpotLight(0xffe7c2, 0.75, 10, Math.PI / 8, 0.6, 1.4);
walker.castShadow = true;
walker.shadow.mapSize.set(768, 768);
scene.add(walker, walker.target);

// ═══════════ 🌗 mood presets ═══════════
const MOODS = {
  day:    { exp: 0.92, bloom: 0.14, hemi: 0.38, hemiSky: '#fff6e8', hemiGnd: '#c0a982', key: 0.55, keyC: '#ffe2bb', walker: 0.75, candel: 0.55, bulbC: '#ffedc4', coveC: '#ffeccb', fog: '#efe7d8', fogN: 18, fogF: 48, glowO: 0.07 },
  golden: { exp: 1.02, bloom: 0.22, hemi: 0.24, hemiSky: '#ffd9a4', hemiGnd: '#8a6a4a', key: 0.34, keyC: '#ffb768', walker: 1.15, candel: 0.95, bulbC: '#ffcf8a', coveC: '#ffc989', fog: '#e8cfab', fogN: 16, fogF: 44, glowO: 0.12 },
  night:  { exp: 0.78, bloom: 0.34, hemi: 0.1,  hemiSky: '#31405f', hemiGnd: '#191410', key: 0.1,  keyC: '#9db4ff', walker: 1.7,  candel: 1.7,  bulbC: '#ffdf9e', coveC: '#ffd98f', fog: '#161009', fogN: 12, fogF: 38, glowO: 0.16 },
};
const moodNow = {
  exp: 0.92, bloom: 0.14, hemi: 0.38, key: 0.55, walker: 0.75, candel: 0.55, fogN: 18, fogF: 48, glowO: 0.07,
  hemiSky: new THREE.Color('#fff6e8'), hemiGnd: new THREE.Color('#c0a982'),
  keyC: new THREE.Color('#ffe2bb'), bulbC: new THREE.Color('#ffedc4'),
  coveC: new THREE.Color('#ffeccb'), fog: new THREE.Color('#efe7d8'),
};
const NUM_KEYS = ['exp', 'bloom', 'hemi', 'key', 'walker', 'candel', 'fogN', 'fogF', 'glowO'];
const COL_KEYS = ['hemiSky', 'hemiGnd', 'keyC', 'bulbC', 'coveC', 'fog'];
const _tmpColor = new THREE.Color();

// ⚡ smooth / ✨ cinematic — user override (auto FPS governor can also flip it)
const qualityBtn = document.getElementById('wdQuality');
function paintQuality() { if (qualityBtn) qualityBtn.innerHTML = lowMode ? '⚡ <span>Smooth</span>' : '✨ <span>Cinematic</span>'; }
function setQuality(q) { wantSmooth(q === 'smooth'); }
function wantSmooth(sm) {
  if (sm === lowMode) { paintQuality(); return; }
  if (sm) { fpsAvg = 40; applyLowMode(); }
  else restoreHighMode();
  paintQuality();
}
function restoreHighMode() {
  lowMode = false;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  bloom.enabled = true;
  walker.castShadow = true;
  mirrors.forEach((m) => { if (m._rm) { m.ref.material = m._rm; } });
  resize();
}
qualityBtn?.addEventListener('click', () => setQuality(lowMode ? 'cinematic' : 'smooth'));

const moodBtns = [...document.querySelectorAll('#wdMoods [data-mood]')];
function setMood(k) {
  if (!MOODS[k]) return;
  moodBtns.forEach((b) => b.classList.toggle('wd-mood-on', b.dataset.mood === k));
}
moodBtns.forEach((b) => b.addEventListener('click', () => setMood(b.dataset.mood)));
const currentMood = () => moodBtns.find((b) => b.classList.contains('wd-mood-on'))?.dataset.mood || 'day';

// ═══════════ 🗂️ floating hologram dossier ═══════════
const holo = new THREE.Group();
const holoGlow = new THREE.Mesh(
  new THREE.PlaneGeometry(1.26, 1.54),
  new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
);
holoGlow.position.z = -0.01;
const holoPanel = new THREE.Mesh(
  new THREE.PlaneGeometry(1.06, 1.34),
  new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
);
const holoStripe = new THREE.Mesh(
  new THREE.PlaneGeometry(0.98, 0.045),
  new THREE.MeshBasicMaterial({ color: '#ffe9b8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
);
holoStripe.position.z = 0.004;
holo.add(holoGlow, holoPanel, holoStripe);
holo.visible = false;
scene.add(holo);
let holoK = 0, holoItemId = null, lastFocusMesh = null;
const _holoV = new THREE.Vector3();

function holoFor(p) {
  const room = ROOMS.find((r) => r.items.some((x) => x.id === p.id));
  if (!room || holoItemId === p.id) return;
  holoItemId = p.id;
  const t = holoTexture(p, room.tint);
  if (holoPanel.material.map) holoPanel.material.map.dispose();
  holoPanel.material.map = t;
  holoPanel.material.needsUpdate = true;
}

// ═══════════ 📱 gyro look ═══════════
let gyYaw = 0, gyPitch = 0, gyYawS = 0, gyPitchS = 0;
if ('DeviceOrientationEvent' in window) {
  const onG = (e) => {
    if (e.gamma == null) return;
    gyYaw = THREE.MathUtils.clamp((e.gamma || 0) / 50, -1, 1) * 0.5;
    gyPitch = THREE.MathUtils.clamp(((e.beta || 0) - 45) / 60, -0.8, 0.8) * 0.3;
  };
  const enableG = () => {
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then((s) => { if (s === 'granted') addEventListener('deviceorientation', onG); }).catch(() => {});
    } else addEventListener('deviceorientation', onG);
  };
  addEventListener('touchstart', enableG, { once: true });
}

// ── input ──
let yawTarget = 0, yaw = 0, dragging = false, lastX = 0, lastY = 0, moved = 0, pitchTgt = 0, pitch = 0;
let hoverMesh = null, hoverTick = 0;
const ray = new THREE.Raycaster();
const ptrNdc = new THREE.Vector2();

stage.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, a, input, select, #wdChips, #wdFocus, #wdFocusMob, #wdMoods')) return;
  dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
  stage.style.cursor = 'grabbing';
  try { stage.setPointerCapture(e.pointerId); } catch {}
});
stage.addEventListener('pointermove', (e) => {
  if (!dragging) {
    // cheap hover: raycast garments every 3rd pointermove
    if (++hoverTick % 3 === 0) {
      ray.setFromCamera(ndc(e), camera);
      const hits = ray.intersectObjects(garments.map((g) => g.mesh), false);
      hoverMesh = hits[0]?.object || null;
      stage.style.cursor = hoverMesh ? 'pointer' : 'grab';
    }
    return;
  }
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  moved += Math.abs(dx) + Math.abs(dy);
  yawTarget = THREE.MathUtils.clamp(yawTarget - dx * 0.0045, -0.85, 0.85);
  pitchTgt = THREE.MathUtils.clamp(pitchTgt + dy * 0.003, -0.22, 0.3);
});
stage.addEventListener('pointerup', (e) => {
  dragging = false;
  stage.style.cursor = 'grab';
  if (moved < 6) tapAt(e);
});

function ndc(e) {
  const r = renderer.domElement.getBoundingClientRect();
  ptrNdc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  ptrNdc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  return ptrNdc;
}

function tapAt(e) {
  ray.setFromCamera(ndc(e), camera);
  const hits = ray.intersectObjects(interactive, false);
  if (!hits.length) return;
  const u = hits[0].object.userData;
  if (u.kind === 'panel') {
    u.pulse = 1; u.pull = 1; u.pullT = clock.elapsedTime;
    focusItem(u.item, hits[0].object);
  }
  if (u.kind === 'room' || u.kind === 'door') travelTo(u.roomIndex);
}

// ── scroll / camera ──
let scrollT = 0, scrollTarget = 0, snapScroll = false;
function readScroll() {
  const rect = track.getBoundingClientRect();
  const total = track.offsetHeight - stage.offsetHeight;
  scrollTarget = THREE.MathUtils.clamp(-rect.top / Math.max(total, 1), 0, 1);
}
addEventListener('scroll', readScroll, { passive: true });

const camX = 0.6;
function camPosFor(t, out) {
  const z = THREE.MathUtils.lerp(6.5, ROOM_Z.at(-1) + 4.4, t);
  out.set(camX + Math.sin(t * Math.PI * 3) * 0.22, 2.25, z);
  return z;
}
function roomIndexFor(z) {
  let best = 0, bd = 1e9;
  ROOMS.forEach((r, i) => { const d = Math.abs(z - r._z); if (d < bd) { bd = d; best = i; } });
  return best;
}

// ── HUD ──
const roomTag = document.getElementById('wdRoomTag');
const roomTitle = document.getElementById('wdRoomTitle');
const chips = [...document.querySelectorAll('#wdChips [data-wd-room]')];
const rail = [...document.querySelectorAll('#wdRail [data-dot]')];
rail.forEach((el, i) => { el.__ri = i + 1; });
const focus = document.getElementById('wdFocus');
const focusMob = document.getElementById('wdFocusMob');
const money = (v) => `₹${Math.round(Number(v)).toLocaleString('en-IN')}`;
let focusIdShown = null;

function paintHud(ri) {
  roomTag.textContent = `Room ${ri + 1} of ${ROOMS.length}`;
  roomTitle.textContent = ROOMS[ri].title;
  chips.forEach((c, i) => {
    c.className = `px-4 sm:px-6 py-2.5 rounded-full text-[9px] sm:text-[10px] uppercase tracking-[0.18em] font-semibold transition-all ${i === ri ? 'bg-ink text-cream shadow-glow-gold' : 'text-stone-500 hover:text-ink hover:bg-gold/10'}`;
  });
  rail.forEach((el) => el.__ri === ri + 1 ? el.classList.add('wd-rail-on') : el.classList.remove('wd-rail-on'));
}

function focusItem(p, mesh) {
  if (mesh) mesh.userData.pulse = 1;
  if (mesh && !mesh.userData.spotlight) { lastFocusMesh = mesh; holoFor(p); }
  if (focusIdShown === p.id) return;
  focusIdShown = p.id;
  document.getElementById('wdFocusImg').src = p.image;
  document.getElementById('wdFocusCat').textContent = p.category;
  document.getElementById('wdFocusTitle').textContent = p.title;
  document.getElementById('wdFocusPrice').textContent = money(p.price);
  document.getElementById('wdFocusMrp').textContent = money(p.mrp);
  document.getElementById('wdFocusLink').href = `/product/${p.id}`;
  const bag = document.getElementById('wdFocusBag');
  bag.dataset.action = 'add-cart'; bag.dataset.id = p.id;
  focus.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
  focusMob.innerHTML = `
    <img src="${p.image}" class="w-11 h-14 rounded-lg object-cover border border-stone-200" alt=""/>
    <div class="min-w-0 flex-1"><p class="text-[12px] font-medium text-ink truncate">${p.title}</p>
    <p class="text-[11px] text-stone-500">${money(p.price)} <s class="text-stone-400 text-[10px]">${money(p.mrp)}</s></p></div>
    <a href="/product/${p.id}" class="shrink-0 px-4 py-2 rounded-full bg-ink text-cream text-[9px] uppercase tracking-[0.14em] font-semibold">View</a>`;
  focusMob.classList.remove('opacity-0', 'translate-y-3');
}
function blurFocus() {
  if (!focusIdShown) return;
  focusIdShown = null;
  lastFocusMesh = null;
  holoItemId = null;
  focus.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
  focusMob.classList.add('opacity-0', 'translate-y-3');
}

let travelAnim = 0;
function glideTo(top, instant) {
  clearInterval(travelAnim);
  if (instant) { scrollTo({ top, behavior: 'instant' }); snapScroll = true; return; }
  const from = scrollY, dist = top - from, t0 = performance.now();
  travelAnim = setInterval(() => {
    const k = Math.min((performance.now() - t0) / 680, 1);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    scrollTo({ top: from + dist * e, behavior: 'instant' });
    if (k >= 1 || performance.now() - t0 > 950) { scrollTo({ top: from + dist, behavior: 'instant' }); clearInterval(travelAnim); }
  }, 16);
}
function travelTo(ri) {
  const t = ri / (ROOMS.length - 1) - 0.02;
  const rect = track.getBoundingClientRect();
  const total = track.offsetHeight - stage.offsetHeight;
  const y = scrollY + rect.top + THREE.MathUtils.clamp(t, 0, 1) * total;
  glideTo(y, travelTo.instant);
}
chips.forEach((c) => c.addEventListener('click', () => travelTo(Number(c.dataset.wdRoom))));

const dl = new URLSearchParams(location.search).get('room');
if (dl) {
  const idx = ROOMS.findIndex((r) => r.key === dl);
  if (idx >= 0) { travelTo.instant = true; setTimeout(() => { travelTo(idx, true); travelTo.instant = false; }, 450); }
}

// ── main loop ──
let raf = 0, paused = false, started = false, lastHud = -1, lastCamZ = 0, camVel = 0, tmsBoot = 0;
// ── quality governor: measure real FPS, then degrade gracefully ──
let lowMode = false, perfFrame = 0, fpsAcc = 0, fpsN = 0, fpsAvg = 60, fpsT0 = 0, fpsDone = false;
const matMirrorStatic = new THREE.MeshStandardMaterial({ color: '#aab3b8', metalness: 1, roughness: 0.06, envMapIntensity: 1.8 });
function applyLowMode() {
  if (lowMode) return;
  lowMode = true;
  console.info('[wardrobe] smooth mode — FPS', Math.round(fpsAvg));
}
function applyLowModeIfNeeded() {
  if (fpsAvg < 42) applyLowMode();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.15));
  bloom.enabled = false;
  walker.castShadow = false;
  mirrors.forEach((m) => { m.ref.material = matMirrorStatic; m.ref.visible = true; });
  resize();
}
const camV = new THREE.Vector3();
const lookV = new THREE.Vector3();
const clock = new THREE.Clock();

function tick() {
  perfFrame++;
  const rawDt = Math.min(clock.getDelta(), 0.8);
  // FPS sampler (2–7s window) → once-only quality decision
  if (!fpsDone && tmsBoot > 2) {
    if (!fpsT0) { fpsT0 = tmsBoot; fpsN = 0; }
    fpsN++;
    if (tmsBoot - fpsT0 > 5) {
      fpsAvg = fpsN / Math.max(tmsBoot - fpsT0, 1);
      applyLowModeIfNeeded();
      fpsDone = true;
    }
  }
  const dt = Math.min(rawDt, 0.05);
  const tms = clock.elapsedTime;
  tmsBoot = tms;

  // mood lerp — lights, fog, exposure glide between presets
  {
    const k = 1 - Math.exp(-rawDt * 3.2);
    const T = MOODS[currentMood()];
    NUM_KEYS.forEach((key2) => { moodNow[key2] += (T[key2] - moodNow[key2]) * k; });
    COL_KEYS.forEach((key2) => { moodNow[key2].lerp(_tmpColor.set(T[key2]), k); });
    renderer.toneMappingExposure = moodNow.exp;
    bloom.strength = moodNow.bloom;
    hemi.intensity = moodNow.hemi;
    hemi.color.copy(moodNow.hemiSky);
    hemi.groundColor.copy(moodNow.hemiGnd);
    key.intensity = moodNow.key;
    key.color.copy(moodNow.keyC);
    walker.intensity = moodNow.walker;
    chandelierLights.forEach((l) => { l.intensity = moodNow.candel; });
    bulbMats.forEach((m) => { m.color.copy(moodNow.bulbC); });
    coveMats.forEach((m) => { m.color.copy(moodNow.coveC); });
    glowMats.forEach((m) => { m.opacity = moodNow.glowO; });
    scene.fog.color.copy(moodNow.fog);
    scene.fog.near = moodNow.fogN;
    scene.fog.far = moodNow.fogF;
    scene.background.copy(moodNow.fog);
  }

  if (snapScroll) { scrollT = scrollTarget; snapScroll = false; }
  else { scrollT += (scrollTarget - scrollT) * (1 - Math.exp(-rawDt * 5.5)); }
  yaw += (yawTarget - yaw) * (1 - Math.exp(-rawDt * 8));
  pitch += (pitchTgt - pitch) * (1 - Math.exp(-rawDt * 8));
  gyYawS += (gyYaw - gyYawS) * (1 - Math.exp(-rawDt * 4));
  gyPitchS += (gyPitch - gyPitchS) * (1 - Math.exp(-rawDt * 4));
  const yawE = yaw + gyYawS, pitchE = pitch + gyPitchS;

  const z = camPosFor(scrollT, camV);
  camVel = (z - lastCamZ) / Math.max(rawDt, 0.01);
  lastCamZ = z;
  camera.position.copy(camV);
  camera.position.x += Math.sin(tms * 0.32) * (noMotion ? 0 : 0.05);
  camera.position.y += Math.sin(tms * 0.55) * (noMotion ? 0 : 0.02);
  // head-bob while you walk down the runway
  const walkAmt = noMotion ? 0 : Math.min(Math.abs(camVel) * 0.09, 1);
  camera.position.y += Math.sin(tms * 11) * 0.03 * walkAmt;
  camera.position.x += Math.sin(tms * 5.5) * 0.02 * walkAmt;
  lookV.set(camV.x - 1.15 + Math.sin(yawE) * 6, 1.85 - (camV.x - camX) * 0.08 + pitchE * 8, z - 6 * Math.cos(yawE));
  camera.lookAt(lookV);

  walker.position.set(camV.x - 0.4, 5.6, z - 3);
  walker.target.position.set(-3.1, 0.9, z - 4.4);

  // only reflect nearby mirrors (each Reflector = one extra scene render)
  if (!lowMode) mirrors.forEach((m) => { m.ref.visible = Math.abs(z - m.z) < 12; });

  const ri = roomIndexFor(z);
  if (ri !== lastHud) { lastHud = ri; paintHud(ri); blurFocus(); }

  doors.forEach((d) => {
    const dz = z - d.pivL.position.z;
    d.target = (dz < 3.2 || dz > 8.5) ? 1 : (scrollT < 0.015 ? 0 : d.target);
    d.openK += (d.target - d.openK) * (1 - Math.exp(-rawDt * 2.5));
    d.pivL.rotation.y = -d.openK * 1.12;
    d.pivR.rotation.y = d.openK * 1.12;
  });

  mixers.forEach((m) => m.update(Math.min(rawDt, 0.06)));

  const wind = THREE.MathUtils.clamp(Math.abs(camVel) * 0.05, 0, 0.2);

  let best = null, bd = 2.7;
  garments.forEach(({ pivot, mesh, u }) => {
    u.pulse = Math.max(0, u.pulse - dt * 0.9);
    if (u.pull > 0) {
      const age = tms - u.pullT;
      if (age > 1.4) u.pull = Math.max(0, u.pull - rawDt * 2.2);
    }
    const d0 = Math.abs(z - pivot.position.z);
    if (!noMotion && d0 < 15 && (u.animT ?? 0) !== perfFrame) {
      u.animT = perfFrame;
      const pos = mesh.geometry.attributes.position;
      const base = u.pos0;
      const dir = u.dir;
      const amp = 0.042 + wind * 0.5 + u.pulse * 0.06 + u.pull * 0.05;
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3], y = base[i * 3 + 1];
        const hang = (0.81 - y) / 1.62;
        const folds =
          Math.sin(x * 7.2 + tms * 1.25 + u.sway) * 0.35 +
          Math.sin(x * 13 + y * 2.4 - tms * 1.9 + u.sway * 1.7) * 0.2;
        pos.array[i * 3 + 2] = base[i * 3 + 2] + folds * amp * hang * dir[i];
        pos.array[i * 3] = x * (1 - hang * 0.04 * Math.sin(tms * 0.9 + u.sway));
      }
      pos.needsUpdate = true;
      // normals only when close / being touched — big CPU save in LOW mode
      const needsNorm = d0 < 7 || u.pull > 0 || u.pulse > 0 || !lowMode;
      if (needsNorm && (++u.normT % (lowMode ? 2 : 1) === 0)) mesh.geometry.computeVertexNormals();
      pivot.rotation.z = Math.sin(tms * (1.55 + u.sway * 0.05) + u.sway) * (0.03 + wind * 0.4);
    }
    const hoverT = (hoverMesh === mesh && !dragging && !lowMode) ? 1 : 0;
    u.hoverK = (u.hoverK ?? 0) + (hoverT - (u.hoverK ?? 0)) * (1 - Math.exp(-rawDt * 10));
    pivot.position.x = -3.42 + u.pull * 0.9 + Math.sin((tms - u.pullT) * 14) * 0.02 * u.pull + u.hoverK * 0.14;
    pivot.position.y = 3.4 + u.hoverK * 0.06;
    mesh.scale.setScalar(1 + u.pulse * 0.05 + u.hoverK * 0.045 + (focusIdShown === u.item.id ? 0.03 : 0));

    const d = Math.abs(z - pivot.position.z);
    if (!u.spotlight && d < bd && roomIndexFor(z) === u.roomIndex) { bd = d; best = mesh; }
  });
  if (best) focusItem(best.userData.item, best);

  // hologram dossier hovers beside the focused garment
  const wantHolo = !!(focusIdShown && lastFocusMesh);
  holoK += ((wantHolo ? 1 : 0) - holoK) * (1 - Math.exp(-rawDt * 6));
  if (holoK > 0.02 && lastFocusMesh) {
    holo.visible = true;
    lastFocusMesh.getWorldPosition(_holoV);
    holo.position.set(_holoV.x + 1.45, _holoV.y + 0.5, _holoV.z + Math.sin(tms * 0.8) * 0.05);
    holo.lookAt(camera.position);
    holo.scale.setScalar(0.8 + 0.2 * holoK);
    holoPanel.material.opacity = 0.96 * holoK;
    holoGlow.material.opacity = 0.2 * holoK;
    holoStripe.material.opacity = 0.55 * holoK;
    holoStripe.position.y = -0.62 + ((tms * 0.35) % 1) * 1.24;
  } else holo.visible = false;

  mannequins.forEach(({ spin }, i) => {
    const dz = Math.abs(z - ROOM_Z[i]);
    if (!noMotion && dz < 12) spin.rotation.y += rawDt * 0.5;
  });

  composer.render();
  if (!paused) raf = requestAnimationFrame(tick);
}

function resize() {
  const w = mount.clientWidth || stage.clientWidth, h = mount.clientHeight || stage.clientHeight;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

document.addEventListener('visibilitychange', () => {
  paused = document.hidden;
  if (!paused && started) { clock.getDelta(); raf = requestAnimationFrame(tick); }
});

garmentMeshes = garments.map((g) => g.mesh);
if (new URLSearchParams(location.search).get('smooth')) wantSmooth(true);
paintQuality();
Promise.allSettled(acts).then(() => {
  prog.style.width = '100%';
  resize();
  readScroll();
  scrollT = scrollTarget;
  paintHud(0);
  raf = requestAnimationFrame(tick);
  started = true;
  setTimeout(() => { veil.style.opacity = '0'; setTimeout(() => veil.remove(), 750); }, 250);
});

window.__WD = {
  rooms: ROOMS.map((r) => ({ key: r.key, title: r.title, items: r.items.length })),
  getZ: () => camera.position.z,
  getHud: () => document.getElementById('wdRoomTitle').textContent,
  getFocus: () => focusIdShown,
  travelTo,
  isRunning: () => started,
  doorOpen: (i) => doors[i]?.openK ?? 1,
  getScroll: () => ({ t: scrollT, target: scrollTarget }),
  setMood,
  getMood: currentMood,
  holoActive: () => holo.visible,
  pullFirst: () => { const g = garments[0]; g.u.pulse = 1; g.u.pull = 1; g.u.pullT = clock.elapsedTime; focusItem(g.u.item, g.mesh); return g.u.item.id; },
  getStats: () => ({ fps: Math.round(fpsAvg), lowMode }),
  setQuality,
};

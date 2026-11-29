/* ============================================================
 * SHEF. — 3D Atelier Showroom
 * ------------------------------------------------------------
 * A real-time studio room rendered with Three.js:
 *   • Chrome couture rack with draped garment panels
 *     (product imagery projected onto bent "cloth" geometry)
 *   • Orbit-the-room camera with inertial damping + wheel zoom
 *   • Raycast picking: pull any garment onto the glowing
 *     pedestal, spin it 360° (auto or manual), hotspot pins
 *     projected live from the 3D mesh into DOM
 *   • Three studio lighting presets (Ivory / Blush / Noir)
 *   • Full commerce wiring via window.SHELF (shared cart)
 * Degrades to a static fallback when WebGL/CDN is unavailable.
 * ========================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - Math.pow(1 - t, 4); // easeOutQuart
const money = (v) => `₹${Math.round(Number(v || 0)).toLocaleString('en-IN')}`;

export async function initShowroom({ canvas, rack = [], whatsapp = '', ui = {} }) {
  if (!canvas || !rack.length) return false;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch {
    return false;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);

  // Image-based lighting for believable chrome
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  /* ------------------------- Lighting presets ------------------------- */
  const PRESETS = [
    { name: 'Ivory Studio', bg: 0xf6efe9, floor: 0xefe5db, platform: 0xe8ddd1, key: 0xffe2bf, keyI: 170, rim: 0xcdd6ff, rimI: 60, hemi: 0.55, stage: '#f6efe9' },
    { name: 'Blush Editorial', bg: 0xfae9e4, floor: 0xf3ded6, platform: 0xeed4cb, key: 0xffb69c, keyI: 150, rim: 0xffd9cb, rimI: 45, hemi: 0.5, stage: '#fae9e4' },
    { name: 'Noir Atelier', bg: 0x191410, floor: 0x211a15, platform: 0x272019, key: 0xffd0a0, keyI: 220, rim: 0x8b96ff, rimI: 90, hemi: 0.16, stage: '#191410' },
  ];
  let presetIdx = 0;

  const hemi = new THREE.HemisphereLight(0xfff3e6, 0xd8c9bc, 0.55);
  const keyLight = new THREE.SpotLight(0xffe2bf, 170, 34, 0.55, 0.65, 1.5);
  keyLight.position.set(3.4, 7.2, 5.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0004;
  const rimLight = new THREE.SpotLight(0xcdd6ff, 60, 34, 0.6, 0.7, 1.6);
  rimLight.position.set(-4.6, 5.4, -4.8);
  const pedestalGlow = new THREE.PointLight(0xff9b79, 0, 7, 1.7);
  pedestalGlow.position.set(0, 0.95, 1.85);
  scene.add(hemi, keyLight, rimLight, pedestalGlow);

  // Fake soft contact-shadow blobs (crisp shadow maps vary across GPUs,
  // these canvas-gradient discs always ground the composition)
  function shadowDisc(r, opacity, squash = 1) {
    const cnv = document.createElement('canvas');
    cnv.width = cnv.height = 128;
    const ctx = cnv.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
    grad.addColorStop(0, `rgba(46,34,26,${opacity})`);
    grad.addColorStop(1, 'rgba(46,34,26,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(cnv);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(r * 2, r * 2 * squash),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    return m;
  }
  const rackShadow = shadowDisc(3.1, 0.34, 0.42);
  rackShadow.position.set(0, 0.148, -1.15);
  const pedestalShadow = shadowDisc(1.15, 0.4);
  pedestalShadow.position.set(0, 0.148, 1.85);
  scene.add(rackShadow, pedestalShadow);

  /* ----------------------------- Room --------------------------------- */
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xefe5db, roughness: 0.96, metalness: 0 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(24, 48), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const platformMat = new THREE.MeshStandardMaterial({ color: 0xe8ddd1, roughness: 0.85, metalness: 0.05 });
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.7, 0.14, 64), platformMat);
  platform.position.y = 0.07;
  platform.receiveShadow = true;
  scene.add(platform);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.66, 0.52, 48),
    new THREE.MeshStandardMaterial({ color: 0xf3ece4, roughness: 0.35, metalness: 0.1 })
  );
  pedestal.position.set(0, 0.4, 1.85);
  pedestal.castShadow = pedestal.receiveShadow = true;
  scene.add(pedestal);

  const glowDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.04, 48),
    new THREE.MeshStandardMaterial({ color: 0xffb08f, emissive: 0xff8f66, emissiveIntensity: 0, transparent: true, opacity: 0.9 })
  );
  glowDisc.position.set(0, 0.68, 1.85);
  scene.add(glowDisc);

  /* --------------------------- Chrome rack ---------------------------- */
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd9d4d0, metalness: 1, roughness: 0.16, envMapIntensity: 1.25 });
  const rackGroup = new THREE.Group();
  rackGroup.position.z = -1.15;

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 4.6, 24), chrome);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 2.42;
  bar.castShadow = true;
  rackGroup.add(bar);

  for (const sx of [-2.3, 2.3]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.42, 20), chrome);
    post.position.set(sx, 1.21, 0);
    post.castShadow = true;
    rackGroup.add(post);
    const foot = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 12, 32), chrome);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(sx, 0.03, 0);
    rackGroup.add(foot);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), new THREE.MeshStandardMaterial({ color: 0xb49b67, metalness: 1, roughness: 0.25 }));
    cap.position.set(sx, 2.47, 0);
    rackGroup.add(cap);
  }
  scene.add(rackGroup);

  /* ------------------------- Gold dust field -------------------------- */
  const DUST = 600;
  const dustPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 13;
    dustPos[i * 3 + 1] = Math.random() * 5.5;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 9;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xd8c49a, size: 0.03, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  scene.add(dust);

  /* ------------------ Garments: shelves of hanging cloth --------------- */
  const loader = new THREE.TextureLoader();
  loader.crossOrigin = 'anonymous';
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  function loadTexture(url) {
    return new Promise((resolve) => {
      loader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAniso;
          resolve(tex);
        },
        undefined,
        () => resolve(null)
      );
    });
  }

  // Cloth panel: plane bent like a softly billowing garment on a hanger
  function clothGeometry(w = 1.22, h = 1.66) {
    const geo = new THREE.PlaneGeometry(w, h, 18, 18);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = (x + w / 2) / w;   // 0..1 across
      const v = (y + h / 2) / h;   // 0..1 bottom→top
      // Chest billow + hem flare + gentle vertical drape fold
      const z =
        Math.sin(u * Math.PI) * 0.075 * (1 - Math.abs(v - 0.45) * 1.1) +
        Math.sin(u * Math.PI * 5) * 0.012 * (1 - v) +
        (1 - v) * 0.03;
      pos.setZ(i, Math.max(z, 0));
    }
    geo.computeVertexNormals();
    return geo;
  }

  function makeHanger() {
    const g = new THREE.Group();
    const tri = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.011, 10, 3, Math.PI), chrome);
    tri.rotation.z = Math.PI;
    tri.rotation.y = Math.PI;
    tri.position.y = 0.1;
    const hookArc = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.009, 10, 20, Math.PI), chrome);
    hookArc.rotation.z = 0;
    hookArc.position.y = 0.22;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.1, 8), chrome);
    stem.position.y = 0.17;
    g.add(tri, hookArc, stem);
    return g;
  }

  const GARMENT_COUNT = rack.length;
  const garments = [];
  const geo = clothGeometry();

  let loaded = 0;
  const textures = await Promise.all(
    rack.map((p) =>
      loadTexture(p.image).then((t) => {
        loaded += 1;
        if (ui.progress) ui.progress.style.width = `${(loaded / GARMENT_COUNT) * 82}%`;
        return t;
      })
    )
  );

  rack.forEach((p, i) => {
    const mat = new THREE.MeshStandardMaterial({
      map: textures[i] || null,
      color: textures[i] ? 0xffffff : 0xded7cd,
      roughness: 0.92,
      metalness: 0,
      side: THREE.DoubleSide,
      envMapIntensity: 0.35,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    const x = -2.02 + i * 0.58;
    mesh.position.set(x, 1.56 + (Math.random() - 0.5) * 0.05, 0);
    const hanger = makeHanger();
    hanger.position.set(x, 2.33, 0);
    rackGroup.add(hanger, mesh);

    const baseRotY = (Math.random() - 0.5) * 0.14;
    mesh.rotation.y = baseRotY;
    garments.push({
      idx: i,
      product: p,
      mesh,
      home: { x, y: mesh.position.y, z: 0 },
      baseRotY,
      state: 'rack',           // rack | focusing | focused | returning
      t: 0,
      phase: Math.random() * Math.PI * 2,
      spinGoal: 0,
      spin: 0,
      rotStart: baseRotY,
      fromPos: new THREE.Vector3(),
      fromScale: 1,
    });
    mesh.userData.garment = garments[i];
  });

  /* ------------------------ Camera rig + inertia ----------------------- */
  const cam = { theta: 0.55, phi: 1.18, radius: 12.5, thetaG: 0.55, phiG: 1.18, radiusG: 6.7 };
  const TARGET = new THREE.Vector3(0, 1.35, 0.1);

  function applyPreset(idx, initial = false) {
    const p = PRESETS[idx];
    presetIdx = idx;
    scene.background = new THREE.Color(p.bg);
    scene.fog = new THREE.Fog(p.bg, 10, idx === 2 ? 17 : 22);
    floorMat.color.setHex(p.floor);
    platformMat.color.setHex(p.platform);
    keyLight.color.setHex(p.key);
    keyLight.intensity = p.keyI;
    rimLight.color.setHex(p.rim);
    rimLight.intensity = p.rimI;
    hemi.intensity = p.hemi;
    pedestalGlow.intensity = focusGarment ? (idx === 2 ? 26 : 15) : 0;
    glowDisc.material.emissiveIntensity = focusGarment ? 2.2 : 0;
    const stage = document.getElementById('stage3d');
    if (stage) stage.style.background = p.stage;
    if (ui.hudLight) ui.hudLight.textContent = p.name;
    if (!initial && window.SHELF_TOASTless !== true) { /* light preset changed silently */ }
  }

  /* ---------------------------- Focus flow ----------------------------- */
  let focusGarment = null;
  let autoSpin = false;

  function openDossier(g) {
    const p = g.product;
    const dz = ui.dz;
    if (!dz) return;
    // Ensure this rack piece exists in the storefront registry (live
    // catalog has different ids), so cart/wishlist resolve it.
    window.SHELF?.register?.(p);
    dz.title.textContent = p.title;
    dz.category.textContent = p.category;
    dz.code.textContent = p.meeshoCode || '';
    dz.price.textContent = money(p.price);
    dz.mrp.textContent = p.mrp > p.price ? money(p.mrp) : '';
    dz.save.textContent = p.mrp > p.price ? `Save ${money(p.mrp - p.price)}` : '';
    dz.rating.textContent = `★ ${Number(p.rating || 4.7).toFixed(1)} (${Number(p.reviewsCount || 0)})`;
    dz.add.textContent = `Add to Bag — ${money(p.price)}`;
    dz.meesho.href = p.affiliateUrl || '#';
    dz.wa.href = `https://api.whatsapp.com/send?phone=${whatsapp}&text=${encodeURIComponent(
      `Hi SHEF. I want to order ${p.title} (${p.meeshoCode}) for ${money(p.price)} via COD.`
    )}`;
    dz.comm.textContent = money(Math.round(p.price * 0.12));

    dz.add.onclick = () => {
      window.SHELF?.addToCart(p.id, null, 1);
      const old = dz.add.textContent;
      dz.add.textContent = 'Added to Bag ✓';
      setTimeout(() => (dz.add.textContent = old), 1400);
    };
    dz.copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(p.affiliateUrl || location.href);
        dz.copy.textContent = 'Copied ✓';
      } catch {
        dz.copy.textContent = 'Failed';
      }
      setTimeout(() => (dz.copy.textContent = 'Copy Link'), 1500);
    };
    dz.tints.forEach((btn) => {
      btn.onclick = () => {
        g.mesh.material.color.set(btn.dataset.tint);
        dz.tints.forEach((b) => b.classList.remove('ring-2', 'ring-ink', 'ring-offset-2'));
        btn.classList.add('ring-2', 'ring-ink', 'ring-offset-2');
      };
      btn.classList.toggle('ring-2', btn.dataset.tint === '#ffffff');
      btn.classList.toggle('ring-ink', btn.dataset.tint === '#ffffff');
      btn.classList.toggle('ring-offset-2', btn.dataset.tint === '#ffffff');
    });
    g.mesh.material.color.set('#ffffff');

    ui.dossier.style.setProperty('--tw-translate-x', '0%');
    ui.dossier.style.setProperty('translate', '0 -50%');
  }

  function closeDossier() {
    if (ui.dossier) {
      ui.dossier.style.setProperty('--tw-translate-x', '120%');
      ui.dossier.style.removeProperty('translate');
    }
  }

  function focusOn(g) {
    if (focusGarment === g) return;
    if (focusGarment) release(false);
    focusGarment = g;
    g.state = 'focusing';
    g.t = 0;
    g.fromPos.copy(g.mesh.position);
    g.fromScale = g.mesh.scale.x;
    g.spin = g.spinGoal = 0;
    cam.thetaG = 0; cam.phiG = 1.3; cam.radiusG = 3.9;
    autoSpin = !reduceMotion;
    openDossier(g);
    applyPreset(presetIdx);
    if (ui.hint) ui.hint.style.opacity = '0';
    ui.pins?.forEach((p) => { p.classList.remove('hidden'); p.classList.add('flex'); });
  }

  function release(back = true) {
    const g = focusGarment;
    if (!g) return;
    g.state = 'returning';
    g.t = 0;
    g.fromPos.copy(g.mesh.position);
    g.fromScale = g.mesh.scale.x;
    g.rotStart = g.mesh.rotation.y;
    focusGarment = null;
    autoSpin = false;
    cam.thetaG = 0.35; cam.phiG = 1.18; cam.radiusG = 6.7;
    pedestalGlow.intensity = 0;
    glowDisc.material.emissiveIntensity = 0;
    closeDossier();
    if (ui.hint) ui.hint.style.opacity = '1';
    ui.pins?.forEach((p) => { p.classList.add('hidden'); p.classList.remove('flex'); });
    if (back) applyPreset(presetIdx);
  }

  /* ------------------------- Pointer interaction ----------------------- */
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let dragging = false, moved = 0, lastX = 0, lastY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    moved += Math.abs(dx) + Math.abs(dy);
    lastX = e.clientX; lastY = e.clientY;
    if (focusGarment) {
      focusGarment.spinGoal += dx * 0.011;
      autoSpin = false;
    } else {
      cam.thetaG -= dx * 0.0045;
      cam.phiG = clamp(cam.phiG - dy * 0.003, 0.72, 1.5);
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    dragging = false;
    if (moved < 7 && !focusGarment) {
      const r = canvas.getBoundingClientRect();
      pointerNdc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(garments.map((g) => g.mesh), false);
      if (hits.length) focusOn(hits[0].object.userData.garment);
    }
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    cam.radiusG = clamp(cam.radiusG + e.deltaY * 0.008, focusGarment ? 3.2 : 4.6, 13);
  }, { passive: false });

  // Pin local offsets on the cloth
  const PIN_LOCAL = [new THREE.Vector3(-0.3, 0.5, 0.09), new THREE.Vector3(0.3, -0.42, 0.09)];

  /* ------------------------------ HUD UI ------------------------------- */
  ui.hudAuto?.addEventListener('click', () => {
    if (focusGarment) autoSpin = !autoSpin;
  });
  ui.hudLight?.addEventListener('click', () => applyPreset((presetIdx + 1) % PRESETS.length));
  ui.hudFullscreen?.addEventListener('click', () => {
    const stage = document.getElementById('stage3d');
    if (!document.fullscreenElement) stage?.requestFullscreen?.();
    else document.exitFullscreen();
  });
  ui.dz?.back?.addEventListener('click', () => release());
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && focusGarment) release(); });

  /* ------------------------------ Layout ------------------------------- */
  function layout() {
    const w = canvas.parentElement?.clientWidth || innerWidth;
    const h = canvas.parentElement?.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  layout();
  addEventListener('resize', layout);

  /* ------------------------------- Loop -------------------------------- */
  applyPreset(0, true);
  if (reduceMotion) { cam.radius = 6.7; cam.theta = 0.35; cam.thetaG = 0.35; }
  else cam.thetaG = 0.35;

  const clock = new THREE.Clock();
  const FOCUS_POS = new THREE.Vector3(0, 1.62, 1.85);
  const tmpV = new THREE.Vector3();
  let running = true;

  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    // Camera easing
    cam.theta += (cam.thetaG - cam.theta) * 0.06;
    cam.phi += (cam.phiG - cam.phi) * 0.06;
    cam.radius += (cam.radiusG - cam.radius) * 0.05;
    camera.position.set(
      TARGET.x + cam.radius * Math.sin(cam.phi) * Math.sin(cam.theta),
      TARGET.y + cam.radius * Math.cos(cam.phi),
      TARGET.z + cam.radius * Math.sin(cam.phi) * Math.cos(cam.theta)
    );
    camera.lookAt(TARGET);

    // Garments
    for (const g of garments) {
      const m = g.mesh;
      if (g.state === 'rack') {
        m.rotation.z = Math.sin(t * 0.7 + g.phase) * 0.015;
        m.rotation.y = g.baseRotY + Math.sin(t * 0.45 + g.phase) * 0.03;
      } else if (g.state === 'focusing' || g.state === 'returning') {
        g.t += dt / 1.05;
        const k = ease(clamp(g.t, 0, 1));
        const dest = g.state === 'focusing' ? FOCUS_POS : g.home;
        m.position.lerpVectors(g.fromPos, tmpV.set(dest.x ?? dest.x, dest.y, dest.z ?? 0), k);
        if (g.state === 'returning') {
          m.position.x = g.fromPos.x + (g.home.x - g.fromPos.x) * k;
          m.position.y = g.fromPos.y + (g.home.y - g.fromPos.y) * k;
          m.position.z = g.fromPos.z + (0 - g.fromPos.z) * k;
        }
        const sDest = g.state === 'focusing' ? 1.85 : 1;
        const s = g.fromScale + (sDest - g.fromScale) * k;
        m.scale.setScalar(s);
        m.rotation.z *= 1 - k;
        // Blend resting angle → live spin (focus) or spin → resting (return)
        if (g.state === 'focusing') {
          m.rotation.y = g.rotStart + (g.spin - g.rotStart) * k;
        } else {
          m.rotation.y = g.rotStart + (g.baseRotY - g.rotStart) * k;
        }
        if (g.t >= 1) g.state = g.state === 'focusing' ? 'focused' : 'rack';
      } else if (g.state === 'focused') {
        if (autoSpin) g.spinGoal += dt * 0.55;
        g.spin += (g.spinGoal - g.spin) * 0.12;
        m.rotation.y = g.spin;
      }
      if (g.state === 'focusing') {
        g.spin += (g.spinGoal - g.spin) * 0.12;
      }
    }

    // HUD angle: camera azimuth in room mode, garment spin in focus
    if (ui.angle) {
      const deg = focusGarment
        ? ((THREE.MathUtils.radToDeg(focusGarment.spin) % 360) + 360) % 360
        : ((THREE.MathUtils.radToDeg(cam.theta) % 360) + 360) % 360;
      ui.angle.textContent = `${String(Math.round(deg)).padStart(3, '0')}°`;
    }

    // Hotspot pin projection (focus mode)
    if (focusGarment && ui.pins) {
      focusGarment.mesh.updateWorldMatrix(true, false);
      ui.pins.forEach((pin, i) => {
        tmpV.copy(PIN_LOCAL[i]).applyMatrix4(focusGarment.mesh.matrixWorld).project(camera);
        const visible = tmpV.z < 1;
        pin.style.display = visible ? '' : 'none';
        if (visible) {
          const r = canvas.getBoundingClientRect();
          pin.style.left = `${(tmpV.x * 0.5 + 0.5) * r.width}px`;
          pin.style.top = `${(-tmpV.y * 0.5 + 0.5) * r.height}px`;
        }
      });
    }

    dust.rotation.y = t * 0.02;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', () => {
    const wasRunning = running;
    running = !document.hidden;
    if (running && !wasRunning) { clock.getDelta(); requestAnimationFrame(frame); }
  });

  /* ------------------------------ Reveal ------------------------------- */
  const minDelay = new Promise((r) => setTimeout(r, 650));
  await minDelay;
  if (ui.progress) ui.progress.style.width = '100%';
  requestAnimationFrame(frame);
  if (ui.veil) {
    ui.veil.style.opacity = '0';
    setTimeout(() => (ui.veil.style.display = 'none'), 750);
  }

  // Debug/testing handle
  window.__SHOW = {
    focus: (i) => garments[i] && focusOn(garments[i]),
    release,
    get state() { return { focused: focusGarment?.idx ?? null, preset: presetIdx }; },
  };
  return true;
}

/* ============================================================
 * SHEF. — Hero WebGL Scene ("Couture Sculpture")
 * ------------------------------------------------------------
 * A rotating gold torus-knot fabric sculpture wrapped in a
 * drifting particle couture field, with soft pointer parallax
 * and scroll depth. ~60fps on modest hardware:
 *   • capped DPR, single rAF loop, no post-processing
 *   • pauses automatically when the tab loses focus
 *   • honours prefers-reduced-motion
 * Returns `true` when the scene started, `false` on failure.
 * ========================================================== */
import * as THREE from 'three';

const GOLD = 0xb49b67;
const GOLD_LIGHT = 0xd8c49a;
const STONE = 0xa8a29e;

export async function initHeroScene(canvas) {
  if (!canvas) return false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return false; // No WebGL — gradients stay as the hero backdrop
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.set(0, 0, 8.5);

  const world = new THREE.Group();
  scene.add(world);

  /* ------------------------- Sculpture ------------------------- */
  const mat = new THREE.MeshStandardMaterial({
    color: GOLD,
    metalness: 0.9,
    roughness: 0.22,
    envMapIntensity: 1,
  });
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.55, 0.42, 240, 36, 2, 3), mat);

  const wire = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.62, 0.44, 140, 20, 2, 3),
    new THREE.MeshBasicMaterial({ color: GOLD_LIGHT, wireframe: true, transparent: true, opacity: 0.08 })
  );

  const sculpture = new THREE.Group();
  sculpture.add(knot, wire);
  world.add(sculpture);

  // Orbiting satellites — editorial "gem stones"
  const gemGeo = new THREE.IcosahedronGeometry(0.16, 0);
  const gemMats = [GOLD_LIGHT, STONE, GOLD].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.85, roughness: 0.3 })
  );
  const gems = Array.from({ length: 7 }, (_, i) => {
    const g = new THREE.Mesh(gemGeo, gemMats[i % gemMats.length]);
    g.userData = { r: 2.4 + (i % 3) * 0.5, speed: 0.25 + (i % 4) * 0.08, phase: (i / 7) * Math.PI * 2, tilt: 0.5 + (i % 3) * 0.35 };
    world.add(g);
    return g;
  });

  /* ---------------------- Particle couture --------------------- */
  const COUNT = 1300;
  const base = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    base[i * 3] = (Math.random() - 0.5) * 16;      // x
    base[i * 3 + 1] = (Math.random() - 0.5) * 9;   // y
    base[i * 3 + 2] = (Math.random() - 0.5) * 6;   // z
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3));
  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({
      color: GOLD_LIGHT,
      size: 0.035,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
  );
  world.add(particles);

  /* --------------------------- Lights -------------------------- */
  scene.add(new THREE.AmbientLight(0xfff6e8, 1.15));
  const key = new THREE.DirectionalLight(0xffe9c4, 2.4);
  key.position.set(4, 5, 6);
  const rim = new THREE.DirectionalLight(0xcfd4dc, 1.1);
  rim.position.set(-6, -3, -4);
  scene.add(key, rim);

  /* --------------------- Interaction state --------------------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / innerWidth - 0.5) * 2;
    pointer.ty = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  function layout() {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement || canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Sculpture sits stage-right on desktop, centred behind copy on mobile
    const right = w >= 900 ? 2.6 : 0;
    sculpture.position.set(right, 0.15, 0);
    sculpture.scale.setScalar(w >= 900 ? 1 : 0.8);
  }
  layout();
  addEventListener('resize', layout, { passive: true });

  /* --------------------------- Loop ---------------------------- */
  const clock = new THREE.Clock();
  let rafId = null;

  function frame() {
    const t = clock.getElapsedTime();

    sculpture.rotation.y = t * 0.22;
    sculpture.rotation.x = Math.sin(t * 0.3) * 0.16;
    wire.rotation.y = -t * 0.1;

    gems.forEach((g) => {
      const { r, speed, phase, tilt } = g.userData;
      const a = t * speed + phase;
      g.position.set(
        sculpture.position.x + Math.cos(a) * r,
        Math.sin(a * 1.3) * 1.4 * tilt,
        Math.sin(a) * r * 0.6
      );
      g.rotation.x = a;
      g.rotation.y = a * 0.7;
    });

    // Gentle drift + vertical sine breathing on the particle field
    const pos = particleGeo.attributes.position;
    for (let i = 0; i < COUNT; i++) {
      pos.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.5 + base[i * 3] * 0.8) * 0.35;
    }
    pos.needsUpdate = true;
    particles.rotation.y = t * 0.02;

    // Pointer parallax + scroll depth, eased
    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;
    world.rotation.y = pointer.x * 0.22;
    world.rotation.x = pointer.y * 0.1;
    world.position.y = (scrollY || 0) * 0.0012;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(frame);
  }

  function setRunning(on) {
    if (on && rafId === null) rafId = requestAnimationFrame(frame);
    if (!on && rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
  }
  document.addEventListener('visibilitychange', () => setRunning(!document.hidden));

  setRunning(true);
  return true;
}

// E2E: 3D Wardrobe Rooms — boot, rooms, scroll drive, doors, focus dossier, content fallback.
import { chromium } from 'playwright';

const BASE = 'http://localhost:4321';
const results = [];
const log = (ok, msg) => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); console.log(`${ok ? '✅' : '❌'} ${msg}`); };

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto(`${BASE}/wardrobe`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4000);

// ── 1. Boot ──
log(await page.evaluate(() => window.__WD?.isRunning?.() || false), '3D wardrobe booted (renderer running)');
log(await page.isVisible('#wdMount canvas'), 'WebGL canvas mounted');
log(!(await page.$('#wdVeil')), 'Loading veil retired');

// ── 2. Rooms data ──
const rooms = await page.evaluate(() => window.__WD.rooms);
log(rooms.length === 3 && rooms.map((r) => r.key).join() === 'winter,genz,icons', `3 rooms: ${rooms.map((r) => `${r.key}×${r.items}`).join(' · ')}`);
log(rooms.every((r) => r.items === 6), 'Each room racks 6 pieces');
log((await page.$eval('#wdRoomTitle', (el) => el.textContent)) === 'The Winter Edit', 'HUD shows first room');

// ── 3. Focus dossier appears near the rack ──
await page.evaluate(() => {
  const tr = document.getElementById('wdTrack');
  const stage = document.getElementById('wdStage');
  scrollTo({ top: tr.offsetTop - 120 + (tr.offsetHeight - stage.offsetHeight) * 0.055, behavior: 'instant' });
});
await page.waitForTimeout(2600);
const focusId = await page.evaluate(() => window.__WD.getFocus());
log(!!focusId && focusId.startsWith('shf-m'), `Focus dossier locked: ${focusId}`);
log(await page.evaluate(() => {
  const f = document.getElementById('wdFocus');
  return !f.classList.contains('opacity-0');
}), 'Dossier glass card visible (price + View/+Bag)');

// ── 4. Scroll = walk (dolly) ──
const z0 = await page.evaluate(() => window.__WD.getZ());
await page.evaluate(() => {
  const tr = document.getElementById('wdTrack'); const stage = document.getElementById('wdStage');
  scrollTo({ top: tr.offsetTop - 120 + (tr.offsetHeight - stage.offsetHeight) * 0.5, behavior: 'instant' });
});
await page.waitForTimeout(3000);
const z1 = await page.evaluate(() => window.__WD.getZ());
log(z1 < z0 - 6, `Scroll drives camera through the corridor (z ${z0.toFixed(1)} → ${z1.toFixed(1)})`);
log((await page.$eval('#wdRoomTitle', (el) => el.textContent)) === 'Gen Z Street & Jersey Drop', 'HUD switched to Gen Z room');

// ── 5. Doors open as you walk through ──
const openK = await page.evaluate(() => window.__WD.doorOpen(0));
log(openK > 0.6, `Door 1 swung open (openK=${openK.toFixed(2)})`);

// ── 6. Chip travel to room 3 ──
await page.click('#wdChips [data-wd-room="2"]');
await page.waitForTimeout(6000);
log((await page.$eval('#wdRoomTitle', (el) => el.textContent)) === 'Atelier Icons', 'Chip travel → Atelier Icons room');
const z2 = await page.evaluate(() => window.__WD.getZ());
log(z2 < -26, `Camera reached end room (z=${z2.toFixed(1)})`);

// ── 7. Deep link ?room=genz ──
await page.goto(`${BASE}/wardrobe?room=genz`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4200);
const zg = await page.evaluate(() => window.__WD.getZ());
log(zg < -8 && zg > -30, `Deep link ?room=genz lands inside Gen Z room (z=${zg.toFixed(1)})`);

// ── 8. Drag look-around ──
await page.mouse.move(720, 450);
await page.mouse.down();
await page.mouse.move(560, 450, { steps: 8 });
await page.mouse.up();
await page.waitForTimeout(800);
const yawProbe = await page.evaluate(() => document.getElementById('wdRoomTitle').textContent);
log(!!yawProbe, 'Drag interaction handled (no crash, HUD intact)');

// ── 9. Content fallback (SEO mirror) ──
await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(600);
const roomSections = await page.$$eval('section h3', (els) => els.map((e) => e.textContent.trim()));
log(roomSections.some((t) => t.includes('Winter Edit')) && roomSections.some((t) => t.includes('Atelier Icons')), 'Content mirror lists all rooms below the walk');
const roomCards = await page.$$eval('section a[href^="/product/shf-"]', (els) => els.length);
log(roomCards >= 18, `Content mirror cards → PDP links (${roomCards})`);

// ── 10. Mobile smoke ──
const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const mp = await mob.newPage();
const merr = [];
mp.on('pageerror', (e) => merr.push(String(e)));
await mp.goto(`${BASE}/wardrobe`, { waitUntil: 'domcontentloaded' });
await mp.waitForTimeout(4500);
log(await mp.evaluate(() => window.__WD?.isRunning?.() || false), 'Mobile: 3D boots');
log(merr.filter((e) => !/WebGL|swiftshader|GroupMarkerNotSet/i.test(e)).length === 0, 'Mobile: no runtime errors');
await mp.close(); await mob.close();

// footer entry (wardrobe is off the main navbar by design — footer hosts the entry)
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(900);
log(await page.isVisible('footer a[href="/wardrobe"]'), 'Footer has 3D Walk-In Wardrobe entry');

const fatal = errors.filter((e) => !/WebGL|swiftshader|GroupMarkerNotSet|three\.js|net::ERR|status of 4/i.test(e));
log(fatal.length === 0, `Page errors (wardrobe): ${fatal.length}${fatal.length ? ' — ' + fatal[0] : ''}`);

await browser.close();
const fails = results.filter((r) => r.startsWith('FAIL'));
console.log(`\n${results.length - fails.length}/${results.length} passed`);
process.exit(fails.length ? 1 : 0);

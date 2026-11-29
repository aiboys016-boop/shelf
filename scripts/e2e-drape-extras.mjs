// E2E: Virtual Mirror + Bespoke Checkout ceremony (delivery concierge + certificate)
import { chromium } from 'playwright';

const BASE = 'http://localhost:4321';
const shots = process.argv.includes('--shots');
const results = [];
const log = (ok, msg) => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); console.log(`${ok ? '✅' : '❌'} ${msg}`); };

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));

// ─────────── 1. Virtual Mirror ───────────
await page.goto(`${BASE}/mirror`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);

const mir = () => page.evaluate(() => window.__MIRROR?.state());
log(!!(await mir()), 'window.__MIRROR debug hook exists');

let m = await mir();
log(m.items === 8, `Garment rail items: ${m.items}`);
log(!m.cameraOn, 'Headless: no camera → mannequin fallback engaged');

const stateText = await page.textContent('#camState');
log(/Mannequin/i.test(stateText || ''), `HUD state: "${stateText?.trim()}"`);

// garment switch via rail
await page.click('[data-mir-item="3"]');
await page.waitForTimeout(500);
m = await mir();
log(m.cur === 3, `Rail click switched garment → index ${m.cur}`);
const dossTitle = await page.textContent('#dossTitle');
log((dossTitle || '').trim().length > 3, `Dossier updated: "${(dossTitle || '').trim().slice(0, 40)}"`);

// biometric readouts populated
const chest = await page.textContent('#mChest');
const rec = await page.textContent('#recSize');
log(/^\d+$/.test((chest || '').trim()), `Biometric chest readout: ${chest?.trim()} cm`);
log(/^(XS|S|M|L|XL)$/.test((rec || '').trim()), `Recommended size chip: ${rec?.trim()}`);

// controls: scale / rotate / tint
await page.click('[data-mir="scale+"]');
await page.waitForTimeout(150);
await page.click('[data-mir="scale+"]');
await page.click('[data-mir="rot+"]');
await page.waitForTimeout(200);
m = await mir();
log(m.scale > 1 && m.rot === 7, `Controls: scale=${m.scale.toFixed(2)}, rot=${m.rot}°`);

await page.click('[data-tint-key="gold"]');
await page.waitForTimeout(200);
m = await mir();
log(m.tint.includes('sepia'), `Tint applied: ${m.tint}`);

// drag overlay
const wrapBox = await page.locator('#garmentWrap').boundingBox();
await page.mouse.move(wrapBox.x + wrapBox.width / 2, wrapBox.y + wrapBox.height / 2);
await page.mouse.down();
await page.mouse.move(wrapBox.x + 120, wrapBox.y + 100, { steps: 6 });
await page.mouse.up();
await page.waitForTimeout(200);
m = await mir();
log(Math.abs(m.ox) > 60 && Math.abs(m.oy) > 60, `Drag moved overlay: dx=${Math.round(m.ox)}, dy=${Math.round(m.oy)}`);

// auto-fit resets
await page.click('#autoFit');
await page.waitForTimeout(800);
m = await mir();
log(Math.abs(m.ox) < 2 && Math.abs(m.scale - 1) < 0.01, 'Auto-fit recentred overlay + rescan');

// scan line: completes its pass and fades out (wait for it)
await page.waitForFunction(() => {
  const s = document.getElementById('scanLine');
  return s.style.opacity === '0';
}, { timeout: 4000 }).catch(() => {});
const scanTop = await page.evaluate(() => document.getElementById('scanLine').style.opacity);
log(scanTop === '0' || scanTop === '', `Scan sweep faded after pass (opacity="${scanTop}")`);

// add to bag from mirror
await page.click('#dossAdd');
await page.waitForTimeout(600);
const cartLS = await page.evaluate(() => localStorage.getItem('shef_cart_v1'));
log(!!cartLS && JSON.parse(cartLS).length === 1, 'Add to Bag from mirror works');

// snapshot (mannequin mode → canvas composite should still render + download)
const dl = page.waitForEvent('download', { timeout: 6000 }).catch(() => null);
await page.click('#snapshot');
const download = await dl;
log(!!download, `Look-card capture ${download ? '→ downloaded ' + download.suggestedFilename() : '(blocked)'}`);

if (shots) await page.screenshot({ path: '/tmp/e2e_mirror.png' });

// ─────────── 2. Bespoke checkout: concierge + certificate ───────────
await page.goto(`${BASE}/checkout`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);

const stdLabel = await page.textContent('#stdPrice');
log(/FREE|₹49/.test((stdLabel || '').trim()), `Standard courier priced: ${stdLabel?.trim()}`);

const totalBefore = await page.textContent('#coTotal');
await page.check('input[name="delivery"][value="express"]');
await page.waitForTimeout(300);
const totalAfter = await page.textContent('#coTotal');
log(totalAfter !== totalBefore, `Express jet recalc: ${totalBefore?.trim()} → ${totalAfter?.trim()}`);
const shipText = await page.textContent('#coShip');
log(/₹/.test(shipText || ''), `Shipping line updated: ${shipText?.trim()}`);

if (shots) await page.screenshot({ path: '/tmp/e2e_bespoke.png' });

// fill + submit
await page.fill('input[name="name"]', 'Test Buyer');
await page.fill('input[name="phone"]', '9876543210');
await page.fill('textarea[name="address"]', '12 Test Street, Near Clock Tower');
await page.fill('input[name="city"]', 'Saharanpur');
await page.fill('input[name="pincode"]', '247001');
await page.evaluate(() => { window.__wa = null; window.open = (u) => { window.__wa = u; return null; }; });
await page.click('#coForm button[type="submit"]');
await page.waitForTimeout(700);

const waUrl = await page.evaluate(() => window.__wa);
log(!!waUrl && decodeURIComponent(waUrl).includes('Express Atelier Jet'), 'WhatsApp order includes delivery mode line');

await page.evaluate(() => {
  window.open = () => null; // block certificate print window in headless
});

// certificate modal
await page.click('#certBtn');
await page.waitForTimeout(400);
const certOpen = await page.evaluate(() => document.getElementById('certModal').classList.contains('flex'));
log(certOpen, 'Certificate modal opens');
const certItems = await page.$$eval('#certItems > div', (els) => els.length);
log(certItems >= 1, `Certificate items rows: ${certItems}`);
const certSerial = await page.textContent('#certSerial');
log(/SHF-/.test(certSerial || ''), `Certificate serial: ${certSerial?.trim()}`);
const printBtn = await page.$('#certPrint');
log(!!printBtn, 'Certificate has Download/Print button');
if (shots) await page.screenshot({ path: '/tmp/e2e_cert.png' });

// close
await page.click('button[data-cert-close]');
await page.waitForTimeout(200);
const certClosed = await page.evaluate(() => document.getElementById('certModal').classList.contains('hidden'));
log(certClosed, 'Certificate modal closes');

// nav includes mirror (quick check on home)
await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
const navText = await page.textContent('nav, header');
log(/Virtual Mirror/i.test(navText || ''), 'Navbar has Virtual Mirror link');

// ─────────── summary ───────────
const realErrors = errors.filter((e) => !/favicon|net::ERR|Failed to load resource|supabase|permissions|MediaStream|getUserMedia|tainted|SecurityError/i.test(e));
log(realErrors.length === 0, `Console errors: ${realErrors.length}${realErrors.length ? ' — ' + realErrors.slice(0, 3).join(' | ') : ''}`);

await browser.close();
const fails = results.filter((r) => r.startsWith('FAIL'));
console.log(`\n${results.length - fails.length}/${results.length} passed`);
process.exit(fails.length ? 1 : 0);

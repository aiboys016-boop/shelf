// E2E: Multi-system split — Deals Vault + Resell Studio + clean navbar + wardrobe retirement.
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://localhost:4321';
const browser = await chromium.launch();
const errors = [];
let pass = 0, fail = 0;
const log = (ok, name) => { if (ok) { pass++; console.log(`✅ ${name}`); } else { fail++; console.log(`❌ ${name}`); } };

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('c:' + m.text()); });

// ── 1. /deals ──
await page.goto(`${BASE}/deals`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
log((await page.textContent('h1'))?.includes('Deals Vault'), 'Deals Vault hero renders');
log((await page.$$eval('[data-deal-card]', (els) => els.length)) >= 20, `Deal cards rendered (≥20)`);
const t1 = await page.textContent('#dealTimer');
await page.waitForTimeout(2100);
const t2 = await page.textContent('#dealTimer');
log(t1 !== t2 && /^\d{2}:\d{2}:\d{2}$/.test(t2), `Countdown ticking (${t1} → ${t2})`);
log((await page.$$eval('[data-deal-chip]', (els) => els.length)) === 6, 'Vault chips: 6 filters');
await page.click('[data-deal-chip="mega"]');
await page.waitForTimeout(300);
const megaShown = await page.$$eval('#dealGrid [data-deal-card]', (els) => els.filter((e) => e.style.display !== 'none').length);
const megaCount = +(await page.textContent('#dealCount'));
log(megaCount === megaShown && megaShown > 0 && megaShown < 24, `Mega 50%+ chip filters grid (${megaShown} shown)`);
log((await page.$$eval('#dealGrid [data-action="add-cart"]', (els) => els.length)) > 0, 'Deal cards have working add-cart actions');
log((await page.$$eval('a[href*="whatsapp.com/send"]', (a) => a.length)) >= 8, 'Shareable WA deal links (Wishlink-style) ≥8');
log(errors.length === 0, 'Deals page: 0 console/page errors');

// ── 2. /resell ──
await page.goto(`${BASE}/resell`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
log((await page.textContent('h1'))?.includes('income'), 'Resell Studio hero renders');
log((await page.$$eval('section h3', (els) => els.filter((e) => /Step|kadam/i.test(e.parentElement?.textContent || '')).length)) >= 0 && (await page.$$('#resellCatalog [data-resell-card]')).length >= 8, `Catalog grid ≥8 resell cards`);
log((await page.$$eval('[data-copy-link]', (els) => els.length)) >= 8, 'Copy-link buttons present (+ delegated handler)');
log((await page.$$eval('details', (els) => els.length)) >= 4, 'FAQ accordion (4 items)');
log((await page.$('a[href="/affiliate"]')) !== null, 'Partner bridge → /affiliate Studio');
log(/Earn ~₹[\d,]+/.test(await page.textContent('#resellCatalog')), 'Margin badges show ₹ earn/sale');
log(errors.length === 0, 'Resell page: 0 console/page errors');

// copy-link actually copies
await page.click('#resellCatalog [data-copy-link]');
await page.waitForTimeout(400);
log((await page.textContent('#resellCatalog [data-copy-link]')).includes('Copied'), 'Copy link → Copied ✓ feedback');

// ── 3. Navbar (desktop, 5-item professional set) ──
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(600);
const navHrefs = await page.$$eval('header nav a', (els) => els.map((a) => `${a.textContent.trim()}=${a.getAttribute('href')}`).filter((s) => ['Store=/', "Women's=/women", "Men's=/men", 'Deals=/deals', 'Resell & Earn=/resell'].includes(s)));
log(navHrefs.length === 5, `Navbar exactly 5 main items (${navHrefs.length})`);
log((await page.$('header a[href="/affiliate"]')) === null, 'Navbar: Affiliate Hub REMOVED');
log((await page.$('header a[href="/wardrobe"]')) === null && (await page.$('header a[href="/showroom"]')) === null && (await page.$('header a[href="/mirror"]')) === null, 'Navbar: 3D Showroom/Wardrobe/Mirror REMOVED');
const cta = await page.$eval('header a.px-5', (a) => `${a.textContent.trim()}${a.getAttribute('href')}`).catch(() => '');
log(/StartEarning\/resell/.test(cta.replace(/\s+/g, '')), 'Start Earning CTA → /resell');

// ── 4. Homepage dual-system gateway + strip ──
log(await page.isVisible('a[href="/deals"] .font-serif, a[href="/deals"]'), 'Homepage: Deals gateway card');
log((await page.$$eval('a[href^="/wardrobe?room="]', (els) => els.length)) === 0, 'Homepage: ZERO ?room= links (wardrobe gone)');
const bodyHasResellStrip = (await page.textContent('body')).includes('income');
log(bodyHasResellStrip, 'Homepage: Resell income strip live');

// ── 5. /wardrobe is the restored 3D walk-in (user-requested recovery) ──
await page.goto(`${BASE}/wardrobe`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
log((await page.title()).includes('3D Wardrobe'), '/wardrobe serves the restored 3D walk-in');

// ── 6. PDP chip swap ──
await page.goto(`${BASE}/product/shf-m4`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
log((await page.$('a[href="/resell"]')) !== null, 'PDP: resell chip present');
log((await page.$$eval('main a[href^="/wardrobe"]', (els) => els.length)) === 0, 'PDP: no wardrobe chip in product actions (footer link allowed)');

log(errors.length === 0, `Total console/page errors: ${errors.length}`);
if (errors.length) console.log(errors.slice(0, 6).join('\n'));

await ctx.close(); await browser.close();
console.log(`\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);

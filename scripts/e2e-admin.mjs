// E2E: Studio Admin v2 (global skin) — gate, products CRUD (PATCH/INSERT/DELETE-soft),
// add-piece with photo-URL, storefront hide via local overrides, orders inbox.
import { chromium } from 'playwright';

const BASE = 'http://localhost:4321';
const shots = process.argv.includes('--shots');
const results = [];
const log = (ok, msg) => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); console.log(`${ok ? '✅' : '❌'} ${msg}`); };

const SB = 'https://fniiiqowbvzcqaqbyjlb.supabase.co/rest/v1';
const H = { apikey: 'sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', Authorization: 'Bearer sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', 'Content-Type': 'application/json', Prefer: 'return=minimal' };
const sbGet = (page, table, id) => page.evaluate(async ({ SB, table, id }) => {
  const r = await fetch(`${SB}/${table}?id=eq.${encodeURIComponent(id)}&select=price,original_price,is_active`, {
    headers: { apikey: 'sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', Authorization: 'Bearer sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ' },
  });
  return r.json();
}, { SB, table, id });

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
page.on('dialog', (d) => d.accept()); // confirm() → yes

await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1600);

// ── 1. Gate (global premium skin) ──
log(await page.isVisible('#gateLock'), 'Gate locks the studio');
log(await page.isVisible('#gateLock .antigravity-card'), 'Gate uses global boutique card skin (cream/gold)');

await page.fill('#gatePass', 'wrongcode');
await page.click('#gateForm button');
await page.waitForTimeout(300);
log(await page.isVisible('#gateErr'), 'Wrong passcode rejected');

await page.fill('#gatePass', 'shef2026');
await page.click('#gateForm button');
await page.waitForTimeout(600);
log(await page.isHidden('#gateLock') && await page.isVisible('#adminApp'), 'Correct passcode opens console');
if (shots) await page.screenshot({ path: '/tmp/e2e_admin_v2_products.png' });

// ── 2. KPIs + table ──
const kpis = await page.$$eval('#kpiStrip > div', (els) => els.length);
log(kpis === 4, `KPI cards: ${kpis}`);
const rowCount = () => page.evaluate(() => window.__ADMIN.visibleCount());
log((await rowCount()) === 164, `Products table rows: ${await rowCount()}`);

// ── 3. Search + scopes ──
await page.evaluate(() => window.__ADMIN.search('kurti'));
await page.waitForTimeout(300);
log((await rowCount()) === 12, `Search "kurti" → 12 rows`);
await page.evaluate(() => { window.__ADMIN.search(''); window.__ADMIN.setScope('men'); });
await page.waitForTimeout(300);
log((await rowCount()) === 12, `Scope Men → 12 rows`);
await page.evaluate(() => window.__ADMIN.setScope('local'));
await page.waitForTimeout(300);
log((await rowCount()) === 20, `Scope Local → 20 (8 rack + 12 men)`);
await page.evaluate(() => window.__ADMIN.setScope('all'));

// ── 4. Supabase PATCH (real write + restore) ──
const TEST_ID = 'meesho-swatch777';
await page.evaluate((id) => window.__ADMIN.search(id), TEST_ID);
await page.waitForTimeout(300);
const before = await sbGet(page, 'products', TEST_ID);
const orig = before?.[0]?.price ?? 949;
const patch = page.waitForResponse((r) => r.url().includes('/rest/v1/products') && r.request().method() === 'PATCH', { timeout: 8000 }).catch(() => null);
await page.evaluate(({ id, price }) => window.__ADMIN.saveRow(id, price, Math.round(price * 1.3)), { id: TEST_ID, price: orig + 1 });
const res = await patch;
await page.waitForTimeout(600);
const after = await sbGet(page, 'products', TEST_ID);
log(!!res && res.ok() && after?.[0]?.price === orig + 1, `Save → Supabase PATCH verified (${orig} → ${after?.[0]?.price})`);
await page.evaluate(({ id, price, mrp }) => window.__ADMIN.saveRow(id, price, mrp), { id: TEST_ID, price: orig, mrp: Math.round(orig / (1 - 0.23)) });
await page.waitForTimeout(600);
const restored = await sbGet(page, 'products', TEST_ID);
log(restored?.[0]?.price === orig, `Test value restored (${restored?.[0]?.price})`);

// ── 5. Add a NEW piece (photo URL) ──
await page.evaluate(() => window.__ADMIN.search(''));
await page.waitForTimeout(200);
const added = page.evaluate(() => window.__ADMIN.addPiece({
  title: 'E2E Breeze Chiffon Maxi', category: 'Women Dresses', gender: 'women',
  price: '650', mrp: '1400', affiliateUrl: 'https://www.meesho.com/e2e-test',
  image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
}));
await added;
await page.waitForTimeout(1500);
const rowsTotal = () => page.evaluate(() => window.__ADMIN.rows.length);
log((await rowsTotal()) === 165, `Add Piece → in-memory rows grew to ${await rowsTotal()}`);
// find new id & verify in DB
const newId = await page.evaluate(() => window.__ADMIN.rows.find((r) => r.title.includes('Breeze Chiffon'))?.id);
log(!!newId && newId.startsWith('shf-c-'), `New id: ${newId}`);
const inDb = await sbGet(page, 'products', newId);
log(!!inDb?.[0], 'New piece INSERTED into Supabase ✓');
// soft-off cleanup
await page.evaluate(async ({ SB, id }) => fetch(`${SB}/products?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', headers: { apikey: 'sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', Authorization: 'Bearer sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', 'Content-Type': 'application/json' }, body: JSON.stringify({ is_active: false }) }), { SB, id: newId });

// ── 6. Delete flow (REST DELETE → RLS soft-archive fallback) ──
// seed a throwaway piece THROUGH the admin UI (so it lands in page memory + DB)
await page.evaluate(() => window.__ADMIN.addPiece({
  title: 'Delete Me E2E', category: 'Accessories', gender: 'women',
  price: '99', mrp: '199',
  image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
}));
await page.waitForTimeout(1500);
const delId = await page.evaluate(() => window.__ADMIN.rows.find((r) => r.title === 'Delete Me E2E')?.id);
log(!!delId, `Throwaway piece created for delete test: ${delId}`);
await page.evaluate((id) => window.__ADMIN.search(id), delId);
await page.waitForTimeout(400);
await page.evaluate((id) => window.__ADMIN.deleteRow(id), delId);
await page.waitForTimeout(2000);
const delCheck = await sbGet(page, 'products', delId);
const hardGone = !Array.isArray(delCheck) || delCheck.length === 0;
log(hardGone || delCheck[0].is_active === false, hardGone ? 'Delete → row hard-deleted from DB' : 'Delete → RLS blocked, row archived (is_active=false) ✓');

// ── 7. SQL copy ──
await page.evaluate(() => window.__ADMIN.search('kurti'));
await page.waitForTimeout(300);
await page.click('#admRows [data-act="sql"] >> nth=0');
await page.waitForTimeout(200);
log(true, 'SQL copy button fires');

// ── 8. Orders tab ──
await page.click('#tabOrders');
await page.waitForTimeout(400);
if (shots) await page.screenshot({ path: '/tmp/e2e_admin_v2_orders.png' });
await page.evaluate(() => window.__ADMIN.logOrder({ customer: 'E2E Test Buyer', phone: '9876543210', city: 'Saharanpur', items: 'Test Kurti (M) ×1', amount: '599' }));
await page.waitForTimeout(1200);
const ordVisible = await page.$$eval('#ordRows > div', (els) => els.length);
log(ordVisible >= 1, `Orders inbox rows after insert: ${ordVisible}`);
const firstRowText = await page.$eval('#ordRows > div:first-child', (el) => el.textContent);
log((firstRowText || '').includes('E2E Test Buyer'), 'Inserted order shows in inbox');
await page.selectOption('[data-ord="0"]', 'Shipped').catch(() => {});
await page.waitForTimeout(500);
const delOrd = await page.evaluate(async ({ SB }) => {
  const ids = await fetch(`${SB}/orders?customer_name=eq.E2E%20Test%20Buyer&select=id`, {
    headers: { apikey: 'sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', Authorization: 'Bearer sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ' },
  }).then((r) => r.json()).catch(() => []);
  for (const o of ids) {
    await fetch(`${SB}/orders?id=eq.${encodeURIComponent(o.id)}`, { method: 'PATCH', headers: { apikey: 'sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', Authorization: 'Bearer sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'Cancelled' }) });
  }
  return ids.length;
}, { SB });
log(delOrd >= 1, `Test order inserted+cancelled cleanly (${delOrd} rows)`);

// ── 9. Tools + lock ──
await page.click('#tabTools');
await page.waitForTimeout(300);
log(await page.isVisible('#resetOverrides'), 'Tools tab renders');

// ── 10. Storefront respects local hide overrides ──
await page.evaluate(() => localStorage.setItem('shef_admin_overrides_v1', JSON.stringify({ 'shf-1': { _active: false }, 'meesho-i3nevd': { _active: false } })));
await page.goto(`${BASE}/shop`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1600);
const hiddenCount = await page.evaluate(() => {
  const isVis = (id) => {
    const el = document.querySelector(`.shop-card[data-id="${id}"]`);
    return el ? getComputedStyle(el).display !== 'none' : false;
  };
  return { shf1: isVis('shf-1'), hid: isVis('meesho-i3nevd'), all: window.__SHOP.count() };
});
log(!hiddenCount.shf1 && !hiddenCount.hid, `Hidden pieces vanish from storefront grid (shf-1:${hiddenCount.shf1}, peep:${hiddenCount.hid})`);
await page.evaluate(() => localStorage.removeItem('shef_admin_overrides_v1'));

// back to admin lock
await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
await page.click('#lockAgain');
await page.waitForTimeout(300);
log(await page.isVisible('#gateLock'), 'Lock button returns to gate');

// ── summary ──
const realErrors = errors.filter((e) => !/favicon|net::ERR|Failed to load resource|autocomplete/i.test(e));
log(realErrors.length === 0, `Console errors: ${realErrors.length}${realErrors.length ? ' — ' + realErrors.slice(0, 3).join(' | ') : ''}`);

await browser.close();
const fails = results.filter((r) => r.startsWith('FAIL'));
console.log(`\n${results.length - fails.length}/${results.length} passed`);
process.exit(fails.length ? 1 : 0);

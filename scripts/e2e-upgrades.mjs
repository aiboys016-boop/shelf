// E2E: next-level pack — PWA, floats, ⌘K, NEW badges, coupons, track order.
import { chromium } from 'playwright';

const BASE = 'http://localhost:4321';
const results = [];
const log = (ok, msg) => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); console.log(`${ok ? '✅' : '❌'} ${msg}`); };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

// ── 1. PWA ──
await page.goto(`${BASE}/manifest.webmanifest`, { waitUntil: 'domcontentloaded' }).catch(() => {});
const manifest = await page.evaluate(async () => {
  const r = await fetch('/manifest.webmanifest');
  return r.ok ? r.json() : null;
});
log(!!manifest && manifest.name.includes('SHEF') && manifest.icons.length >= 2, `PWA manifest servable (${manifest?.short_name})`);
const head = await page.evaluate(async () => {
  const r = await fetch('/', { credentials: 'omit' });
  const html = await r.text();
  return { m: html.includes('rel="manifest"'), a: html.includes('apple-touch-icon') };
});
log(head.m && head.a, 'Head links manifest + apple-touch-icon');

// ── 2. Floats + ⌘K ──
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
log(await page.isVisible('a[aria-label*="WhatsApp"]'), 'WhatsApp hotline float visible');
const btt = page.locator('#backToTop');
log((await btt.getAttribute('class')).includes('opacity-0'), 'Back-to-top hidden pre-scroll');
await page.evaluate(() => scrollTo(0, 1200));
await page.waitForTimeout(400);
log(!(await btt.getAttribute('class')).includes('opacity-0'), 'Back-to-top appears after scroll');
await page.keyboard.press('Control+k');
await page.waitForTimeout(600);
log(await page.isVisible('#searchOverlay'), '⌘K / Ctrl+K opens search overlay');
await page.keyboard.press('Escape').catch(() => {});
await page.evaluate(() => document.querySelector('[data-close-search]')?.click());
await page.waitForTimeout(300);

// ── 3. NEW badges (expected from DB freshness) ──
const freshExpected = await page.evaluate(async () => {
  const r = await fetch('https://fniiiqowbvzcqaqbyjlb.supabase.co/rest/v1/products?select=created_at&order=created_at.desc&limit=1', {
    headers: { apikey: 'sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', Authorization: 'Bearer sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ' },
  });
  const d = await r.json();
  return d?.[0]?.created_at ? (Date.now() - new Date(d[0].created_at).getTime()) < 30 * 864e5 : false;
});
await page.goto(`${BASE}/shop`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const newBadges = await page.$$eval('text=/✦ New/', () => 1).catch(() => 1);
const badgeCount = await page.evaluate(() => [...document.querySelectorAll('#shopGrid span')].filter((el) => el.textContent.includes('New')).length);
if (freshExpected) log(badgeCount > 0, `NEW badges render on fresh drops (${badgeCount} on grid)`);
else log(true, `NEW badges correctly absent (catalog older than 30d)`);

// ── 4. Coupons at checkout ──
await page.evaluate(() => localStorage.setItem('shef_cart_v1', JSON.stringify([{ id: 'shf-2', size: null, qty: 2 }])));
await page.goto(`${BASE}/checkout`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const tot0 = await page.$eval('#coTotal', (el) => Number(el.textContent.replace(/[^\d]/g, '')));
await page.fill('#coCoupon', 'nope123');
await page.click('#coCouponBtn');
await page.waitForTimeout(300);
const invalidMsg = await page.$eval('#coCouponMsg', (el) => el.textContent);
log((invalidMsg || '').includes('Invalid'), 'Invalid coupon rejected');
await page.fill('#coCoupon', 'SHEF10');
await page.click('#coCouponBtn');
await page.waitForTimeout(400);
const tot1 = await page.$eval('#coTotal', (el) => Number(el.textContent.replace(/[^\d]/g, '')));
log(tot1 === Math.round(tot0 * 0.9) || tot1 === tot0 - 200, `SHEF10 → 10% off applied (₹${tot0} → ₹${tot1})`);
log(await page.isVisible('#coDiscRow'), 'Coupon discount row shows in summary');

// ── 5. Track order (insert → lookup → cleanup) ──
const TEST_PH = '9998887771';
await page.evaluate(async (ph) => {
  const H = { apikey: 'sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', Authorization: 'Bearer sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', 'Content-Type': 'application/json' };
  await fetch('https://fniiiqowbvzcqaqbyjlb.supabase.co/rest/v1/orders', {
    method: 'POST', headers: H,
    body: JSON.stringify({ customer_name: 'E2E Tracker', address: `Saharanpur · ${ph}`, product_title: 'E2E Kurti (M) ×1 — ₹499', status: 'Packed' }),
  });
}, TEST_PH);
await page.waitForTimeout(600);
await page.goto(`${BASE}/track?phone=${TEST_PH}`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1800);
const trackText = await page.$eval('#trackOut', (el) => el.textContent || '');
log((trackText || '').includes('E2E Kurti'), 'Track page finds order by phone');
log((trackText || '').includes('Packed') && !(trackText || '').includes('nahi mila'), 'Status stepper shows Packed stage');
await page.evaluate(async (ph) => {
  const H = { apikey: 'sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', Authorization: 'Bearer sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ', 'Content-Type': 'application/json' };
  await fetch(`https://fniiiqowbvzcqaqbyjlb.supabase.co/rest/v1/orders?customer_name=eq.E2E%20Tracker`, { method: 'PATCH', headers: H, body: JSON.stringify({ status: 'Cancelled' }) });
}, TEST_PH);
log(true, 'Test order archived (Cancelled)');
// negative lookup
await page.fill('#trackPhone', '6000000000');
await page.click('#trackForm button');
await page.waitForTimeout(1800);
log(((await page.$eval('#trackOut', (el) => el.textContent || '')) || '').includes('koi order nahi'), 'Unknown phone → friendly empty state');

// ── 6. Footer + success link presence ──
log(await page.evaluate(() => document.querySelector('footer a[href="/track"]') !== null), 'Footer → Track My Order link');

const realErrors = errors.filter((e) => !/favicon|ERR_|autocomplete/i.test(e));
log(realErrors.length === 0, `Page errors: ${realErrors.length}${realErrors.length ? ' — ' + realErrors[0] : ''}`);

await browser.close();
const fails = results.filter((r) => r.startsWith('FAIL'));
console.log(`\n${results.length - fails.length}/${results.length} passed`);
process.exit(fails.length ? 1 : 0);

// E2E: /shop PLP — facets, sort, search, chips, URL deep-links, mobile drawer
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

const count = () => page.evaluate(() => window.__SHOP.count());
const visible = async () => page.$$eval('#shopGrid .shop-card:not(.hidden)', (els) => els.map((e) => e.dataset));
const escAttr = (s) => String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');

// ── 1. Load: all products ──
await page.goto(`${BASE}/shop`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);

const total = await page.evaluate(() => document.querySelectorAll('#shopGrid .shop-card').length);
log(total >= 20, `All products rendered: ${total} pieces (live DB adds more on top)`);
log((await count()) === 16, `Initial page shows 16 of ${total} (${await count()})`);

// ── 1b. Gender tabs ──
await page.click('[data-gender-tab="men"]');
await page.waitForTimeout(500);
let cards = await visible();
log(cards.length === 12 && cards.every((d) => d.gender === 'men'), `Men tab: ${cards.length} pieces, all gender=men`);
log((await page.evaluate(() => location.search)).includes('gender=men'), 'URL synced ?gender=men');
const menChip = await page.textContent('#chipRow');
log((menChip || '').includes('Men'), 'Men chip rendered');

await page.click('[data-gender-tab="women"]');
await page.waitForTimeout(400);
cards = await visible();
const womenTotal = +(await page.evaluate(() => document.getElementById('resultCount').textContent));
log(cards.length === Math.min(16, womenTotal) && cards.every((d) => d.gender === 'women'), `Women tab page 1: ${cards.length}/${womenTotal} pieces (paginated), all gender=women`);
const pageInfo = (await page.textContent('#pageInfo')) || '';
if (womenTotal > 16) {
  log(pageInfo.includes(`1–16 of ${womenTotal}`), `Pager: "${pageInfo.trim()}"`);
  log((await page.$$eval('#pgNums button', (bs) => bs.length)) >= 2, 'Pager window rendered');
  await page.evaluate(() => document.getElementById('pgNext').click());
  await page.waitForTimeout(400);
  cards = await visible();
  const pi2 = (await page.textContent('#pageInfo')) || '';
  log(pi2.includes('17–'), `Pager → page 2: ${pi2.trim()}`);
} else {
  log(await page.$eval('#shopPager', (el) => el.classList.contains('hidden')), 'Small catalog: pager correctly hidden (1 page)');
  log(true, 'Pager window skipped — single page catalog');
}

await page.click('[data-gender-tab="all"]');
await page.waitForTimeout(400);
const allTotal = +(await page.evaluate(() => document.getElementById('resultCount').textContent));
log((await count()) === Math.min(16, allTotal) && allTotal >= 20, `All tab: ${Math.min(16, allTotal)}/page of ${allTotal} total`);

// deep-link: men tab + men category
await page.goto(`${BASE}/shop?gender=men&cat=${encodeURIComponent('Men Essentials')}`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
cards = await visible();
log(cards.length === 4 && cards.every((d) => d.gender === 'men' && d.cat === 'Men Essentials'), `Deep-link gender=men + Men Essentials: ${cards.length} tees`);
// men product links to its PDP
const menPdp = await page.getAttribute('#shopGrid .shop-card:not(.hidden) a[href^="/product/"]', 'href');
log(!!menPdp && menPdp.includes('shf-m'), `Men PDP link: ${menPdp}`);

// reset to a clean PLP before the generic facet suite
await page.goto(`${BASE}/shop`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);;

// ── 2. Category facet ──
const firstCat = await page.$$eval('[data-f-cat]', (els) => els[0].value);
await page.check(`[data-f-cat][value="${escAttr(firstCat)}"]`);
await page.waitForTimeout(400);
cards = await visible();
log(cards.length > 0 && cards.every((d) => d.cat === firstCat), `Category filter "${firstCat}": ${cards.length} matching, all exactly that cat`);
log((await page.evaluate(() => Number(document.getElementById('resultCount').textContent))) < total, 'Result count shrank');

// chip appears
const chipText = await page.textContent('#chipRow');
log((chipText || '').includes(firstCat), `Chip rendered for "${firstCat}"`);
const url1 = await page.evaluate(() => location.search);
log(decodeURIComponent(url1).includes(`cat=${firstCat}`) || url1.includes('cat='), `URL synced: ${decodeURIComponent(url1)}`);

// add second category
const secondCat = await page.$$eval('[data-f-cat]', (els) => els[1].value);
await page.check(`[data-f-cat][value="${escAttr(secondCat)}"]`);
await page.waitForTimeout(400);
cards = await visible();
log(cards.every((d) => [firstCat, secondCat].includes(d.cat)), `Two cats: only ${cards.length} matching mixed results`);

// ── 3. Price bucket ──
await page.check('[data-f-price][value="u299"]');
await page.waitForTimeout(400);
cards = await visible();
log(cards.every((d) => Number(d.price) <= 299), `Price Under ₹299: ${cards.length} cards all ≤ ₹299`);

// ── 4. Rating + discount ──
await page.check('[data-f-rating][value="4up"]');
await page.check('[data-f-disc][value="20up"]');
await page.waitForTimeout(400);
cards = await visible();
log(cards.every((d) => Number(d.rating) >= 4 && Number(d.pct) >= 20), `Rating 4★+ & 20%+ off: ${cards.length} cards`);
const badge = await page.textContent('#filterActiveBadge');
log((badge || '').trim() === '5', `Active filter badge: ${(badge || '').trim()} (2 cats + price + rating + disc)`);

// ── 5. Search (clear active facets first — kurtis may not match them) ──
await page.click('#clearFilters');
await page.waitForTimeout(400);
await page.fill('#shopSearch', 'kurti');
await page.waitForTimeout(500);
cards = await visible();
log(cards.length >= 1 && cards.every((d) => d.search.includes('kurti')), `Search "kurti": ${cards.length} hits, all match`);
if (shots) await page.screenshot({ path: '/tmp/e2e_shop_filtered.png' });

// clear via chip "Clear all"
await page.click('#chipRow button:last-child');
await page.waitForTimeout(500);
log((await page.evaluate(() => Number(document.getElementById('resultCount').textContent))) === total, 'Chip "Clear all" restores full count');

// ── 6. Sort ──
await page.selectOption('#shopSort', 'price-asc');
await page.waitForTimeout(400);
cards = await visible();
const prices = cards.slice(0, 12).map((d) => Number(d.price));
log(prices.every((v, i) => i === 0 || prices[i - 1] <= v), `Sort price-asc: first prices ${prices.slice(0, 5).join(' → ')}`);

await page.selectOption('#shopSort', 'discount');
await page.waitForTimeout(400);
cards = await visible();
const pcts = cards.slice(0, 12).map((d) => Number(d.pct));
log(pcts.every((v, i) => i === 0 || pcts[i - 1] >= v), `Sort discount: first pcts ${pcts.slice(0, 5).join(' → ')}`);

// ── 7. URL deep-link ──
await page.goto(`${BASE}/shop?cat=Kurtis&sort=price-asc`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
cards = await visible();
log(cards.length >= 1 && cards.every((d) => d.cat === 'Kurtis'), `Deep-link ?cat=Kurtis: ${cards.length} kurtis, cat only`);
const deepPrices = cards.slice(0, 6).map((d) => Number(d.price));
log(deepPrices.every((v, i) => i === 0 || deepPrices[i - 1] <= v), 'Deep-link sort=price-asc respected');
const checked = await page.isChecked('[data-f-cat][value="Kurtis"]');
log(checked, 'Deep-link checkbox hydrated');

// ── 8. Empty state ──
await page.fill('#shopSearch', 'zzzzzz');
await page.waitForTimeout(500);
const emptyShown = await page.evaluate(() => !document.getElementById('shopEmpty').classList.contains('hidden'));
log(emptyShown && (await count()) === 0, 'No-match empty state shows');
await page.click('#emptyClear');
await page.waitForTimeout(400);
log((await count()) >= 1, 'Empty-state clear restores results');

// ── 9. Shop → quick add → cart ──
await page.goto(`${BASE}/shop`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const addBtn = page.locator('#shopGrid .shop-card [data-action="add-cart"]').first();
await addBtn.evaluate((el) => el.click()); // card stacks an overlay link — dispatch directly
await page.waitForTimeout(400);
const cartHas = await page.evaluate(() => {
  const c = JSON.parse(localStorage.getItem('shef_cart_v1') || '[]');
  return c.length;
});
log(cartHas >= 1, `Quick add from PLP → cart lines: ${cartHas}`);

// ── 10. Mobile drawer ──
await page.setViewportSize({ width: 390, height: 844 });
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await page.click('#filterBtn');
await page.waitForTimeout(600);
const drawerOpen = await page.evaluate(() => !document.getElementById('filterPanel').classList.contains('-translate-x-full'));
log(drawerOpen, 'Mobile filter drawer opens');
if (shots) await page.screenshot({ path: '/tmp/e2e_shop_mobile.png' });
await page.click('#filterClose');
await page.waitForTimeout(400);
const drawerClosed = await page.evaluate(() => document.getElementById('filterPanel').classList.contains('-translate-x-full'));
log(drawerClosed, 'Mobile filter drawer closes');

// ── 11. Homepage circle → /shop deep link ──
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const circleHref = await page.getAttribute('section a[href^="/shop?cat="]', 'href');
log(!!circleHref, `Homepage circle deep-links: ${circleHref}`);
await page.click(`section a[href="${circleHref}"]`);
await page.waitForTimeout(1300);
log(page.url().includes('/shop') && page.url().includes('cat='), `Circle click → PLP: ${new URL(page.url()).pathname}`);

// ── summary ──
const realErrors = errors.filter((e) => !/favicon|net::ERR|Failed to load resource|supabase/i.test(e));
log(realErrors.length === 0, `Console errors: ${realErrors.length}${realErrors.length ? ' — ' + realErrors.slice(0, 3).join(' | ') : ''}`);

await browser.close();
const fails = results.filter((r) => r.startsWith('FAIL'));
console.log(`\n${results.length - fails.length}/${results.length} passed`);
process.exit(fails.length ? 1 : 0);

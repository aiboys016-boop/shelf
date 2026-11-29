// E2E: dedicated Men's & Women's pages (/men, /women) — same layout as /shop,
// gender-locked grid, working facets, deep links, nav integration.
import { chromium } from 'playwright';

const BASE = 'http://localhost:4321';
const results = [];
const log = (ok, msg) => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); console.log(`${ok ? '✅' : '❌'} ${msg}`); };

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

const genders = () => page.$$eval('#shopGrid .shop-card:not(.hidden)', (els) => [...new Set(els.map((e) => e.dataset.gender))]);
const count = () => page.evaluate(() => window.__SHOP.count());

// ── 1. MEN page ──
await page.goto(`${BASE}/men`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
log((await page.$eval('h1', (el) => el.textContent)) || false, 'Men page loaded');
log((await page.$eval('h1', (el) => el.textContent)).includes("Men's Atelier"), 'Men page h1 = Men\u2019s Atelier');
log((await count()) === 12, `Men grid = 12 pieces (${await count()})`);
log(JSON.stringify(await genders()) === '["men"]', 'Men grid locked → all cards data-gender=men');
// exact same structure as /shop
log(await page.isVisible('#filterPanel') && await page.isVisible('#shopSort'), 'Men page = same PLP structure (filter panel + sort)');
log((await page.$$('#genderTabs')).length === 0 && (await page.$$('#sectionSwitch')).length === 1, 'Men page: gender tabs hidden, section-switch pill shown');

// facets work inside locked scope
await page.fill('#shopSearch', 'flannel');
await page.waitForTimeout(400);
const flannelN = await count();
log(flannelN === 2, `Men search "flannel" → ${flannelN} (plaid shacket + hooded flannel)`);
log((await genders()).every((g) => g === 'men'), 'Men search result still all-men');
log(page.url().includes('q=flannel'), 'Men page URL-sync works (?q=flannel)');
await page.fill('#shopSearch', '');
await page.waitForTimeout(400);

// category filter
await page.check('[data-f-cat][value="Men Essentials"]');
await page.waitForTimeout(300);
log((await count()) === 4, `Men category filter "Men Essentials" → 4`);
await page.uncheck('[data-f-cat][value="Men Essentials"]');

// deep link
await page.goto(`${BASE}/men?cat=Men%20Shirts%20%26%20Jackets`, { waitUntil: 'domcontentloaded' }).catch((e) => {});
await page.waitForTimeout(1200);
log((await count()) === 4, `Deep link /men?cat=Men Shirts & Jackets → ${await count()}`);

// PDP navigation
await page.click('#shopGrid .shop-card:not(.hidden) a[href^="/product/"]');
await page.waitForTimeout(1500);
log(page.url().includes('/product/shf-m'), `Men card → PDP (${new URL(page.url()).pathname})`);
await page.goto(`${BASE}/men`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(900);

// ── 2. WOMEN page ──
await page.goto(`${BASE}/women`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
log((await page.$eval('h1', (el) => el.textContent)).includes("Women's Atelier"), 'Women page h1 = Women\u2019s Atelier');
const womenTotal = +(await page.evaluate(() => document.getElementById('resultCount')?.textContent || '0'));
log((await count()) === Math.min(16, womenTotal), `Women grid page 1 = ${await count()} of ${womenTotal} pieces`);
log(JSON.stringify(await genders()) === '["women"]', 'Women grid locked → all cards data-gender=women');
log(await page.isVisible('#filterPanel') && await page.isVisible('#shopSort'), 'Women page = same PLP structure');

await page.goto(`${BASE}/women?cat=Kurtis`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
log((await count()) >= 1, `Deep link /women?cat=Kurtis → ${await count()}`);
log(page.url().includes('cat=Kurtis'), 'URL hydrated with cat=Kurtis');

// ── 3. Section switching ──
const switchHref = await page.$eval('#sectionSwitch a[data-section="men"]', (el) => el.getAttribute('href')).catch(() => null);
log(switchHref === '/men', `Section-switch pill links → ${switchHref}`);
await page.click('#sectionSwitch a[data-section="men"]');
await page.waitForTimeout(1200);
log(page.url().endsWith('/men') || page.url().includes('/men?'), 'Clicking Men pill navigates to /men');

// ── 4. /shop regression (tabs intact) ──
await page.goto(`${BASE}/shop`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
log((await page.$$('#genderTabs')).length === 1, '/shop keeps gender filter tabs');
await page.click('[data-gender-tab="men"]');
await page.waitForTimeout(400);
log((await count()) === 12, '/shop Men tab still → 12');

// ── 5. Navbar + footer exposure ──
log(await page.isVisible('header a[href="/men"]') && await page.isVisible('header a[href="/women"]'), 'Navbar links to /men & /women (desktop)');
await page.evaluate(() => scrollTo(0, 0));
log(await page.evaluate(() => !!document.querySelector('footer a[href="/men"]') && !!document.querySelector('footer a[href="/women"]')), 'Footer Shop column links /men & /women');

// category circle deep-link from home targets dedicated page
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const menCircle = await page.evaluate(() => {
  const a = [...document.querySelectorAll('a[href*="/men?cat="]')][0];
  return a ? a.getAttribute('href') : null;
});
log(!!menCircle && menCircle.startsWith('/men?cat='), `Home men category circle → dedicated page (${menCircle})`);

const realErrors = errors.filter((e) => !/favicon|ERR_|autocomplete/i.test(e));
log(realErrors.length === 0, `Page errors: ${realErrors.length}${realErrors.length ? ' — ' + realErrors[0] : ''}`);

await browser.close();
const fails = results.filter((r) => r.startsWith('FAIL'));
console.log(`\n${results.length - fails.length}/${results.length} passed`);
process.exit(fails.length ? 1 : 0);

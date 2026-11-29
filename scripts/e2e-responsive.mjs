// E2E: responsive audit — phone / small-phone / tablet / iPad × all core pages.
// Fails on horizontal overflow, clipped tabs/drawers, invisible CTAs. Takes shots.
import { chromium } from 'playwright';

const BASE = 'http://localhost:4321';
const results = [];
const log = (ok, msg) => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); console.log(`${ok ? '✅' : '❌'} ${msg}`); };

const VIEWPORTS = [
  { key: 'phone', width: 390, height: 844 },
  { key: 'phone-sm', width: 360, height: 780 },
  { key: 'tablet', width: 768, height: 1024 },
  { key: 'ipad', width: 834, height: 1194 },
];

const PAGES = ['/', '/shop', '/product/shf-1', '/checkout', '/mirror', '/showroom'];

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];

async function overflowCheck(page, vp, path) {
  const res = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const offenders = [];
    document.querySelectorAll('*').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > w + 2 && !/no-scrollbar|overflow-x|marquee/.test(el.className || '')) {
        if (offenders.length < 3) offenders.push(`${el.tagName}.${String(el.className).split(' ')[0]} (${Math.round(r.width)}px)`);
      }
    });
    return { sw: document.documentElement.scrollWidth, w, offenders };
  });
  const ok = res.sw <= res.w + 1;
  log(ok, `[${vp.key}] ${path}: no horizontal overflow (${res.sw}≤${res.w}${ok ? '' : ` → ${res.offenders.join(' | ')}`}`);
  return ok;
}

for (const vp of VIEWPORTS) {
  const page = await browser.newPage({ viewport: vp });
  page.on('pageerror', (e) => errors.push(`${vp.key}: ${e}`));
  // seed cart so /checkout shows the real form
  await page.addInitScript(() => {
    try {
      if (!localStorage.getItem('shef_cart_v1')) {
        localStorage.setItem('shef_cart_v1', JSON.stringify([{ id: 'shf-1', qty: 1, size: 'M' }]));
      }
    } catch {}
  });

  for (const path of PAGES) {
    await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(path === '/showroom' ? 2600 : 1400);
    await overflowCheck(page, vp, path);
  }

  // page-specific visibility checks — phone viewports only for drawer/tab logic
  await page.goto(`${BASE}/shop`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const tabs = await page.evaluate(() => {
    const el = document.getElementById('genderTabs');
    return { right: el.getBoundingClientRect().right, w: window.innerWidth };
  });
  log(tabs.right <= tabs.w + 4, `[${vp.key}] /shop: gender tabs fit in width (${Math.round(tabs.right)}px vs ${tabs.w}px)`);

  if (vp.width < 1024) {
    const filterBtnVisible = await page.isVisible('#filterBtn');
    log(filterBtnVisible, `[${vp.key}] /shop: Filters button visible`);
    if (filterBtnVisible) {
      await page.click('#filterBtn');
      await page.waitForTimeout(600);
      const open = await page.evaluate(() => !document.getElementById('filterPanel').classList.contains('-translate-x-full'));
      log(open, `[${vp.key}] /shop: filter drawer opens on touch`);
      await page.click('#filterClose');
      await page.waitForTimeout(300);
    }
  }

  await page.goto(`${BASE}/product/shf-1`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const addVisible = await page.isVisible('button:has-text("Add to Bag")');
  log(addVisible, `[${vp.key}] PDP: Add to Bag visible`);
  const h1Box = await page.evaluate(() => {
    const r = document.querySelector('h1').getBoundingClientRect();
    return { right: r.right, w: innerWidth, top: r.top };
  });
  log(h1Box.right <= h1Box.w + 2, `[${vp.key}] PDP: title fits (${Math.round(h1Box.right)}px)`);

  await page.goto(`${BASE}/checkout`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  log(await page.isVisible('#coForm input[name="name"]'), `[${vp.key}] checkout: form visible`);
  log(await page.isVisible('#coTotal'), `[${vp.key}] checkout: summary visible`);

  if (vp.key === 'phone') {
    await page.goto(`${BASE}/mirror`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1600);
    await page.click('[data-mir-item="2"]');
    await page.waitForTimeout(500);
    const t = await page.textContent('#dossTitle');
    log((t || '').trim().length > 3, `[phone] mirror: rail tap switches dossier → "${(t || '').trim().slice(0, 30)}"`);
    const ctl = await page.isVisible('#snapshot');
    log(ctl, '[phone] mirror: capture button visible');
  }

  // nav mobile menu
  if (vp.width < 768) {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const btn = await page.$('#mobileMenuBtn, [aria-label*="menu" i], header button');
    if (btn) {
      await btn.click().catch(() => {});
      await page.waitForTimeout(400);
      const menuOpen = await page.evaluate(() => {
        const m = document.getElementById('mobileMenu');
        return m && !m.classList.contains('hidden');
      });
      log(!!menuOpen, `[${vp.key}] nav: mobile menu opens`);
    }
  }

  // key screenshots
  if (vp.key === 'phone' || vp.key === 'tablet') {
    for (const [path, name] of [['/', 'home'], ['/shop', 'shop'], ['/product/shf-1', 'pdp'], ['/checkout', 'checkout'], ['/mirror', 'mirror']]) {
      await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1800);
      await page.screenshot({ path: `/tmp/resp_${name}_${vp.key}.png` });
    }
  }

  await page.close();
}

const realErrors = errors.filter((e) => !/favicon|WebGL|three|swiftshader/i.test(e));
log(realErrors.length === 0, `Runtime errors: ${realErrors.length}${realErrors.length ? ' — ' + realErrors.slice(0, 2).join(' | ') : ''}`);

console.log(`\nScreenshots in /tmp/resp_*.png`);
await browser.close();
const fails = results.filter((r) => r.startsWith('FAIL'));
console.log(`\n${results.length - fails.length}/${results.length} passed`);
process.exit(fails.length ? 1 : 0);

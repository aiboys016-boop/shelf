const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:4321/showroom', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  for (const k of ['streetwear','spider']) {
    await page.click(`#tab-${k}`);
    await page.waitForTimeout(1300);
    await page.screenshot({ path: `/tmp/ch2_${k}.png` });
  }
  await browser.close();
})();

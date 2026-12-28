// Reads the scan once into a kept browser profile, so both languages and every retry reuse it.
const { chromium } = require('module').createRequire('/home/user/Ilya/apps/web/package.json')('playwright');
const { sampleVoice, DESK } = require('./lib.cjs'); const { SCAN } = require('./shoot.cjs');
(async () => { const ctx = await chromium.launchPersistentContext('/home/user/shoot/profile', { ...DESK });
  const v = sampleVoice('en'); await ctx.addInitScript(([s]) => { if (localStorage.getItem('_i')) return; localStorage.setItem('_i', '1'); localStorage.setItem('ilya:welcomeSeen', '1'); localStorage.setItem('ilya:language', 'en'); localStorage.setItem('shane.profiles.v2', s); }, [JSON.stringify({ version: 2, activeId: v.id, voices: [v] })]);
  const page = await ctx.newPage(); await page.goto('http://localhost:5173/?capture=stub'); await page.waitForTimeout(4000);
  await page.locator('input.hidden-input').setInputFiles(SCAN); await page.locator('[data-word-index]').nth(5).waitFor({ state: 'attached', timeout: 900000 }); await page.waitForTimeout(8000);
  await page.screenshot({ path: 'png/zz-scan.png' }); await ctx.close(); console.log('scanned'); })();

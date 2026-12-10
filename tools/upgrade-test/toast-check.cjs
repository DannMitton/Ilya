/**
 * Does a production page left open show the update notice after a deploy, and does its Refresh load the new build?
 * Start serve.mjs on port 4174 with --build main=... --build new=... --start main, then:
 *   PW_CHROMIUM_PATH=/opt/pw-browsers/chromium node toast-check.cjs /abs/main/build /abs/new/build
 */
const path = require('path');
const { chromium } = require(require.resolve('@playwright/test', { paths: [path.join(__dirname, '../../apps/web')] }));
const [MAIN, NEW] = process.argv.slice(2);
const B='http://ilya.localhost:4174/';
const mainEntry = require('fs').readFileSync(path.join(MAIN, 'index.html'),'utf8').match(/_app\/immutable\/entry\/start\.[^"']+\.js/)[0];
const newEntry = require('fs').readFileSync(path.join(NEW, 'index.html'),'utf8').match(/_app\/immutable\/entry\/start\.[^"']+\.js/)[0];
const which = async (p) => { const h = await p.content(); return h.includes(mainEntry)?'main':h.includes(newEntry)?'new':'unknown'; };
(async () => {
  require('fs').mkdirSync(path.join(__dirname,'out'),{recursive:true});
  require('fs').rmSync(path.join(__dirname,'out','profile-toast'),{recursive:true,force:true});
  const ctx = await chromium.launchPersistentContext(path.join(__dirname,'out','profile-toast'), { viewport:{width:1440,height:900}, executablePath: process.env.PW_CHROMIUM_PATH || undefined });
  const page = ctx.pages()[0];
  await page.goto(B); await page.waitForTimeout(5000); await page.reload(); await page.waitForTimeout(5000);
  console.log('before deploy:', await which(page));
  await fetch('http://127.0.0.1:4174/__switch?to=new',{method:'POST'});
  const t0=Date.now(); let seen=null;
  while (Date.now()-t0 < 150000) {
    if (await page.locator('.update-toast').isVisible().catch(()=>false)) { seen=(Date.now()-t0)/1000; break; }
    await page.waitForTimeout(1000);
  }
  console.log('toast seen after s:', seen, seen ? await page.locator('.update-toast-text').innerText() : '');
  if (seen) {
    await page.screenshot({path:path.join(__dirname,'out','toast.png')});
    await page.locator('.update-toast-action').click();
    await page.waitForTimeout(8000);
    const sw = await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return {active:r.active?.state,waiting:r.waiting?.state, keys: await caches.keys()}});
    console.log('after Refresh runs:', await which(page), JSON.stringify(sw), 'intake present:', await page.locator('textarea.text-input').count());
    await page.screenshot({path:path.join(__dirname,'out','toast-after.png')});
  }
  await ctx.close();
})();

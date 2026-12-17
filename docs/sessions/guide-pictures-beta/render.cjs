const { createRequire } = require('module'); const { chromium } = createRequire('/home/user/Ilya/apps/web/package.json')('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
 for (const L of ['en', 'fr']) { await p.goto('file:///home/user/shoot/contact-sheet_' + L + '.html'); await p.waitForTimeout(1500); await p.screenshot({ path: '/home/user/shoot/contact-sheet_' + L + '.png', fullPage: true }); }
 await b.close(); })();

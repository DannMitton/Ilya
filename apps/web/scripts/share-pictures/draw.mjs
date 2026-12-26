/**
 * Draws the picture a shared link shows, 1200 by 630, in English and in French: `static/share/ilya-en.png` and `ilya-fr.png`.
 * Run it by hand after a change to the wording or the look: `node scripts/share-pictures/draw.mjs` from `apps/web`.
 *
 * `vowel-chart.png` is the art of the release's cover card (Facebook, 2026-12-22): LEARN's own vowel chart, up close.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const WEB = new URL('../../', import.meta.url);
const ART = `data:image/png;base64,${readFileSync(new URL('vowel-chart.png', import.meta.url)).toString('base64')}`;
const LINES = { en: 'Sung Russian<br>made easier.', fr: 'Le russe chanté,<br>simplifié.' };

const page = (language) => `<!doctype html><html lang="${language}"><meta charset="utf-8">
<link rel="stylesheet" href="/fonts/google-families.css">
<style>
* { box-sizing: border-box; margin: 0 }
body { width: 1200px; height: 630px; background: #F8F6F1; color: #1a1612; overflow: hidden; position: relative }
img { position: absolute; left: 0; top: 0; width: 720px; mask-image: radial-gradient(ellipse 100% 100% at 0 0, #000 62%, transparent 98%) }
.words { position: absolute; left: 690px; top: 104px }
h1 { font: 300 176px/1 'Source Sans 3'; letter-spacing: -.01em; margin-left: -12px }
p { font: 400 56px/1.18 'Source Serif 4'; margin-top: 30px }
.address { font: 400 28px/1 'Source Sans 3'; color: #365E2D; margin-top: 44px }
</style><img src="${ART}" alt=""><div class="words"><h1>Ilya</h1><p>${LINES[language]}</p><div class="address">ilya.dannmitton.com</div></div></html>`;

const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {});
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await tab.route('http://ilya.local/**', (route) => {
	const { pathname } = new URL(route.request().url());
	const language = pathname.slice(1);
	if (language in LINES) return route.fulfill({ contentType: 'text/html', body: page(language) });
	return route.fulfill({ path: fileURLToPath(new URL(`static${pathname}`, WEB)) });
});
for (const language of Object.keys(LINES)) {
	await tab.goto(`http://ilya.local/${language}`, { waitUntil: 'networkidle' });
	await tab.evaluate(() => document.fonts.ready);
	await tab.screenshot({ path: fileURLToPath(new URL(`static/share/ilya-${language}.png`, WEB)) });
}
await browser.close();

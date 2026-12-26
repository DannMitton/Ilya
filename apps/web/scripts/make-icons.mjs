/**
 * make-icons.mjs: draws Ilya's mark into the five icon files.
 *
 * The mark (Dann): the Cyrillic «И», first letter of «Илья» (2026-12-03 21:31,
 * replacing «ё»), in Source Serif 4 Bold, cream, on five equal vertical stripes
 * in the jewel steps, in the order of the app's views (2026-10-31 13:06). LEARN's
 * stripe is ochre, as LEARN itself has been since 2026-12-13.
 *
 * Run by hand after a change to the mark: `node scripts/make-icons.mjs` from
 * apps/web. Chromium comes from Playwright; PW_CHROMIUM_PATH overrides it, as
 * in playwright.config.ts. The files are committed, so no build runs this.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(web, 'src/app.css'), 'utf8');

/** One colour, read from app.css so that the icon and the app cannot part. */
function token(name) {
	const hit = css.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`));
	if (!hit) throw new Error(`--${name} is not in app.css`);
	return hit[1];
}

// TEXT, MELODY, INSIGHTS, LEARN, GUIDE.
const stripes = ['sage', 'lavender', 'rose', 'ochre', 'cobalt'].map((hue) => token(`${hue}-jewel`));
const cream = token('paper-cream');
// The Cyrillic subset of Source Serif 4, upright (google-families.css).
const font = readFileSync(
	join(web, 'static/fonts/source-serif-4/vEFI2_tTDB4M7-auWDN0ahZJW1gf8tenXg.woff2')
).toString('base64');

/** `cap` is the letter's height as a share of the canvas. */
const files = [
	{ path: 'favicon.png', size: 48, cap: 0.72 },
	{ path: 'icons/icon-192.png', size: 192, cap: 0.56 },
	{ path: 'icons/icon-512.png', size: 512, cap: 0.56 },
	// Android crops to a circle 80% of the width; the letter's corners stay in it.
	{ path: 'icons/icon-512-maskable.png', size: 512, cap: 0.48 },
	{ path: 'icons/apple-touch-icon.png', size: 180, cap: 0.56 }
];

/** Runs in the page: draws one file, centring the letter on its own ink. */
function draw({ size, cap, stripes, cream }) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = size;
	const g = canvas.getContext('2d');
	// Whole-pixel edges: a stripe never blends into its neighbour.
	stripes.forEach((colour, i) => {
		const from = Math.round((i * size) / stripes.length);
		const to = Math.round(((i + 1) * size) / stripes.length);
		g.fillStyle = colour;
		g.fillRect(from, 0, to - from, size);
	});
	g.font = '700 1000px Mark';
	const capAt1000 = g.measureText('И').actualBoundingBoxAscent;
	g.font = `700 ${(1000 * cap * size) / capAt1000}px Mark`;
	const ink = g.measureText('И');
	g.fillStyle = cream;
	g.fillText(
		'И',
		(size - (ink.actualBoundingBoxRight - ink.actualBoundingBoxLeft)) / 2,
		(size + ink.actualBoundingBoxAscent - ink.actualBoundingBoxDescent) / 2
	);
	return canvas.toDataURL('image/png').split(',')[1];
}

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined });
try {
	const page = await browser.newPage();
	await page.setContent(
		`<style>@font-face{font-family:Mark;font-weight:200 900;src:url(data:font/woff2;base64,${font}) format('woff2')}</style>`
	);
	const loaded = await page.evaluate(async () => (await document.fonts.load('700 100px Mark', 'И')).length);
	if (loaded !== 1) throw new Error('Source Serif 4 did not load');
	for (const { path, size, cap } of files) {
		const png = await page.evaluate(draw, { size, cap, stripes, cream });
		writeFileSync(join(web, 'static', path), Buffer.from(png, 'base64'));
		console.log(`${path} ${size}x${size}`);
	}
} finally {
	await browser.close();
}

/**
 * A typeset PDF in a browser that lacks `Math.sumPrecise` (Chrome before 147, Safari before 26.2, Firefox before 137), and the other
 * functions pdf.js calls that are nearly as new. pdf.js's modern build painted no clef there, and threw nothing (desk, 2026-12-24).
 *
 * `fixtures/typeset-staves.pdf` is made for this test: a bass staff and a treble staff whose signs are letters of the Leland font
 * (SIL Open Font License), embedded as TrueType. At 400 dpi its page is 2,500 pixels wide, or 25 / 6 pixels to each of its 600 units.
 */
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const fixture = (name: string) => readFileSync(fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url))).toString('base64');
const PDF = fixture('typeset-staves.pdf');
/** The same page, whose letters are written through a character table that the PDF names and does not carry (UniJIS-UTF16-H). */
const NAMED_TABLE = fixture('typeset-staves-named-table.pdf');

const WITHOUT_NEW_FUNCTIONS = `
	delete Math.sumPrecise;
	{ const it = Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]())); for (const k of Object.getOwnPropertyNames(it)) if (k !== 'constructor') delete it[k]; }
	delete globalThis.Iterator; delete globalThis.Float16Array; delete AbortSignal.any;
	delete Promise.try; delete Promise.withResolvers; delete URL.parse;
	for (const C of [Map, WeakMap]) { delete C.prototype.getOrInsert; delete C.prototype.getOrInsertComputed; }
	for (const k of ['toHex', 'toBase64', 'setFromHex', 'setFromBase64']) delete Uint8Array.prototype[k];
	delete Uint8Array.fromHex; delete Uint8Array.fromBase64;
	for (const k of ['union', 'intersection', 'difference', 'symmetricDifference', 'isSubsetOf', 'isSupersetOf', 'isDisjointFrom']) delete Set.prototype[k];
	delete ArrayBuffer.prototype.transferToFixedLength; delete ArrayBuffer.prototype.transfer; delete Response.prototype.bytes;
	delete ReadableStream.prototype[Symbol.asyncIterator]; delete ReadableStream.prototype.values;
`;
/** A function that is there and fails: the fonts cannot be built, whatever the build. */
const FONTS_FAIL = `Math.sumPrecise = () => { throw new Error('no fonts today'); };`;

/** Runs `before` ahead of everything on the page and in each worker the page starts, and counts those workers. */
async function open(page: Page, before: string): Promise<void> {
	await page.addInitScript(before);
	await page.addInitScript((code) => {
		const Native = globalThis.Worker;
		const started = ((globalThis as unknown as { workersStarted: string[] }).workersStarted = []) as string[];
		globalThis.Worker = class extends Native {
			constructor(url: string | URL, options?: WorkerOptions) {
				const href = new URL(url, location.href).href;
				started.push(href);
				const first = JSON.stringify(`data:text/javascript,${encodeURIComponent(code)}`);
				super(URL.createObjectURL(new Blob([`import ${first}; import ${JSON.stringify(href)};`], { type: 'text/javascript' })), options);
			}
		};
	}, before);
	await page.goto('/');
}
const workersStarted = (page: Page) => page.evaluate(() => (globalThis as unknown as { workersStarted: string[] }).workersStarted);

/** Opens the PDF as Ilya does, and counts the dark pixels in boxes of the page, given in its own units: [left, top, right, bottom]. */
const draw = (page: Page, boxes: number[][], pdf = PDF) =>
	page.evaluate(
		async ({ pdf, boxes }) => {
			const { rasterizePdf, extractPdfText } = await import(/* @vite-ignore */ '/src/lib/reader/page-pdf.ts' as string);
			const file = () => new File([Uint8Array.from(atob(pdf), (c) => c.charCodeAt(0))], 'song.pdf');
			let inks: ArrayBuffer[];
			try {
				inks = await rasterizePdf(file());
			} catch (err) {
				return { code: (err as { code?: string }).code ?? String(err), ink: [], text: '' };
			}
			const picture = await createImageBitmap(new Blob([inks[0]], { type: 'image/png' }));
			const canvas = new OffscreenCanvas(picture.width, picture.height);
			const ctx = canvas.getContext('2d')!;
			ctx.drawImage(picture, 0, 0);
			const unit = picture.width / 600;
			const ink = boxes.map(([l, t, r, b]) => {
				const { data } = ctx.getImageData(l * unit, t * unit, (r - l) * unit, (b - t) * unit);
				let dark = 0;
				for (let i = 0; i < data.length; i += 4) if (data[i] < 128) dark++;
				return dark;
			});
			return { code: null, ink, text: (await extractPdfText(file())) as string };
		},
		{ pdf, boxes }
	);

const BASS_CLEF = [62, 56, 92, 96];
const TREBLE_CLEF = [62, 155, 92, 220];
const NOTEHEAD = [158, 78, 174, 90];
/** A stretch of the bass staff with no sign on it: the five lines alone. */
const LINES_ONLY = [440, 56, 470, 96];

test('the clefs and noteheads are drawn in a browser without the new functions, as in one with them', async ({ page, context }) => {
	const boxes = [BASS_CLEF, TREBLE_CLEF, NOTEHEAD, LINES_ONLY];
	await open(page, '');
	const now = await draw(page, boxes);
	const older = await context.newPage();
	await open(older, WITHOUT_NEW_FUNCTIONS);
	const then = await draw(older, boxes);
	expect((await workersStarted(older)).some((w) => w.includes('pdf'))).toBe(true);
	expect(then.code).toBeNull();
	expect(then.text).toBe(now.text);
	// Without Float16Array the outlines are carried in 32 bits, and a few pixels at a sign's edge differ.
	then.ink.forEach((dark, i) => expect(Math.abs(dark - now.ink[i]) / now.ink[i]).toBeLessThan(0.01));
	expect(then.ink[0]).toBeGreaterThan(then.ink[3] * 1.3);
	expect(then.ink[1]).toBeGreaterThan(then.ink[3] * 1.3);
	expect(then.text.length).toBeGreaterThan(0);
});

test('a page whose fonts cannot be drawn is refused, never handed on without its signs', async ({ page }) => {
	await open(page, FONTS_FAIL);
	expect((await draw(page, [])).code).toBe('PDF_SIGNS_UNDRAWN');
});

test('the words get a picture of their own, in the browser\u2019s letters, the same size and with the same signs', async ({ page }) => {
	await open(page, WITHOUT_NEW_FUNCTIONS);
	const got = await page.evaluate(async (pdf) => {
		const { rasterizePdf } = await import(/* @vite-ignore */ '/src/lib/reader/page-pdf.ts' as string);
		const seen: ArrayBuffer[] = [];
		const file = new File([Uint8Array.from(atob(pdf), (c) => c.charCodeAt(0))], 'song.pdf');
		const inks = await rasterizePdf(file, undefined, undefined, (_: number, __: unknown, picture: ArrayBuffer | null) => picture && seen.push(picture));
		const dark = async (ink: ArrayBuffer) => {
			const picture = await createImageBitmap(new Blob([ink], { type: 'image/png' }));
			const ctx = new OffscreenCanvas(picture.width, picture.height).getContext('2d')!;
			ctx.drawImage(picture, 0, 0);
			const { data } = ctx.getImageData(0, 0, picture.width, picture.height);
			let n = 0;
			for (let i = 0; i < data.length; i += 4) if (data[i] < 128) n++;
			return { size: [picture.width, picture.height], dark: n };
		};
		return { notes: await dark(inks[0]), words: await Promise.all(seen.map(dark)) };
	}, PDF);
	expect(got.words).toHaveLength(1);
	expect(got.words[0].size).toEqual(got.notes.size);
	expect(Math.abs(got.words[0].dark - got.notes.dark) / got.notes.dark).toBeLessThan(0.02);
});

test('a PDF that names a character table it does not carry is drawn, and its words are read', async ({ page }) => {
	await open(page, WITHOUT_NEW_FUNCTIONS);
	const boxes = [BASS_CLEF, TREBLE_CLEF, NOTEHEAD, LINES_ONLY];
	const own = await draw(page, boxes);
	const named = await draw(page, boxes, NAMED_TABLE);
	expect(named.code).toBeNull();
	expect(named.ink).toEqual(own.ink);
	expect(named.text).toContain('Г');
});

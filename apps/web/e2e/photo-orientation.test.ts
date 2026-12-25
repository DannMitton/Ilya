/**
 * LANE 176: a photograph of a page lying on its side, or upside down, reaches the reader upright.
 *
 * In a real browser, so the canvas turn in `page-image.ts` is the one that runs: a page of staves
 * with clefs is drawn upright, turned each of the four ways, encoded as a PNG, and handed to
 * `toGreyscalePng`. A turn of whole quarters moves pixels without resampling them, so each turned
 * photograph must come back as the upright page, pixel for pixel.
 *
 *     pnpm --filter @ilya/web exec playwright test --project=chromium photo-orientation
 */
import { test, expect } from '@playwright/test';

test('a photograph turned any of the four ways comes back upright', async ({ page }) => {
	test.setTimeout(120_000);
	await page.goto('/');
	const results = await page.evaluate(async () => {
		const { toGreyscalePng } = await import('/src/lib/reader/page-image.ts');
		const W = 1200;
		const H = 1600;
		const upright = new OffscreenCanvas(W, H);
		const g = upright.getContext('2d')!;
		g.fillStyle = '#ebebeb';
		g.fillRect(0, 0, W, H);
		g.fillStyle = '#141414';
		const gap = 14;
		for (let s = 0; s < 9; s++) {
			const top = 140 + s * 150;
			for (let k = 0; k < 5; k++) g.fillRect(120, top + k * gap, W - 240, 2);
			g.fillRect(120, top, 3, 4 * gap + 2);
			g.fillRect(W - 123, top, 3, 4 * gap + 2);
			g.fillRect(142, top - gap, 4, 6 * gap);
			g.fillRect(132, top + 2 * gap, 24, 2 * gap + 4);
			for (let k = 0; k < 3; k++) g.fillRect(172 + k * 14, top + (k % 2) * gap, 9, gap + 6);
			for (let x = 230, n = s; x < W - 180; x += 60 + (n++ % 3) * 30) {
				const y = top + ((n * 5) % 9) * (gap / 2) - gap / 2;
				g.fillRect(x, y, 18, 11);
				g.fillRect(x + 16, y - 44, 2, 48);
			}
		}
		const grey = async (ink: ArrayBuffer) => {
			const bitmap = await createImageBitmap(new Blob([ink], { type: 'image/png' }));
			const c = new OffscreenCanvas(bitmap.width, bitmap.height);
			const ctx = c.getContext('2d')!;
			ctx.drawImage(bitmap, 0, 0);
			const px = ctx.getImageData(0, 0, c.width, c.height).data;
			const out = new Uint8Array(c.width * c.height);
			for (let i = 0; i < out.length; i++) out[i] = px[i * 4];
			return { width: c.width, height: c.height, data: out };
		};
		const asFile = async (canvas: OffscreenCanvas, name: string) =>
			new File([await canvas.convertToBlob({ type: 'image/png' })], name, { type: 'image/png' });
		const reference = await grey(await toGreyscalePng(await asFile(upright, 'upright.png')));
		const out: { quarters: number; size: number[]; differing: number }[] = [];
		for (const quarters of [0, 1, 2, 3]) {
			const sideways = quarters % 2 === 1;
			const turned = new OffscreenCanvas(sideways ? H : W, sideways ? W : H);
			const t = turned.getContext('2d')!;
			t.translate(turned.width / 2, turned.height / 2);
			t.rotate((quarters * Math.PI) / 2);
			t.drawImage(upright, -W / 2, -H / 2);
			const read = await grey(await toGreyscalePng(await asFile(turned, `turned-${quarters}.png`)));
			let differing = 0;
			if (read.width === reference.width && read.height === reference.height) {
				for (let i = 0; i < read.data.length; i++) if (read.data[i] !== reference.data[i]) differing++;
			} else differing = -1;
			out.push({ quarters, size: [read.width, read.height], differing });
		}
		return { reference: [reference.width, reference.height], out };
	});
	expect(results.reference).toEqual([1200, 1600]);
	for (const r of results.out) {
		expect(r.size, `turned ${r.quarters} quarter(s)`).toEqual([1200, 1600]);
		expect(r.differing, `turned ${r.quarters} quarter(s)`).toBe(0);
	}
});

test('a 12 megapixel photograph comes back no larger than 2,400 pixels on its long side', async ({ page }) => {
	test.setTimeout(120_000);
	await page.goto('/');
	const size = await page.evaluate(async () => {
		const { toGreyscalePng } = await import('/src/lib/reader/page-image.ts');
		const photo = new OffscreenCanvas(4032, 3024);
		const g = photo.getContext('2d')!;
		g.fillStyle = '#ebebeb';
		g.fillRect(0, 0, 4032, 3024);
		const ink = await toGreyscalePng(new File([await photo.convertToBlob({ type: 'image/png' })], 'IMG_0001.png', { type: 'image/png' }));
		const bitmap = await createImageBitmap(new Blob([ink], { type: 'image/png' }));
		return [bitmap.width, bitmap.height];
	});
	expect(size).toEqual([2400, 1800]);
});

/* N.204 unit n, D7: the grey step drops the alpha, so a picture with a transparent background came back a black page. */
test('a picture with a transparent background comes back on white paper', async ({ page }) => {
	await page.goto('/');
	const [paper, ink] = await page.evaluate(async () => {
		const { toGreyscalePng } = await import('/src/lib/reader/page-image.ts');
		const c = new OffscreenCanvas(400, 300);
		const g = c.getContext('2d')!;
		g.fillStyle = '#000000';
		g.fillRect(200, 100, 50, 50);
		const png = await toGreyscalePng(new File([await c.convertToBlob({ type: 'image/png' })], 'clear.png', { type: 'image/png' }));
		const bitmap = await createImageBitmap(new Blob([png], { type: 'image/png' }));
		const out = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')!;
		out.drawImage(bitmap, 0, 0);
		return [out.getImageData(20, 20, 1, 1).data[0], out.getImageData(225, 125, 1, 1).data[0]];
	});
	expect([paper, ink]).toEqual([255, 0]);
});

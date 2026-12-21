import { describe, expect, it } from 'vitest';
import { renderScaleFor } from './page-pdf';
import { INK_LONG_SIDE } from './page-image';

const BASE = 400 / 72;
const px = (wPt: number, hPt: number) => {
	const s = renderScaleFor(wPt, hPt);
	return [Math.round(wPt * s), Math.round(hPt * s)];
};

describe('renderScaleFor: no page is rendered larger than 2,400 pixels on its long side', () => {
	it('renders every real-size page with its long side at 2,400 pixels (lane 176)', () => {
		expect(INK_LONG_SIDE).toBe(2400);
		for (const [w, h] of [
			[665.76, 885.6], // the working Mussorgsky pages
			[595.28, 841.89], // A4
			[612, 792], // Letter
			[792, 1224], // tabloid, the largest real sheet (11 x 17)
			[1224, 792], // tabloid on its side
			[841.89, 595.28], // A4 on its side
		]) {
			const [pw, ph] = px(w, h);
			expect(Math.max(pw, ph)).toBe(2400);
			expect(pw / ph).toBeCloseTo(w / h, 2);
		}
		// Letter: about 218 dpi, 1,855 x 2,400.
		expect(px(612, 792)).toEqual([1855, 2400]);
	});

	it('keeps 400 dpi for a page small enough to fit under the cap', () => {
		expect(renderScaleFor(300, 400)).toBe(BASE); // 1,667 x 2,222 at 400 dpi
	});

	it('caps a page claiming 1860 x 2630 pt (a scan that misstates its resolution) the same way', () => {
		const [w, h] = px(1860, 2630.25);
		expect(h).toBe(2400);
		expect(h / w).toBeCloseTo(2630.25 / 1860, 2);
	});

	it('does the same on its side', () => {
		const [w] = px(2630.25, 1860);
		expect(w).toBe(2400);
	});

	it('is limited by the long side on a narrow, tall page', () => {
		const [w, h] = px(800, 2400);
		expect(h).toBe(2400);
		expect(w).toBe(800);
	});

	it('falls back to 400 dpi on a degenerate size rather than returning NaN', () => {
		expect(renderScaleFor(0, 0)).toBe(BASE);
		expect(renderScaleFor(Number.NaN, 100)).toBe(BASE);
	});
});

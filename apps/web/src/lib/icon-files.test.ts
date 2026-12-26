/**
 * The icon files are the sizes that the page and the manifest say they are.
 * The tab icon was one pixel across until 2026-12-24, and nothing noticed.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const at = (path: string) => new URL(`../../${path}`, import.meta.url);

/** Width and height from a PNG's IHDR chunk. */
function pngSize(path: string): string {
	const bytes = readFileSync(at(`static/${path}`));
	return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
}

describe('the icon files', () => {
	it('match every size the manifest declares', () => {
		const manifest = JSON.parse(readFileSync(at('static/manifest.webmanifest'), 'utf8')) as {
			icons: { src: string; sizes: string }[];
		};
		expect(manifest.icons).toHaveLength(3);
		for (const icon of manifest.icons) expect(pngSize(icon.src.slice(1))).toBe(icon.sizes);
	});

	it('give the browser tab the size app.html declares', () => {
		const html = readFileSync(at('src/app.html'), 'utf8');
		const declared = html.match(/rel="icon"[^>]*sizes="(\d+x\d+)"/)?.[1];
		expect(declared).toBe('48x48');
		expect(pngSize('favicon.png')).toBe(declared);
	});

	it('give an iPhone 180 by 180', () => {
		expect(pngSize('icons/apple-touch-icon.png')).toBe('180x180');
	});
});

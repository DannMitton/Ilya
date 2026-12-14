/**
 * C6, the release licence sweep (2026-12-14). `static/licences/third-party.txt` carries the
 * licence notice of every component that reaches the browser and that Ilya did not write
 * (`scripts/third-party-licences.mjs` says why: the minifier drops most of them). This test
 * keeps the committed file honest: it fails when the script would now write something else,
 * as after a package bump, so the file is regenerated in the same change.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
// @ts-expect-error: a plain .mjs build script, no types
import { OUT, SHIPPED, render } from '../../scripts/third-party-licences.mjs';

describe('the third-party licence file', () => {
	it('matches what the script writes today (run node scripts/third-party-licences.mjs)', () => {
		expect(readFileSync(OUT, 'utf8')).toBe(render());
	});
	it('names the components the production build ships (source maps, 2026-12-14)', () => {
		const names = (SHIPPED as { kind: string; name?: string }[]).filter((e) => e.kind === 'npm').map((e) => e.name);
		for (const shipped of ['svelte', '@sveltejs/kit', 'clsx', 'esm-env', 'vite', 'pdfjs-dist', 'webmscore', 'homr-web', '@techstark/opencv-js', 'delaunator', 'robust-predicates', 'onnxruntime-web', 'tesseract.js', 'regenerator-runtime', 'libheif-js']) {
			expect(names).toContain(shipped);
		}
	});
});

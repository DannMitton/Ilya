import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/* Closing polish lane, step 0b. The scan reader's three files (worker, core, model) reach the built site only if `dev` and `build` run
   `copy-underlay-model.mjs`. They did not, and every scan was read with no words and no error. This test fails if either drops it. Since N.204
   (entry 35) both run one list, `assets`. */
const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> };

describe('the scan reader’s files are built into the site', () => {
	it.each(['dev', 'build'])('%s runs the shared asset steps before anything else', (name) => {
		expect(pkg.scripts[name]).toMatch(/^(?:[A-Z_]+=1 )*pnpm run assets && vite /);
	});

	it('a build stops where a model cannot be had, and names the models’ host', () => {
		expect(pkg.scripts.build).toMatch(/^OMR_MODELS_STRICT=1 OMR_MODELS_FOR_BUILD=1 pnpm run assets/);
		expect(pkg.scripts.dev).not.toContain('STRICT');
	});

	it('the asset steps copy the underlay reader’s files, after the metre model', () => {
		const script = pkg.scripts.assets;
		expect(script).toContain('node scripts/copy-underlay-model.mjs');
		expect(script.indexOf('copy-underlay-model.mjs')).toBeGreaterThan(script.indexOf('copy-metre-model.mjs'));
	});
});

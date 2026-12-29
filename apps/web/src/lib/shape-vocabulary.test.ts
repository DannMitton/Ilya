/**
 * THE SHAPE VOCABULARY HOLDS (lane L2; Dann, 2026-12-03 20:35 to 20:58).
 *
 * A corner means something. 0 is the page, and anything that prints. 6 px is a value you can change. 12 px is Ilya
 * speaking. 999 px is an action. 50% is one of a set. A floating surface keeps `--float-radius`, Dann's own of
 * 2026-08-28. Radii are in px (item 11 of the ruling). Any other corner carries a comment on its line that begins
 * `shape:` and says what forced it.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const SRC = fileURLToPath(new URL('..', import.meta.url));
const IN_VOCABULARY = /^(?:(?:0|6px|12px|999px|50%|inherit|var\(--float-radius\))\s*)+$/;

it('every corner is in the vocabulary, or says what forced it', () => {
	const sheets = (readdirSync(SRC, { recursive: true }) as string[]).filter((f) => /\.(svelte|css)$/.test(f));
	const off: string[] = [];
	for (const file of sheets) {
		const source = readFileSync(join(SRC, file), 'utf8');
		// Prose may name a corner; only a `shape:` comment, which excuses one, is kept.
		const css = source.replace(/<!--[\s\S]*?-->|\/\*(?! shape:)[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
		css.split('\n').forEach((line, i) => {
			for (const m of line.matchAll(/border(?:-\w+)*-radius:\s*([^;}"]+)/g)) {
				if (!IN_VOCABULARY.test(m[1].trim()) && !/\/\* shape: .+\*\//.test(line)) off.push(`${file}:${i + 1} ${m[1]}`);
			}
		});
	}
	expect(sheets.length).toBeGreaterThan(80);
	expect(off).toEqual([]);
});

/*
 * NO DASHED BORDERS (ruled 2026-10-09). A dash says "this needs verifying" (ruled 2026-11-24), so it stays on TEXT's
 * VERIFY box and on what INSIGHTS draws from a value the singer has not recorded. `PitchSeconds` keeps the key to its
 * dashed passaggio lines. VOICE's last three vowels are dashed until the singer records them (Dann, 2026-12-29 03:05 UTC:
 * "I thought it was an elegant way to indicate the unnecessary subset that Ilya can synthesize, without deprioritizimng them entirely").
 */
it('a dashed border means "verify this" or "not recorded", and nothing else is dashed', () => {
	const sheets = (readdirSync(SRC, { recursive: true }) as string[]).filter((f) => /\.(svelte|css)$/.test(f));
	const dashed = sheets.filter((f) => /border[\w-]*:[^;]*\bdashed\b/.test(readFileSync(join(SRC, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')));
	expect(dashed.map((f) => f.replace(/\\/g, '/')).sort()).toEqual([
		'lib/components/Paper/WordStack.svelte',
		'lib/insights/PitchSeconds.svelte',
		'lib/insights/SingerBlock.svelte',
		'lib/voice/trial/ShortPath.svelte',
	]);
});

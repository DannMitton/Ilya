/**
 * N.204, entry 4: no pattern or joiner holds a raw no-break space, which an editor can turn into a plain one with no visible diff. The no-break
 * space that glues words is written once, as an escape, in `break-glue.ts`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const LIB = fileURLToPath(new URL('..', import.meta.url));

/** Every .ts file in the folders where words are split, joined, and seated. */
const files = ['omr', 'score', 'score/ingestion', 'text'].flatMap((dir) =>
	readdirSync(join(LIB, dir))
		.filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
		.map((f) => join(dir, f)),
);

describe('the no-break space', () => {
	it('is never a raw character on a line of code', () => {
		const raw = files.flatMap((f) =>
			readFileSync(join(LIB, f), 'utf8')
				.split('\n')
				.flatMap((line, i) => (/^\s*(\*|\/\/|\/\*)/.test(line) || !line.includes('\u00A0') ? [] : [`${f}:${i + 1}`])),
		);
		expect(raw).toEqual([]);
	});

	it('is declared once', () => {
		const declared = files.filter((f) => /const NBSP\s*=/.test(readFileSync(join(LIB, f), 'utf8')));
		expect(declared).toEqual([join('text', 'break-glue.ts')]);
	});
});

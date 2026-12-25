/**
 * A sentence has numbered blanks (`%s`, filled in order by `fillSlots`) or lettered ones (`%b`, filled by name by `fillMarks`). Filled by
 * the wrong one, the blank prints as it is written: the Loupe's header said "beat %b" (found 2026-12-25).
 */
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { expect, it } from 'vitest';
import { t } from './i18n';
import { sourceFiles, SRC, withoutComments } from './source-files.support';

const calls = sourceFiles().flatMap((file) =>
	[...withoutComments(readFileSync(file, 'utf8')).matchAll(/\b(fillSlots|fillMarks)\(\s*[tT]\(\s*'([\w.-]+)'/g)].map((m) => ({ file: relative(SRC, file), fn: m[1], key: m[2] })),
);

it('every sentence is filled by the function for its kind of blank', () => {
	expect(calls.length).toBeGreaterThan(20);
	const wrong = calls.filter(({ fn, key }) =>
		(['en', 'fr'] as const).some((lang) => {
			const lettered = /%[a-rt-z]/.test(t(key, lang));
			return fn === 'fillSlots' ? lettered : !lettered;
		}),
	);
	expect(wrong).toEqual([]);
});

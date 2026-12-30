/** The library's prepared translations: what stops their build, and that the shipped file is the one the build makes. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildFourthLineFile, fingerprint, piecesFault, printedLines } from '../scripts/build-fourth-line.mjs';

const ROOT = resolve(__dirname, '..');
const json = (file: string) => JSON.parse(readFileSync(join(ROOT, file), 'utf8'));

const textModern = 'Дуют ветры,\nВетры буйные,\n\nХодят тучи,\nТучи тёмные.';
const library = { entries: [{ id: 'a', title: 'Песня', textModern }] };
const en = [[1, 2, 'The winds blow, the wild winds,'], [3, 4, 'The clouds move, the dark clouds.']];
const poem = { id: 'a', russian: fingerprint(textModern), en, fr: en };

describe('buildFourthLineFile', () => {
	it('counts printed lines and skips blank ones', () => expect(printedLines(textModern)).toHaveLength(4));

	it('refuses Russian that changed after it was translated', () => {
		const changed = { entries: [{ ...library.entries[0], textModern: textModern.replace('Ходят', 'Бродят') }] };
		expect(() => buildFourthLineFile(changed, { poems: [poem] })).toThrow('its Russian changed');
	});

	it('refuses a poem with no translation, and a translation with no poem', () => {
		expect(() => buildFourthLineFile(library, { poems: [] })).toThrow('has no translation');
		expect(() => buildFourthLineFile(library, { poems: [poem, { ...poem, id: 'b' }] })).toThrow('has no poem b');
	});

	it.each([
		['a gap', [en[0], [4, 4, 'x']], 'leaves line 3 without'],
		['a missing end', [en[0]], 'leaves line 3 without'],
		['a line translated twice', [en[0], [2, 4, 'x']], 'translates line 2 twice'],
		['a mark that means nothing', [en[0], [3, 4, 'x', 'claer']], 'has a mark that is not "clear" at line 3'],
		['a gap beside a clear piece', [[1, 2, 'x', 'clear'], [4, 4, 'x']], 'leaves line 3 without'],
		['an empty text', [en[0], [3, 4, ' ']], 'has an empty piece at line 3'],
		['a line the poem has not', [en[0], [3, 5, 'x']], 'past the last line, 4'],
	])('names %s', (_, pieces, fault) => expect(piecesFault(pieces, 4)).toContain(fault));

	it('makes the file that ships: every line of every poem in both languages, and the name in the manifest', () => {
		const built = buildFourthLineFile(json('tools/poems/library.json'), json('tools/poems/fourth-line.json'));
		const manifest = json('data/dictionary-manifest.json');
		expect([manifest.fourthLineFile, manifest.fourthLineHash]).toEqual([built.name, built.hash]);
		expect(readFileSync(join(ROOT, 'data', built.name), 'utf8')).toBe(built.text);
	});

	// `.gitignore` hides `data/dictionary.*.json`, so a new file can pass every test here and still be missing from a deploy.
	it('has the file that the manifest names in git, not only on this disk', () => {
		const file = `data/${json('data/dictionary-manifest.json').fourthLineFile}`;
		expect(execFileSync('git', ['ls-files', '--', file], { cwd: ROOT, encoding: 'utf8' }).trim()).toBe(file);
	});
});

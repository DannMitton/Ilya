/**
 * One hash per tracked `.musicxml` of `paginateScore`'s pages at `markup-pages.test.ts`'s geometry. Every one-verse score must
 * stay byte-identical. The committed file is `strophic-byte-baseline.json`; `UPDATE_STROPHIC_BASELINE=1` writes it again.
 *
 * This test draws without the music font, so a page here is not what a singer sees: before writing the file again, draw each
 * page that moved, before and after, and compare by element. The commit that writes the file says what moved and why.
 *
 * `STROPHIC_FIXTURES` (`page-hash.support.ts`) names, by path, the only files the baseline does not hold: the strophic
 * fixtures, which `strophic-melody-unchanged.test.ts` pins in both languages. Any other file the baseline lacks, or holds and
 * cannot find, fails the test, so every tracked score is pinned once.
 */
import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderScoreOf } from '@ilya/score-parser';
import { pageHash, parseTracked, REPO, STROPHIC_FIXTURES } from './page-hash.support';

const BASELINE = fileURLToPath(new URL('./strophic-byte-baseline.json', import.meta.url));

function trackedScores(): string[] {
	const out = execFileSync('git', ['ls-files', '-z', '--', '*.musicxml'], { cwd: REPO, encoding: 'utf8' });
	return out
		.split('\0')
		.filter((p) => p !== '')
		.filter((p) => /^(apps|docs|tools|packages)\//.test(p))
		.sort();
}

describe('D8: one-verse scores are byte-identical to the base commit', () => {
	const files = trackedScores();
	const baseline: Record<string, string> = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : {};

	if (process.env.UPDATE_STROPHIC_BASELINE === '1') {
		it('writes the baseline (run once, on the base commit)', async () => {
			const out: Record<string, string> = {};
			for (const f of files) out[f] = await pageHash(f);
			writeFileSync(BASELINE, JSON.stringify(out, null, '\t') + '\n');
		}, 600_000);
		return;
	}

	it('the baseline names exactly the tracked scores, bar the lane’s own fixtures', () => {
		const expected = files.filter((f) => !STROPHIC_FIXTURES.includes(f));
		expect(Object.keys(baseline).sort()).toEqual(expected);
	});

	it.each(Object.keys(baseline).sort())('%s', async (rel) => {
		expect(await pageHash(rel)).toBe(baseline[rel]);
	}, 60_000);

	/* D8: "for every tracked file other than the new fixtures, that function returns its input score by reference". The
	   hashes above go through `paginateMelody` with the later-verse build present, but only this assertion says that
	   `renderScoreOf` answered "the notated score" and not a copy that happens to draw the same. No exception is named:
	   none of the 207 baseline scores has a second Cyrillic verse. */
	it.each(Object.keys(baseline).sort())('the render score of %s is the parsed score itself', async (rel) => {
		const parsed = await parseTracked(rel);
		const r = renderScoreOf(parsed);
		expect(r.path).toBe('notated');
		expect(r.score).toBe(parsed);
	}, 60_000);
});

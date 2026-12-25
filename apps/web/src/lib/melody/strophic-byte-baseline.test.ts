/**
 * strophic-byte-baseline.test.ts: D8 of the strophic lane A brief
 * (`docs/sessions/brief-code-strophic-lane-a_r5_2026-11-15.md`).
 *
 * One hash per tracked `.musicxml` of `paginateScore`'s pages at
 * `markup-pages.test.ts`'s geometry, taken on the lane's base commit
 * (`fb9d829e`, `Shane`, before any change of this lane). Every one-verse
 * score must stay byte-identical. Eight hashes were re-taken on 2026-11-16 (strophic lane A follow-up, fix 1): the tacet-sliver fix
 * changed those eight measure fixtures' pages on purpose (`docs/sessions/report-code-strophic-a-followup_r1_2026-11-16.md`).
 * Lane 111 (A7, 2026-12-07) re-took three, whose prints now replace Ilya's courtesies, and added its own fixture
 * (`docs/sessions/report-cloud-lane-111-accidentals-as-printed_r1_2026-12-07.md`). Lane 114 (A8, 2026-12-08) added its two
 * song 1 excerpts and then re-took 106 keys, every one a score that draws a slur, printed or derived, whose curve and
 * law A8 changed (`docs/sessions/report-cloud-lane-114-a8-slur-shape_r1_2026-12-08.md`), then 19 more whose printed slur
 * now skews its peak toward the notes it clears (Dann, 2026-12-08, `slur-curve.ts` `SLUR_SKEWS`). Lane 118 (mark order,
 * 2026-12-08) added its two fixtures, `mark-order.musicxml` and its report's `pictures-fixture.musicxml`; the desk added
 * their two keys on the merged tree `ba2ade48`, and no other key moved. The committed file is
 * `strophic-byte-baseline.json`; it was written by running this test with
 * `UPDATE_STROPHIC_BASELINE=1` on the base commit and never again.
 * LANE 180 (2026-12-21) retook it: 10 hashes moved (R, Y, k02, k10 and their copies), each because a note tied over a
 * barline no longer draws its sign inside a system (Dann's ruling; Gould rule 119, p. 81, recommends it, not requires).
 * Checked by rendering R, Y, k02, and k10 on the tree and on HEAD: R loses four ♮, k02 one ♭; in k10 and Y the tied note
 * loses its sign and a re-struck note of that pitch later in the bar gains one, which in Y moves one system break.
 * LANE 199 (2026-12-24) retook it for the audit's engraving faults: 125 pages moved. Every page was drawn before and
 * after and compared by element. The moves are ties (halves over a line break, clear of signs), 3/8 beamed by the bar,
 * tuplet brackets on whole groups, syllable widths for Latin and old letters, and a second voice's own event id.
 * LANE 198 (2026-12-24) retook 89: this test draws WITHOUT the music font, and that drawing now keeps its fermatas, breath
 * marks, articulations, and lone grace flags (c-D6). The 89 are the 86 scores that print a marking and three with a lone grace
 * note. Drawn with the font, no score moved.
 * LANE 195 (2026-12-24) retook 58 of 213: a dotted rest now prints its dot, and a tuplet group is told by its time, so a half
 * and a quarter under a 3 have their 3. Each of the 58 holds a dotted rest or a tuplet of mixed values.
 * It then retook one, `step2/drops/I.musicxml`: a bass clef stands over bar 1's rests and all 129 notes stand in treble, so
 * the page is now drawn in the clef of its notes (`mainClef`), not in the first clef named.
 *
 * `STROPHIC_FIXTURES` (`page-hash.support.ts`) names, by path, the only files the baseline
 * does not hold: the lane's own new fixtures, which `strophic-melody-unchanged.test.ts` pins in both languages. Any
 * other file the baseline lacks, or holds and cannot find, fails the test, so every tracked score is pinned once.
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

/**
 * Approval (golden-master) test for `MnxScoreParser` (mnx-parser.ts,
 * 1,170 lines). Pins today's exact `ParsedScore` for the package's own
 * "main fixture", shared with `mnx-parser.test.ts` through
 * `mnx-fixture.test-support.ts`.
 *
 * No real, committed `.mnx` fixture file exists in this repository: the
 * only other MNX fixture (`mnx-parser.test.ts`'s integration test against
 * the Kabalevsky Op. 52 No. 8 denigma output) is explicitly NOT committed,
 * because it derives from a copyrighted score, and runs only when the
 * `MNX_T08_PATH` environment variable names a locally generated file.
 * That environment variable is unset here, so that path is NOT ESTABLISHED
 * by this suite; see the memo. This synthetic fixture is therefore the
 * best available stand-in, and per `mnx-parser.test.ts`'s own header, it
 * is "original material built to the MNX v17 shapes observed in denigma's
 * real output", not arbitrary test data.
 *
 * The synthetic fixture is the musical twin of `musicxml-parser.test.ts`'s
 * main fixture (same 3/4, one flat, quarter=60, pickup, "погрузись"
 * melisma, tie, eighth-triplet); this suite does not re-assert that
 * cross-parser agreement (`mnx-parser.test.ts` and `musicxml-parser.test.ts`
 * already do), only that MnxScoreParser's own output on it is pinned.
 *
 * Determinism and the one thing normalized: `mnx-parser.ts:251-259`
 * (`syllableId`) assigns each syllable a fresh `crypto.randomUUID()` (or a
 * `Date.now()`/`Math.random()` fallback) when the source's lyric carries
 * no id of its own, as is the case for every lyric in this fixture, so
 * every `syllable.id` in the raw `ParsedScore` differs from run to run.
 * Proven and then normalized exactly as in
 * `musicxml-parser.approval.test.ts` (see that file's header for the full
 * rationale): each unique `syllable.id`, in first-encountered order
 * walking `vocalLine`, becomes `SYL_0`, `SYL_1`, ... before snapshotting.
 * Nothing else in `mnx-parser.ts` calls `Date.now`, `Math.random`, or
 * `crypto` outside `syllableId`.
 *
 * The approved JSON has its object keys sorted at every level so a
 * reviewer's diff is about the data, not incidental key order.
 */

import { describe, expect, it } from 'vitest';
import { mainFixture } from '../mnx-fixture.test-support';
import { MnxScoreParser } from '../mnx-parser';
import type { MnxScoreInput } from '../types';
import { normalizeSyllableIds, stableStringify, syllableIdsInOrder } from './approval.test-support';

function mnxInput(data: unknown, sourcePath?: string): MnxScoreInput {
	return { format: 'mnx', data: data as object, ...(sourcePath ? { sourcePath } : {}) };
}

// ── the approval itself ──────────────────────────────────────────

const parser = new MnxScoreParser();

describe('MnxScoreParser approval: main fixture', () => {
	it('assigns a fresh syllable id on every parse (documents the non-determinism normalized below)', async () => {
		const a = await parser.parse(mnxInput(mainFixture()));
		const b = await parser.parse(mnxInput(mainFixture()));
		const idsA = syllableIdsInOrder(a.score);
		const idsB = syllableIdsInOrder(b.score);
		expect(idsA.length).toBeGreaterThan(0);
		expect(idsA).not.toEqual(idsB);
	});

	it('produces the approved ParsedScore, syllable ids normalized', async () => {
		const result = await parser.parse(mnxInput(mainFixture(), 'mnx-approval-main-fixture'));
		expect(result.errors).toEqual([]);
		const normalized = normalizeSyllableIds(result.score);
		await expect(stableStringify(normalized)).toMatchFileSnapshot(
			'./__approved__/mnx-main-fixture.parsed-score.json',
		);
	});

	it('produces the approved warnings list', async () => {
		const result = await parser.parse(mnxInput(mainFixture(), 'mnx-approval-main-fixture'));
		await expect(stableStringify(result.warnings)).toMatchFileSnapshot(
			'./__approved__/mnx-main-fixture.warnings.json',
		);
	});
});

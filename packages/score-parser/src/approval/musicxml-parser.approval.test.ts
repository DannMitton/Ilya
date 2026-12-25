/**
 * Approval (golden-master) test for `MusicXmlScoreParser` (musicxml-parser.ts,
 * 1,168 lines). Pins today's exact `ParsedScore` produced from a real
 * fixture already committed to the repo, not a synthetic one built for
 * this suite: `apps/web/src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml`
 * (5,024 lines; Mussorgsky, "Without Sun no. 1: Within Four Walls",
 * `musx2mxl`-engraved). This is the only real score-file fixture found in
 * the repository outside `tools/e16-harness` (which is a separate,
 * non-package harness); see the memo's "What I could not establish" for
 * what was searched.
 *
 * Read-only: this file only reads that fixture, never writes it.
 *
 * A no-DOM-in-node problem, and the fix already used in this codebase:
 * `musicxml-parser.ts:863-872` (`resolveDocument`) requires a global
 * `DOMParser` for string input and says so when one is absent, so the
 * fixture is read with `mini-xml.test-support.ts`, as every other parser
 * test reads its own.
 *
 * Determinism and the one thing normalized: `musicxml-parser.ts:268-276`
 * (`syllableId`) assigns each syllable a fresh `crypto.randomUUID()` (or a
 * `Date.now()`/`Math.random()` fallback) when the source gives it no id of
 * its own, and this fixture's lyrics carry no id attribute, so every
 * `syllable.id` in the raw `ParsedScore` differs from run to run. Proven
 * below (`it('assigns a fresh id...')`) and then normalized: each unique
 * `syllable.id`, in the order it is first encountered walking
 * `vocalLine`, is replaced with `SYL_0`, `SYL_1`, ... before the snapshot
 * is taken. Everything else in `ParsedScore` (pitches, durations, ties,
 * measures, key/time signatures, lyric text) is produced by pure
 * source-to-structure translation and carries no other randomness or
 * wall-clock dependency (grep for `Date.now`, `Math.random`, `crypto` in
 * musicxml-parser.ts turns up only `syllableId`).
 *
 * The approved JSON has its object keys sorted at every level (see
 * `approval.test-support.ts`) so the diff a reviewer sees is about the DATA,
 * not about incidental key-insertion order.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseXml } from '../mini-xml.test-support';
import { MusicXmlScoreParser } from '../musicxml-parser';
import type { MusicXmlScoreInput } from '../types';
import { normalizeSyllableIds, stableStringify, syllableIdsInOrder } from './approval.test-support';

// ── helpers ───────────────────────────────────────────────────────

const FIXTURE_PATH = join(
	__dirname,
	'../../../../apps/web/src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml',
);

function parseFixture() {
	const xml = readFileSync(FIXTURE_PATH, 'utf8');
	const input: MusicXmlScoreInput = {
		format: 'musicxml',
		data: parseXml(xml) as unknown as Document,
		sourcePath: 'sunless-01-engraved.musicxml',
	};
	return new MusicXmlScoreParser().parse(input);
}

// ── the approval itself ──────────────────────────────────────────

describe('MusicXmlScoreParser approval: sunless-01-engraved.musicxml', () => {
	it('assigns a fresh syllable id on every parse (documents the non-determinism normalized below)', async () => {
		const a = await parseFixture();
		const b = await parseFixture();
		const idsA = syllableIdsInOrder(a.score);
		const idsB = syllableIdsInOrder(b.score);
		expect(idsA.length).toBeGreaterThan(0);
		expect(idsA).not.toEqual(idsB); // fresh ids each call
	});

	it('produces the approved ParsedScore, syllable ids normalized', async () => {
		const result = await parseFixture();
		expect(result.errors).toEqual([]);
		const normalized = normalizeSyllableIds(result.score);
		await expect(stableStringify(normalized)).toMatchFileSnapshot(
			'./__approved__/sunless-01-engraved.parsed-score.json',
		);
	});

	it('produces the approved warnings list', async () => {
		const result = await parseFixture();
		await expect(stableStringify(result.warnings)).toMatchFileSnapshot(
			'./__approved__/sunless-01-engraved.warnings.json',
		);
	});
});

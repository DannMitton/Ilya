/**
 * Must-fix 5 of the 2027a scope review (2026-12-14): MELODY's watch list and key ruler read every verse,
 * as INSIGHTS does. Before, MELODY read verse 1 and INSIGHTS read the song as sung, so a flag in verse 2
 * appeared in one tab and not the other.
 *
 * The oracle is INSIGHTS' own chain (`InsightsPane.svelte`: `sungReading`, `analyzeScore`, `sungWatchList`).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { analyzeScore, MusicXmlScoreParser, scoreInPerformanceOrder, type ParsedScore, type Pitch, type VoiceProfileSnapshot } from '@ilya/score-parser';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { buildUnderlayResolvers } from '$lib/score/vowel-resolver';
import { resolveAdvice } from '$lib/analysis/advice-resolver';
import { buildWatchList } from '$lib/analysis/watchlist';
import { melodyWatch, sungReading, sungSearchScore, sungWatchList, verseBars } from '$lib/analysis/sung-reading';

const FIX = fileURLToPath(new URL('../../../../../packages/score-parser/src/fixtures/', import.meta.url));
async function load(name: string): Promise<ParsedScore> {
	const res = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(readFileSync(FIX + name, 'utf8')) as never } as never);
	return res.score;
}
const P = (step: Pitch['step'], octave: number): Pitch => ({ step, octave, alter: 0 });
/** Range C3 to F4: G4 and A4 lie above it in every pass of the strophic fixtures (`insights/sung-reading.test.ts`). */
const VOICE: VoiceProfileSnapshot = { fR1: { a: 700, ɑ: 700, o: 500, u: 350, i: 300, e: 450, ɛ: 550, ɨ: 350, ʌ: 600 }, range: { lowest: P('C', 3), highest: P('F', 4) }, passaggio: { primo: P('E', 4), secondo: P('G', 4) } };
const O = { openSyllabification: false };

beforeAll(() => {
	vi.useFakeTimers();
	vi.setSystemTime(new Date('2026-12-14T03:00:00Z'));
});
afterAll(() => vi.useRealTimers());

/** MELODY's verse-1 analysis, as `MarkupPane.svelte` derives it for its pages. */
function verse1(readingScore: ParsedScore) {
	const vowel = buildUnderlayResolvers(readingScore, 1, O).vowel;
	return { vowel, analyzed: resolveAdvice(analyzeScore(scoreInPerformanceOrder(readingScore).score, VOICE, vowel)) };
}

describe('a one-verse song: MELODY’s list is what it was', () => {
	it.each(['row126-song1-bars-9-10.musicxml', 'repeat-one-verse.musicxml'])('%s', async (name) => {
		const score = await load(name);
		const v1 = verse1(score);
		const w = melodyWatch(score, v1.analyzed, O, VOICE, 'en');
		expect(w.analyzed).toBe(v1.analyzed);
		expect(w.watchList).toEqual(buildWatchList(score, v1.analyzed, 1, { analysisScore: scoreInPerformanceOrder(score).score, profile: VOICE, resolver: v1.vowel }));
		expect(sungSearchScore(score)).toEqual(scoreInPerformanceOrder(score).score);
	});
});

describe('a song with verses: MELODY reads every verse, as INSIGHTS does', () => {
	it.each(['strophic-repeat.musicxml', 'strophic-stacked.musicxml', 'strophic-volta-23.musicxml'])('%s', async (name) => {
		const score = await load(name);
		const v1 = verse1(score);
		const w = melodyWatch(score, v1.analyzed, O, VOICE, 'en');
		const s = sungReading(score, O);
		const insights = sungWatchList(s, resolveAdvice(analyzeScore(s.analysisScore, VOICE, s.vowelResolver)), VOICE);
		// The same notes, in the same order, as INSIGHTS flags.
		expect(w.watchList.entries.map((e) => e.eventId)).toEqual(insights.entries.map((e) => e.eventId));
		expect(w.watchList.kindCounts).toEqual(insights.kindCounts);
		// Each entry in a later pass names its bar by its verse, as INSIGHTS names it.
		const tag = verseBars(s.render, 'en').tag;
		const measureOf = new Map(s.score.vocalLine.map((ev) => [ev.id, ev.measureIndex]));
		w.watchList.entries.forEach((e, i) => expect(e.bar).toBe(tag(insights.entries[i].bar, measureOf.get(e.eventId)!)));
		// The ruler searches the sung song, not the notated one.
		expect(sungSearchScore(score)).toEqual(s.analysisScore);
	});

	it('names a flag in a later verse that verse 1 alone missed', async () => {
		const score = await load('strophic-repeat.musicxml');
		const v1 = verse1(score);
		const before = buildWatchList(score, v1.analyzed, 1, { analysisScore: scoreInPerformanceOrder(score).score, profile: VOICE, resolver: v1.vowel });
		const w = melodyWatch(score, v1.analyzed, O, VOICE, 'en');
		expect(w.watchList.entries.length).toBeGreaterThan(before.entries.length);
		expect(w.watchList.entries.some((e) => / · verse [2-9]$/.test(e.bar))).toBe(true);
		const fr = melodyWatch(score, v1.analyzed, O, VOICE, 'fr');
		expect(fr.watchList.entries.some((e) => / · couplet [2-9]$/.test(e.bar))).toBe(true);
	});
});

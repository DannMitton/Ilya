/**
 * A9, INSIGHTS counts the song as MELODY prints it
 * (`docs/sessions/brief-code-a9-insights-by-verse_r2_2026-12-07.md`, done-whens 1 to 4).
 *
 * No test mounts `InsightsPane.svelte`, so done-when 1 writes today's chain out here and compares it with
 * `sung-reading.ts`, deep-equal. The per-vowel oracle of done-when 3 is computed per place from that verse's own
 * view, bar by bar, without the new path. Done-when 5, MELODY unchanged, is
 * `melody/strophic-melody-unchanged.test.ts` (insights/ may not import melody/).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
	aggregatePhonation,
	analyzeScore,
	fractionToNumber,
	MusicXmlScoreParser,
	renderScoreOf,
	scoreInPerformanceOrder,
	verseView,
	type ParsedScore,
	type Pitch,
	type VoiceProfileSnapshot,
} from '@ilya/score-parser';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { buildUnderlayResolvers } from '$lib/score/vowel-resolver';
import { withPairedVowel, type PairingMap } from '$lib/score/pairings';
import { resolveAdvice } from '$lib/analysis/advice-resolver';
import { buildWatchList, type WatchList } from '$lib/analysis/watchlist';
import { barsNearPassaggio, groupFindings } from './findings';
import { phonationSection } from './phonation-section';
import { firstOutsideRange } from './singer-page';
import { measureKey } from './key-suggest';
import { barNamer } from './bar-name';
import { sungReading, sungWatchList, verseBars } from '$lib/analysis/sung-reading';

const FIX = fileURLToPath(new URL('../../../../../packages/score-parser/src/fixtures/', import.meta.url));
async function load(name: string): Promise<ParsedScore> {
	const res = await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(readFileSync(FIX + name, 'utf8')) as never } as never);
	return res.score;
}
const P = (step: Pitch['step'], octave: number): Pitch => ({ step, octave, alter: 0 });
/** Range C3 to F4: G4 and A4 lie above it in every pass of the strophic fixtures. */
const VOICE: VoiceProfileSnapshot = { fR1: { a: 700, ɑ: 700, o: 500, u: 350, i: 300, e: 450, ɛ: 550, ɨ: 350, ʌ: 600 }, range: { lowest: P('C', 3), highest: P('F', 4) }, passaggio: { primo: P('E', 4), secondo: P('G', 4) } };
/** `Fraction`s of the phonation totals are in quavers already. */
const q = (f: { numerator: number; denominator: number }) => fractionToNumber(f as never);

beforeAll(() => {
	vi.useFakeTimers();
	vi.setSystemTime(new Date('2026-12-07T22:05:00Z'));
});
afterAll(() => vi.useRealTimers());

/** Today's chain (`InsightsPane.svelte` at `73a637dc`, lines 179 to 206), written out. */
function todaysChain(readingScore: ParsedScore, pairings?: PairingMap) {
	const analysisScore = scoreInPerformanceOrder(readingScore).score;
	const vowelResolver = withPairedVowel(buildUnderlayResolvers(readingScore, 1, { openSyllabification: false }).vowel, pairings, undefined);
	const analyzed = resolveAdvice(analyzeScore(analysisScore, VOICE, vowelResolver));
	const watchList = buildWatchList(readingScore, analyzed, 1, { analysisScore, profile: VOICE, resolver: vowelResolver });
	return { analysisScore, vowelResolver, analyzed, watchList };
}

describe('done-when 1: a one-verse song runs today’s chain', () => {
	it.each(['row126-song1-bars-9-10.musicxml', 'repeat-one-verse.musicxml'])('%s', async (name) => {
		const readingScore = await load(name);
		const first = readingScore.vocalLine.find((e) => e.pitch)!;
		const pairings: PairingMap = { [first.id]: { kind: 'syllable', vowel: 'ɑ', origin: { lineIndex: 0, wordIndex: 0, slotIndex: 0, word: 'x' } } as never };
		const old = todaysChain(readingScore, pairings);
		const s = sungReading(readingScore, { openSyllabification: false, pairings });
		expect(s.render.path).toBe('notated');
		expect(s.score).toBe(readingScore);
		expect(s.analysisScore).toEqual(old.analysisScore);
		for (const ev of s.analysisScore.vocalLine) expect(s.vowelResolver(ev)).toBe(old.vowelResolver(ev));
		expect(s.vowelResolver(first)).toBe('ɑ');
		const analyzed = resolveAdvice(analyzeScore(s.analysisScore, VOICE, s.vowelResolver));
		expect(analyzed).toEqual(old.analyzed);
		expect(sungWatchList(s, analyzed, VOICE)).toEqual(old.watchList);
		const v = verseBars(s.render, 'en');
		expect(s.analysisScore.measures.map((m) => v.tag(m.number, m.index))).toEqual(s.analysisScore.measures.map((m) => m.number));
	});
});

describe('done-when 2: the elapsed length counts every pass MELODY prints', () => {
	it.each([
		['strophic-repeat.musicxml', 136, 184, 160],
		['strophic-stacked.musicxml', 64, 128, 112],
		['strophic-volta-23.musicxml', 104, 104, 104],
	] as const)('%s: %i quavers today, %i after, %i sung', async (name, today, after, sungAfter) => {
		const readingScore = await load(name);
		const old = todaysChain(readingScore);
		const s = sungReading(readingScore, { openSyllabification: false });
		expect(q(aggregatePhonation(old.analysisScore, { vowelForEvent: old.vowelResolver }).elapsed)).toBe(today);
		const totals = aggregatePhonation(s.analysisScore, { vowelForEvent: s.vowelResolver });
		expect(q(totals.elapsed)).toBe(after);
		expect(q(totals.total)).toBe(sungAfter);
	});
	it('states 1 min 32 s on strophic-repeat at quarter = 60, from 1 min 8 s', async () => {
		const readingScore = await load('strophic-repeat.musicxml');
		const old = todaysChain(readingScore);
		const s = sungReading(readingScore, { openSyllabification: false });
		expect(phonationSection(old.analysisScore, VOICE, [], old.vowelResolver).length).toBe(68);
		expect(phonationSection(s.analysisScore, VOICE, [], s.vowelResolver).length).toBe(92);
	});
	it('states no length on the two fixtures with no tempo mark', async () => {
		for (const name of ['strophic-stacked.musicxml', 'strophic-volta-23.musicxml']) {
			const s = sungReading(await load(name), { openSyllabification: false });
			expect(phonationSection(s.analysisScore, VOICE, [], s.vowelResolver).length).toBeNull();
		}
	});
});

describe('done-when 3: each vowel’s length is the sum of each place’s own vowels', () => {
	it.each(['strophic-repeat.musicxml', 'strophic-stacked.musicxml', 'strophic-volta-23.musicxml'])('%s', async (name) => {
		const readingScore = await load(name);
		const render = renderScoreOf(readingScore);
		const oracle = new Map<string, number>();
		render.verses.forEach((lyric, k) => {
			const view = verseView(readingScore, lyric);
			const vowel = buildUnderlayResolvers(view, 1, { openSyllabification: false }).vowel;
			const sources = render.bars.filter((b) => b.place === k + 1).map((b) => b.source);
			expect(new Set(sources).size).toBe(sources.length);
			const keep = new Set(sources);
			const part: ParsedScore = { ...view, measures: view.measures.filter((m) => keep.has(m.index)), vocalLine: view.vocalLine.filter((e) => keep.has(e.measureIndex)) };
			for (const [v, f] of aggregatePhonation(part, { vowelForEvent: vowel }).byVowel ?? []) oracle.set(v, (oracle.get(v) ?? 0) + q(f));
		});
		const s = sungReading(readingScore, { openSyllabification: false });
		const got = new Map([...(aggregatePhonation(s.analysisScore, { vowelForEvent: s.vowelResolver }).byVowel ?? [])].map(([v, f]) => [v, q(f)]));
		expect(Object.fromEntries(got)).toEqual(Object.fromEntries(oracle));
	});
	it('reads a later pass with its own verse’s words: strophic-repeat’s vowels move', async () => {
		const readingScore = await load('strophic-repeat.musicxml');
		const old = todaysChain(readingScore);
		const s = sungReading(readingScore, { openSyllabification: false });
		const byVowel = (sc: ParsedScore, r: typeof s.vowelResolver) => Object.fromEntries([...(aggregatePhonation(sc, { vowelForEvent: r }).byVowel ?? [])].map(([v, f]) => [v, q(f)]));
		expect(byVowel(s.analysisScore, s.vowelResolver)).not.toEqual(byVowel(old.analysisScore, old.vowelResolver));
	});
});

describe('done-when 4: a later pass names its verse; place 1 and the counts do not', () => {
	it('tags a later place’s bar, EN and FR, and leaves place 1 as printed', async () => {
		const s = sungReading(await load('strophic-repeat.musicxml'), { openSyllabification: false });
		const at = (id: string) => s.analysisScore.vocalLine.find((e) => e.id === id)!.measureIndex;
		expect(verseBars(s.render, 'en').tag('6', at('m5-1-4~v2'))).toBe('6 · verse 2');
		expect(verseBars(s.render, 'fr').tag('6', at('m5-1-4~v3'))).toBe('6 · couplet 3');
		expect(verseBars(s.render, 'en').tag('6', at('m5-1-4'))).toBe('6');
	});
	it('a finding on a later-pass event carries the tag; on a place-1 event, none', async () => {
		const s = sungReading(await load('strophic-repeat.musicxml'), { openSyllabification: false });
		const barName = barNamer(s.analysisScore, verseBars(s.render, 'en').tag);
		const entry = (eventId: string): WatchList => ({ entries: [{ eventId, tier: 1, kinds: ['range'], rangeDirection: 'above', bar: '6', vowel: 'o', density: 1 }] });
		expect(groupFindings(entry('m5-1-4~v2'), s.analysisScore, barName)[0].measure).toBe('6 · verse 2');
		expect(groupFindings(entry('m5-1-4'), s.analysisScore, barName)[0].measure).toBe('6');
	});
	it('the first note outside the range, read in a later pass, names its verse', async () => {
		const s = sungReading(await load('strophic-repeat.musicxml'), { openSyllabification: false });
		const barName = barNamer(s.analysisScore, verseBars(s.render, 'fr').tag);
		const laterOnly: ParsedScore = { ...s.analysisScore, vocalLine: s.analysisScore.vocalLine.filter((e) => e.id.includes('~v3')) };
		expect(firstOutsideRange(laterOnly, VOICE, undefined, barName)?.measure).toBe('4 · couplet 3');
		expect(firstOutsideRange(s.analysisScore, VOICE, undefined, barName)?.measure).toBe('4');
	});
	it('a key passage stays inside one verse and names it once, on its last bar', async () => {
		const s = sungReading(await load('strophic-repeat.musicxml'), { openSyllabification: false });
		const verses = verseBars(s.render, 'en');
		const k = measureKey({ score: s.analysisScore, profile: VOICE, facts: null, verses, barName: barNamer(s.analysisScore, verses.tag) }, 0)!;
		const passages = k.above?.passages ?? [];
		expect(passages.some((p) => p.to.endsWith(' · verse 2'))).toBe(true);
		expect(passages.some((p) => p.to.endsWith(' · verse 3'))).toBe(true);
		// A run names its verse once: on its last bar, or on both ends when it is one bar.
		for (const p of passages) expect(p.from.includes('verse')).toBe(p.from === p.to && p.to.includes('verse'));
	});
	it('the watch list keeps every pass, and the passaggio bars name each printed bar once', async () => {
		const readingScore = await load('strophic-repeat.musicxml');
		const s = sungReading(readingScore, { openSyllabification: false });
		const analyzed = resolveAdvice(analyzeScore(s.analysisScore, VOICE, s.vowelResolver));
		const watch = sungWatchList(s, analyzed, VOICE);
		const old = todaysChain(readingScore);
		expect(watch.entries.some((e) => e.eventId.includes('~v3'))).toBe(true);
		expect(old.watchList.entries.some((e) => e.eventId.includes('~v'))).toBe(false);
		const bars = barsNearPassaggio(watch);
		expect(bars.length).toBeGreaterThan(0);
		expect(new Set(bars).size).toBe(bars.length);
		expect(bars.every((b) => /^\d+$/.test(b))).toBe(true);
	});
});

describe('row 7: an untrusted bar is listed once, however many verses sing it', () => {
	it('strophic-repeat with bar 6 adding up under neither reading, in every pass', async () => {
		const s = sungReading(await load('strophic-repeat.musicxml'), { openSyllabification: false });
		const vocalLine = s.analysisScore.vocalLine.map((e) =>
			e.id.startsWith('m5-3-4') ? { ...e, duration: { ...e.duration, dots: 1, fraction: { numerator: 1, denominator: 64 } } } : e,
		);
		const ph = phonationSection({ ...s.analysisScore, vocalLine }, VOICE, [], s.vowelResolver);
		expect(ph.untrustedMeasures).toEqual(['6']);
	});
});

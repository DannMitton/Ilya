/**
 * INSIGHTS reads the song as MELODY prints it (A9, brief r2,
 * `docs/sessions/brief-code-a9-insights-by-verse_r2_2026-12-07.md`).
 *
 * Dann 2026-12-07 22:05: one report for the whole song as sung. Every pass,
 * each with its own verse's words, is counted in one analysis; a flagged
 * moment in a later pass names its bar and its verse with the ratified tag
 * `markup.verseTag` ("%m · verse %v", « %m · couplet %v »).
 *
 * The chain, step 1:
 *   sung = renderScoreOf(readingScore), the score MELODY paginates;
 *   analysisScore = scoreInPerformanceOrder(sung.score).score, because a repeat
 *   round bars with one line of words, or none, stays drawn in `sung.score`
 *   (`render-score.ts`, `planFromRepeats` and `planStacked`).
 * On the `'notated'` path `sung.score` is `readingScore` itself
 * (`render-score.ts`, `notated`), so a one-verse song runs today's chain with
 * no branch.
 *
 * The vowel resolver routes by id alone (the pane calls it with `{ id }`): an
 * id carrying `~v<k>` resolves through place k's verse (`verseResolvers`),
 * except a bar MELODY draws from verse 1's channels (`mirroredIds`: a refrain, a
 * second ending of one line), which resolves through verse 1's, as every other id
 * does. A later verse's own placement outranks its resolver, as verse 1's does.
 *
 * Agrees with: `melody/melody-pages.ts` (the same render score, the same place
 * routing), `InsightsPane.svelte` (its one caller).
 */
import {
	analyzeScore,
	renderScoreOf,
	scoreInPerformanceOrder,
	sourceIdOf,
	versePlaceOf,
	type AnalyzedScore,
	type ParsedScore,
	type RenderScore,
	type VoiceProfileSnapshot,
	type VowelForEvent,
} from '@ilya/score-parser';
import { fillMarks } from '$lib/phrasing';
import { buildUnderlayResolvers, type UnderlayResolvers } from '$lib/score/vowel-resolver';
import { withPairedVowel, type DrawnUnderlay, type Pairing, type PairingMap } from '$lib/score/pairings';
import { mirroredIds } from '$lib/score/word-line';
import { verseResolvers } from './verse-resolvers';
import { sungSyllables, type SyllableOf } from './sung-syllables';
import { resolveAdvice } from './advice-resolver';
import { buildWatchList, type WatchList } from './watchlist';
import { t, type Language } from '$lib/i18n';
import type { LineData } from '$lib/types';

export interface SungReadingOptions {
	openSyllabification: boolean;
	transcribedLines?: readonly LineData[];
	pairings?: PairingMap;
	drawnUnderlay?: DrawnUnderlay;
}

export interface SungReading {
	/** The render score: the song in the order MELODY prints it. */
	render: RenderScore;
	/** `render.score`: where the chain reads the notated score today (watch list, bar lengths). */
	score: ParsedScore;
	/** The sung order of `score`, the one score every figure is counted over. */
	analysisScore: ParsedScore;
	/** Each event's vowel, routed by its id to its verse. */
	vowelResolver: VowelForEvent;
	/** The syllable that starts on a note, routed the same way: its Cyrillic, its IPA, and its word. */
	syllableOf: SyllableOf;
	/** Each syllable's IPA from the score's words, at its onset, routed the same way; `placedAt` outranks it where the singer placed a syllable. */
	ipaResolver: VowelForEvent;
	/** The syllable the singer placed on an event, or undefined. */
	placedAt: (id: string, pairings?: PairingMap) => Extract<Pairing, { kind: 'syllable' }> | undefined;
}

export function sungReading(readingScore: ParsedScore, o: SungReadingOptions): SungReading {
	const render = renderScoreOf(readingScore);
	const verse1 = buildUnderlayResolvers(readingScore, 1, {
		openSyllabification: o.openSyllabification,
		...(o.transcribedLines ? { transcribedLines: o.transcribedLines } : {}),
	});
	const first = withPairedVowel(verse1.vowel, o.pairings, o.drawnUnderlay);
	const places = new Map<number, UnderlayResolvers>();
	for (let place = 2; place <= render.verses.length; place++) {
		places.set(place, verseResolvers(readingScore, render.verses[place - 1], o.openSyllabification).resolvers);
	}
	const mirrored = mirroredIds(readingScore, render);
	const later = withPairedVowel(
		(ev: { id: string; own: () => string | undefined }) => ev.own(),
		o.pairings,
		o.drawnUnderlay,
	);
	const routed = (verse1Of: VowelForEvent, kind: 'vowel' | 'ipa'): VowelForEvent => (ev) => {
		const place = versePlaceOf(ev.id);
		if (place === undefined) return verse1Of(ev);
		const bare = { ...ev, id: sourceIdOf(ev.id) };
		if (mirrored.has(ev.id)) return verse1Of(bare);
		const own = places.get(place);
		if (!own) return verse1Of(bare);
		return kind === 'vowel' ? later({ id: ev.id, own: () => own.vowel(bare) }) : own.ipa(bare);
	};
	const analysisScore = scoreInPerformanceOrder(render.score).score;
	const syllableOf = sungSyllables(
		analysisScore,
		(ev) => {
			const place = versePlaceOf(ev.id);
			if (place === undefined) return { resolvers: verse1, ev };
			return { resolvers: (mirrored.has(ev.id) ? undefined : places.get(place)) ?? verse1, ev: { ...ev, id: sourceIdOf(ev.id) } };
		},
		o.pairings,
		o.drawnUnderlay,
	);
	return {
		render,
		score: render.score,
		analysisScore,
		vowelResolver: render.path === 'notated' ? first : routed(first, 'vowel'),
		syllableOf,
		ipaResolver: render.path === 'notated' ? verse1.ipa : routed(verse1.ipa, 'ipa'),
		placedAt: (id, pairings) => {
			const place = versePlaceOf(id);
			// The same route as the vowels: a later verse with words of its own reads its own placements, any other reads verse 1's.
			const p = pairings?.[place !== undefined && (mirrored.has(id) || !places.has(place)) ? sourceIdOf(id) : id];
			return p?.kind === 'syllable' ? p : undefined;
		},
	};
}

/**
 * The watch list over the sung score, step 2. Its first argument is `score`, not
 * the notated score: it joins every analysed id against that score's vocal line
 * (`watchlist.ts`, `if (!ev || !ev.pitch) continue;`), so a later pass's ids
 * would vanish there. Its verse stays 1: in the render score every pass's words
 * are numbered 1.
 */
export function sungWatchList(s: SungReading, analyzed: AnalyzedScore, profile: VoiceProfileSnapshot): WatchList {
	return buildWatchList(s.score, analyzed, 1, { analysisScore: s.analysisScore, profile, resolver: s.vowelResolver });
}

/**
 * Names a printed bar by its verse, step 3. `tag(bar, index)` returns `bar` as
 * given in place 1, and `markup.verseTag` filled with it and its place in a later
 * pass. `index` is the measure index of the sung score (`render.bars`).
 */
export interface VerseBars {
	place(index: number): number;
	tag(bar: string, index: number): string;
}

export function verseBars(render: RenderScore | null | undefined, language: Language): VerseBars {
	const place = (index: number) => render?.bars[index]?.place ?? 1;
	const template = t('markup.verseTag', language);
	return {
		place,
		tag: (bar, index) => {
			const k = place(index);
			return k > 1 ? fillMarks(template, { m: bar, v: k }) : bar;
		},
	};
}

/**
 * MELODY's watch list over the song as sung (freeze scope review, must-fix 5, 2026-12-14). MELODY's list
 * and box read verse 1 while INSIGHTS read every verse, and a singer reads that difference as a
 * contradiction. The list is now INSIGHTS' own (`sungWatchList`), and each entry in a later pass names
 * its bar by its verse, as INSIGHTS names it (`verseBars`, `markup.verseTag`).
 *
 * `verse1` is the analysis MELODY's pages draw from. A one-verse song's sung reading is the notated score
 * (`sungReading`, the `'notated'` path), so its analysis is `verse1` itself: no second pass, and the page
 * is byte for byte what it was.
 */
export interface MelodyWatch {
	sung: SungReading;
	analyzed: AnalyzedScore;
	watchList: WatchList;
}

export function melodyWatch(
	readingScore: ParsedScore,
	verse1: AnalyzedScore,
	o: SungReadingOptions,
	profile: VoiceProfileSnapshot,
	language: Language,
): MelodyWatch {
	const sung = sungReading(readingScore, o);
	const analyzed = sung.render.path === 'notated' ? verse1 : resolveAdvice(analyzeScore(sung.analysisScore, profile, sung.vowelResolver));
	const list = sungWatchList(sung, analyzed, profile);
	if (sung.render.path === 'notated') return { sung, analyzed, watchList: list };
	const { tag } = verseBars(sung.render, language);
	const measureOf = new Map(sung.score.vocalLine.map((ev) => [ev.id, ev.measureIndex]));
	const entries = list.entries.map((e) => {
		const k = measureOf.get(e.eventId);
		return k === undefined ? e : { ...e, bar: tag(e.bar, k) };
	});
	return { sung, analyzed, watchList: { ...list, entries } };
}

/** The key ruler's search score: the printed key's song as sung, every verse (must-fix 5). A one-verse song's is its performance order, as before. */
export function sungSearchScore(printedReading: ParsedScore): ParsedScore {
	return scoreInPerformanceOrder(renderScoreOf(printedReading).score).score;
}

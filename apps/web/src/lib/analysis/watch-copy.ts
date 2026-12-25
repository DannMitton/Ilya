/**
 * The watch list in words, in both languages (N.82, ruled 2026-09-28 15:04 to
 * 15:10). The copy is Dann's and closed (§A.150); `watchlist.ts` finds the entries
 * and this file says them.
 */
import { deBefore, fill } from '$lib/phrasing';
import { t, type Language } from '$lib/i18n';
import type { WatchEntry, WatchTransposition } from './watchlist';
import { keyName } from './key-name';

// ── Copy, in both languages (N.82, ruled 2026-09-28 15:04 to 15:10) ──
// Every word is in `i18n.ts` under `watch.*`; this section only chooses keys
// and fills them. The English is CLOSED (§A.150), with the advice redrafted
// as opener + action and IPA in square brackets (Dann, 2026-09-28).

/**
 * The openers the advice rotates through: Insights' `comment.opener.2` to `.4`.
 * Openers 1 ("You might try") and 5 ("Try") left the rotation 2026-09-30 under
 * "No 'try' in what Insights says to the singer" (Dann, 2026-09-29 22:51; Dayme, pp. 21 to 22; `docs/memory/OPEN.md` §N.168);
 * the box speaks in the same sentences as Insights.
 */
export const WATCH_OPENERS = [2, 3, 4] as const;

export type WatchOpener = (typeof WATCH_OPENERS)[number];

/** "to E flat major or D flat major", or "down a major third or a perfect fourth". */
function transpositionPhrase(tr: WatchTransposition, language: Language): string {
	if (tr.keys) {
		const [a, b] = tr.keys.map((k) => keyName(k, language));
		return fill(t(b === undefined ? 'watch.keyPhrase.one' : 'watch.keyPhrase.two', language), { a, b: b ?? '' });
	}
	const dir = (n: number) => t(n < 0 ? 'watch.direction.down' : 'watch.direction.up', language);
	const [a, b] = tr.semitones.map((n) => t(`watch.interval.${Math.abs(n)}`, language));
	const [sa, sb] = tr.semitones;
	if (b === undefined) return fill(t('watch.intervalPhrase.one', language), { direction: dir(sa), a });
	// One shared direction is said once; mixed directions each name their own.
	if (Math.sign(sa) === Math.sign(sb)) return fill(t('watch.intervalPhrase.shared', language), { direction: dir(sa), a, b });
	return fill(t('watch.intervalPhrase.mixed', language), { dirA: dir(sa), a, dirB: dir(sb), b });
}

/** The advice sentence: an opener filled with the action, then a period. */
function adviceSentence(entry: WatchEntry, opener: WatchOpener, language: Language): string {
	if (!entry.advice) return '';
	const action = fill(t(`watch.advice.${entry.advice.action}`, language), {
		vowel: entry.vowel,
		target: entry.advice.target ?? ''
	});
	return `${fill(t(`comment.opener.${opener}`, language), { action, de: deBefore(action) })}.`;
}

/**
 * The word as the score prints it, less the punctuation the engraver set
 * against it: `collectScoreWords` keeps the raw cell, comma and all, so
 * « разлуки, » reads « разлуки ». The same strip as Insights' `wordOf`
 * (`InsightsPane.svelte`), so the two documents quote a word alike.
 */
function bareWord(word: string | undefined): string {
	return (word ?? '').replace(/^[\p{P}\s]+|[\p{P}\s]+$/gu, '');
}

/**
 * The rendered line for an entry, leading with the bar (§7.5). Uses the most
 * severe kind's template; the stacking count still lifts the entry in the sort.
 * A note that carries several kinds is named once by its hardest. `opener`
 * leads the advice, when the entry carries one; `watchBandLines` rotates it.
 */
export function watchEntryLine(entry: WatchEntry, language: Language, opener: WatchOpener = 2): string {
	const vars = { bar: entry.bar, vowel: `[${entry.vowel}]`, word: bareWord(entry.word) };
	const line = (key: string, extra: Record<string, string> = {}) =>
		fill(t(`watch.line.${key}`, language), { ...vars, ...extra });
	const withAdvice = (text: string) => {
		const advice = adviceSentence(entry, opener, language);
		return advice ? `${text} ${advice}` : text;
	};
	switch (entry.kinds[0]) {
		case 'range': {
			// CLOSED §A.150: name the fact, then offer a transposition when the
			// module found one, else the fact alone.
			const side = entry.rangeDirection === 'below' ? 'rangeBelow' : 'rangeAbove';
			return entry.transposition
				? line(`${side}Transpose`, { phrase: transpositionPhrase(entry.transposition, language) })
				: line(side);
		}
		case 'crossing': // CLOSED §A.150 (the whoop); advice APPENDS when present (§A.168, ruling B)
			return withAdvice(line('crossing'));
		case 'cover': // CLOSED (Dann, 2026-07-22): the [o] cover and the tracking hazard share a line
		case 'tracking':
			return withAdvice(line('tighten'));
		case 'turnover': // CLOSED (Dann, 2026-07-22): the turned-side risk is spreading or pressing (§A.190)
			return withAdvice(line('turnover'));
		case 'passaggio': // APPROVED §7.5
			return line(entry.word ? 'passaggioWord' : 'passaggio');
		case 'timbre': { // APPROVED §7.5
			const dir = entry.timbreDirection === 'close-to-open' ? 'timbreCloseToOpen' : 'timbreOpenToClose';
			return line(entry.word ? `${dir}Word` : dir);
		}
		case 'sustain': // CLOSED §A.150 ("pitch of turning"; "sustain", never "held")
			return line('sustain');
	}
}

/**
 * Every line on the band, in order. The advice openers rotate so no two advice
 * sentences on the page share one, as Insights' page rule does
 * (`insights/comment-text.ts`, `rotate`); the band sits on one page, so the
 * rotation runs down the whole list. DESK DEFAULT: it starts at opener 2, and
 * a fourth advice line repeats the first, since the pool holds three
 * (`WATCH_OPENERS`).
 *
 * NO DUPLICATE LINE (Dann's look, 2026-09-28): two entries that would print
 * the same sentence for the same bar are one, the first (hardest) kept. The
 * line leads with its bar, so "same sentence, same bar" is "same text". It is
 * compared at opener 2, before the rotation, since otherwise two identical
 * findings would differ only by their opener and both print.
 */
export function watchBandLines(entries: readonly WatchEntry[], language: Language): string[] {
	const seen = new Set<string>();
	const unique = entries.filter((e) => {
		const key = watchEntryLine(e, language, 2);
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
	let k = 0;
	return unique.map((e) => watchEntryLine(e, language, e.advice ? WATCH_OPENERS[k++ % WATCH_OPENERS.length] : 2));
}

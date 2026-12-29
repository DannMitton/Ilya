/**
 * WHERE A FINDING ABOUT ONE NOTE SITS, IN WORDS: the beat in a metre *Ilya* counts surely (`beat-place.ts`), the word being
 * sung in any other (`word-place.ts`), and the bar alone where neither is known. WHERE is RULED (Dann 2026-12-29 03:00 UTC);
 * the wording in `i18n.ts` (`insights.event.lead.*`, `insights.place.*`, `insights.tag.*`) is RULED (Dann 2026-12-29 18:20 UTC; the French decided by Claude, as Dann asked at 18:18).
 */
import { fill } from '$lib/phrasing';
import { t, type Language } from '$lib/i18n';
import type { SungReading } from '$lib/analysis/sung-reading';
import type { LineSyllable } from '$lib/analysis/sung-line';
import { beatPlacer, type BeatPlace } from './beat-place';
import { wordPlacer, type Named, type WordPlace } from './word-place';

export type NotePlace = { beat: BeatPlace } | { word: WordPlace };
export type PlaceOf = (eventId: string) => NotePlace | null;

/** The place of each note of the song as sung: the beat first, then the word. `line` is the song's syllables (`sungLine`). */
export function placesOf(sung: SungReading | null, line: readonly LineSyllable[]): PlaceOf {
	if (!sung) return () => null;
	const beatOf = beatPlacer(sung.score);
	const wordOf = wordPlacer(sung.analysisScore, line, sung.syllableOf);
	return (id) => {
		const beat = beatOf(id);
		if (beat) return { beat };
		const word = wordOf(id);
		return word && { word };
	};
}

/** Written out, as a sentence reads them; French in the masculine, for « temps » and for a word named by itself. */
const ORDINALS: Record<Language, readonly string[]> = {
	en: ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'],
	fr: ['premier', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième', 'dixième'],
};
const ordinal = (n: number, language: Language): string => ORDINALS[language][n - 1] ?? String(n);
const beatBlanks = (b: BeatPlace, language: Language) => ({ beat: b.beat, ordinal: ordinal(b.beat, language) });

/** “свет”, the second “свет”, the “ли” of “глядели”. */
function wordText(w: WordPlace, language: Language): string {
	const one = (key: string, n: Named, more: Record<string, string> = {}) =>
		fill(t(`insights.place.${key}${n.nth ? '.nth' : ''}`, language), { text: n.text, nth: n.nth ? ordinal(n.nth, language) : '', ...more });
	return w.syllable ? one('syllable', w.syllable, { of: one('of', w.word) }) : one('word', w.word);
}

/** « de « свет » », « du « ли » de « глядели » »: French joins « de » to the article. */
const ofPlace = (w: WordPlace): string => `de ${wordText(w, 'fr')}`.replace(/^de le /, 'du ');

/** "On beat 3 of bar 15," or "On “свет” in bar 15,". */
export function placeLead(p: NotePlace, bar: string, language: Language): string {
	if ('beat' in p) return fill(t(`insights.event.lead.beat.${p.beat.on ? 'on' : 'after'}`, language), { bars: bar, ...beatBlanks(p.beat, language) });
	return fill(t('insights.event.lead.word', language), { bars: bar, place: wordText(p.word, language) });
}

/** The whole sentence for one leap, named where it lands. A leap to a later note of a melisma stays within its syllable. */
export function leapLead(p: NotePlace, bar: string, language: Language): string {
	if ('beat' in p) return fill(t(`insights.event.leap.lead.beat.${p.beat.on ? 'on' : 'after'}`, language), { bars: bar, ...beatBlanks(p.beat, language) });
	return fill(t(`insights.event.leap.lead.${p.word.starts ? 'word' : 'within'}`, language), { bars: bar, place: wordText(p.word, language), of: language === 'fr' ? ofPlace(p.word) : '' });
}

/** The place in an observation's small heading, between its bar and its pitch: "beat 3", or the word; '' where neither is known. */
export function placeTag(p: NotePlace | null, language: Language): string {
	if (!p) return '';
	if ('beat' in p) return fill(t(`insights.tag.beat.${p.beat.on ? 'on' : 'after'}`, language), { beat: p.beat.beat });
	return p.word.word.text;
}

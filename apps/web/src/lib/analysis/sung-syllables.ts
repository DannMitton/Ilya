/**
 * The song's syllables as sung, in order, each with its IPA, its word, and whether a break follows it: what `insights/clusters.ts` reads. It
 * follows the same routing as the vowels (`sung-reading.ts`): a syllable the singer placed reads from the poem, any other from the score.
 *
 * A BREAK is a rest, a breath mark or caesura, punctuation at the end of a word, or, for placed syllables, the end of a line of the poem.
 * A score's own words carry no line ends, so there only the first three speak. A note with no syllable carries the one before it on (melisma)
 * and breaks nothing. A lyric with no vowel of its own («в») rides on the next word's IPA, and here its letters join that word's name.
 */
import type { ParsedScore, VocalLineEvent } from '@ilya/score-parser';
import type { DrawnUnderlay, PairingMap } from '$lib/score/pairings';
import type { SungReading } from './sung-reading';

/** One sung syllable, in the order of the song. */
export interface SungSyllable {
	eventId: string;
	measureIndex: number;
	order: number;
	/** The syllable's IPA as printed, or null where *Ilya* has none. */
	ipa: string | null;
	/** The word it belongs to, as printed, with no punctuation; the same object for every syllable of one word. */
	word: { text: string };
	/** A break follows this syllable (punctuation, a rest, the end of a line, a breath). */
	breakAfter: boolean;
}

const HAS_VOWEL = /[аеёиоуыэюяѣіѵ]/iu;
/** Punctuation that ends the string of sound. A hyphen inside a word does not; a dash does. */
const STOPS = /[.,;:!?…–—()«»„“”"]/u;
const EDGES = /^[^\p{L}]+|[^\p{L}]+$/gu;
const letters = (text: string) => text.replace(EDGES, '');

export function sungSyllables(sung: SungReading, pairings?: PairingMap, drawn?: DrawnUnderlay): SungSyllable[] {
	const score: ParsedScore = sung.analysisScore;
	const out: SungSyllable[] = [];
	let word: { text: string } | null = null;
	let wordKey: string | null = null;
	let line: number | null = null;
	let lead = '';
	const endString = () => {
		if (out.length) out[out.length - 1].breakAfter = true;
	};
	const add = (ev: VocalLineEvent, order: number, ipa: string | null, text: string, opens: boolean) => {
		if (opens || !word) word = { text: lead };
		lead = '';
		word.text += letters(text);
		out.push({ eventId: ev.id, measureIndex: ev.measureIndex, order, ipa, word, breakAfter: STOPS.test(text) });
	};
	score.vocalLine.forEach((ev, order) => {
		if (ev.type === 'rest') return endString();
		const placed = sung.placedAt(ev.id, pairings);
		if (placed) {
			const d = drawn?.[ev.id];
			const key = `${placed.origin.lineIndex}-${placed.origin.wordIndex}`;
			if (line !== null && line !== placed.origin.lineIndex) endString();
			line = placed.origin.lineIndex;
			add(ev, order, (d ? d.ipa : placed.ipa) || null, d ? d.cyrillic : placed.cyrillic, key !== wordKey);
			wordKey = key;
		} else if (ev.syllable) {
			const { text, type } = ev.syllable;
			const opens = type === 'whole' || type === 'start' || wordKey !== null;
			wordKey = null;
			const ipa = sung.ipaResolver(ev);
			if (ipa === undefined && !HAS_VOWEL.test(text) && letters(text)) {
				if (opens) lead += `${letters(text)} `;
				if (STOPS.test(text)) endString();
			} else add(ev, order, ipa ?? null, text, opens);
		}
		if (ev.articulations?.some((a) => a === 'breath-mark' || a === 'caesura')) endString();
	});
	return out;
}

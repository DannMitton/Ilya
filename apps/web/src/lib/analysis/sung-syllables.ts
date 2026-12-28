/**
 * WHAT IS SUNG ON EACH NOTE: its Cyrillic, its IPA, and the word it belongs to, as MELODY prints them.
 *
 * INSIGHTS reads vowels through `sung-reading.ts`. Two of its lines read more: the consonant that starts a note, and
 * where the stress falls in the word (`insights/voice-lines.ts`). This gives them both, over the song in performance order.
 *
 * THE SINGER'S OWN PLACEMENT OUTRANKS THE SCORE, as it does for the vowel (`withPairedVowel`): a syllable placed by hand
 * is read as drawn, and a note marked blank or carried on starts no syllable. A syllable whose IPA Ilya withholds is absent.
 *
 * Agrees with: `analysis/sung-reading.ts`, its one caller, which routes each id to its verse.
 */
import type { ParsedScore, VocalLineEvent } from '@ilya/score-parser';
import type { DrawnUnderlay, PairingMap } from '$lib/score/pairings';
import type { UnderlayResolvers } from '$lib/score/vowel-resolver';

export interface SungSyllable {
	ipa: string;
	cyrillic: string;
	/** Which word it belongs to: equal for the syllables of one word. */
	word: string;
}

/** The syllable that starts on a note, by event id. */
export type SyllableOf = (eventId: string) => SungSyllable | undefined;

export function sungSyllables(
	score: ParsedScore,
	/** The resolvers of the verse an event sings, and the event as that verse's score holds it. */
	route: (ev: VocalLineEvent) => { resolvers: UnderlayResolvers; ev: VocalLineEvent },
	pairings?: PairingMap,
	drawn?: DrawnUnderlay,
): SyllableOf {
	const out = new Map<string, SungSyllable>();
	let words = 0;
	for (const ev of score.vocalLine) {
		const own = ev.syllable;
		if (own?.type === 'start' || own?.type === 'whole') words++;
		const placed = pairings?.[ev.id];
		if (placed) {
			out.delete(ev.id);
			if (placed.kind === 'syllable') out.set(ev.id, { ipa: drawn?.[ev.id]?.ipa ?? placed.ipa, cyrillic: placed.cyrillic, word: `p${placed.origin.lineIndex}-${placed.origin.wordIndex}` });
			continue;
		}
		if (!own) continue;
		const at = route(ev);
		const ipa = at.resolvers.ipa(at.ev);
		if (ipa) out.set(ev.id, { ipa, cyrillic: at.resolvers.cyrillic?.(at.ev) ?? own.text, word: `s${words}` });
	}
	return (id) => out.get(id);
}

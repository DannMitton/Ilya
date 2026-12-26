/**
 * What MELODY prints under the notes: one reading of a verse's words, for verse 1 and every later verse alike, and verse 1's five channels made
 * from it. The renderer and the Loupe draw the channels; nothing here draws.
 */
import type { ParsedScore, UnderlayChannels } from '@ilya/score-parser';
import { applyNotationPreferences, type NotationPreferences } from '@ilya/phonology';
import { applyBlank } from '$lib/score/shift-lyrics';
import { drawnAcutedCyrillic, pairedCyrillic, pairedSyllableType, stressAcutedCyrillic } from '$lib/score/drawn-underlay';
import { melismaIds } from '$lib/score/melisma-runs';
import { wordLine } from '$lib/score/word-line';
import type { DrawnUnderlay, PairingMap } from '$lib/score/pairings';
import type { UnderlayResolvers } from '$lib/score/vowel-resolver';
import type { LineData } from '$lib/types';

/** The placements, every verse's, with what each draws, and the notes that draw nothing. */
export interface PlacedWords {
	notationPrefs: NotationPreferences;
	pairings?: PairingMap;
	drawnUnderlay?: DrawnUnderlay;
	blankUnderlay?: ReadonlySet<string>;
}

export interface VerseWords {
	/** The IPA line, each syllable in the singer's own notation, so that the score agrees with TEXT. */
	ipa: Record<string, string>;
	/** The modern spelling of a word the score spells the old way (QUEUE row 25). */
	cyr: Record<string, string>;
	/** The onsets the resolver declined to transcribe (N.10b; Dann's ruling of 7 August, E.29 §5.1). */
	withheld: Set<string>;
}

/**
 * One verse's words by the page's ids. The singer's placed syllable outranks the reading, its withholding included (N.55b R7), and prints as it is
 * drawn (N.159). A note that draws nothing (N.111, and a melisma, N.113) has no IPA and no withheld sign: a sustained vowel has no onset to transcribe.
 * Every string is Ilya's own: where the engine resolves no syllable, the note is absent here.
 */
export function verseWords(view: ParsedScore, resolvers: UnderlayResolvers, placedWords: PlacedWords, idOf: (id: string) => string = (id) => id): VerseWords {
	const { notationPrefs, pairings, drawnUnderlay, blankUnderlay } = placedWords;
	const out: VerseWords = { ipa: {}, cyr: {}, withheld: new Set() };
	for (const ev of view.vocalLine) {
		const id = idOf(ev.id);
		const pairing = pairings?.[id];
		const placed = pairing?.kind === 'syllable' ? pairing : undefined;
		if (!placed && blankUnderlay?.has(id)) continue;
		const ipa = placed ? (drawnUnderlay?.[id]?.ipa ?? placed.ipa) : resolvers.ipa(ev);
		if (ipa) out.ipa[id] = applyNotationPreferences(ipa, notationPrefs, true);
		const modern = placed?.cyrillic ? undefined : resolvers.cyrillic?.(ev);
		if (modern !== undefined) out.cyr[id] = modern;
		if (!placed && resolvers.withheld(ev)) out.withheld.add(id);
	}
	return out;
}

const orNothing = <T extends object>(record: T): T | undefined => (Object.keys(record).length > 0 ? record : undefined);

/** Verse 1's five channels. The placements of every verse are in the Cyrillic, the syllable types, and the melismas, under their own ids. */
export function verseOneChannels(
	score: ParsedScore,
	resolvers: UnderlayResolvers,
	o: PlacedWords & { showStressDiacritics: boolean; transcribedLines?: readonly LineData[] },
): UnderlayChannels {
	const { pairings, drawnUnderlay, blankUnderlay, transcribedLines } = o;
	const { ipa, cyr: modern, withheld } = verseWords(score, resolvers, o);
	// An empty string, and not an omission: the renderer reads an absent note's vowel from the analysis, and would print it over a bare cell.
	applyBlank(ipa, blankUnderlay);
	const cyr = orNothing({ ...modern, ...pairedCyrillic(pairings, blankUnderlay) });
	return {
		ipaPreview: orNothing(ipa),
		withheldIpa: withheld.size > 0 ? withheld : undefined,
		// N.159: where the drawing step ran, it has already found each seat's word.
		cyrPreview: !cyr || !o.showStressDiacritics ? cyr : drawnUnderlay ? drawnAcutedCyrillic(cyr, drawnUnderlay) : stressAcutedCyrillic(cyr, pairings, transcribedLines),
		// N.113b item 3: the word division of the words the page draws, so a syllable that ends a word never wears the file's `start`.
		sylTypePreview: pairedSyllableType(pairings, wordLine(score).vocalLine.map((ev) => ev.id)),
		// N.113: not `blankUnderlay`. Both draw nothing on a note, and only this one carries the syllable before it across.
		melismaPreview: [melismaIds(pairings ?? {})].find((ids) => ids.size > 0),
	};
}

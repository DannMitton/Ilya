/**
 * One verse's view of a score and its underlay resolvers (A9, brief r2 step 4).
 *
 * The part MELODY and INSIGHTS both need for a later verse: the score as that
 * verse sings it (`verseView`, its words renumbered to 1) and the resolvers
 * built over that view as verse 1's are built over the notated score. The
 * singer's placements outrank them at each caller (strophic lane B, `score/word-line.ts`). The analysis is not shared: MELODY runs one per later verse
 * (`melody-pages.ts`, `laterVerse`), INSIGHTS runs one over the whole sung
 * score (`analysis/sung-reading.ts`).
 *
 * Agrees with: `melody/melody-pages.ts` and `analysis/sung-reading.ts`, its
 * two callers.
 */
import { verseView, type ParsedScore } from '@ilya/score-parser';
import { buildUnderlayResolvers, type UnderlayResolvers } from '$lib/score/vowel-resolver';

export interface VerseResolvers {
	/** The score with verse `lyricNumber`'s words, renumbered to 1. Event ids are the notated ones. */
	view: ParsedScore;
	resolvers: UnderlayResolvers;
}

export function verseResolvers(score: ParsedScore, lyricNumber: number, openSyllabification: boolean): VerseResolvers {
	const view = verseView(score, lyricNumber);
	return { view, resolvers: buildUnderlayResolvers(view, 1, { openSyllabification }) };
}

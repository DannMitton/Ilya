/**
 * Row 163: which line stands under Input's view pair.
 *
 * `intake.view.landedLyrics` ("Add the whole published poem here") points at the Poem field, so it shows only while
 * Poem is the view, Poem is empty, and Lyrics holds the score's words (Dann 2026-10-30 14:46: save the singer from
 * wondering why Lyrics is full while Poem is empty). It no longer depends on a file having just been dropped, so a song
 * reopened later shows it too. Under Lyrics the line is `lyricsLine`, never the Poem's. DESK DEFAULT, reversible.
 * `landedPoem` still follows a page that read as a poem, in whichever view is showing. `landedBoth` follows a score that has its poem
 * printed too, where that file filled both fields (row 112; Dann 2026-12-25).
 *
 * POEM LIBRARY, BUILD 1 (2026-11-03, walk items 3 and 6): where the poem on the song is one Ilya filled from its
 * library and the singer has answered the card, Poem's line is the quiet line naming where it came from
 * (`libraryPoem`: kept as it was), or the based-on line (`libraryPoemEdited`: she has changed it, and the source still
 * shows, since attribution is never dropped silently). POEM ONLY: under LYRICS `lyricsLine` stands.
 * `library` is null while the card is unanswered (the card says it), where the song's poem is her own, and where the
 * library has no entry for the stored work (the file is not loaded, or a later library dropped it): then `poemLine` stands.
 *
 * `poemLine` tells the poem's words from the sung ones, so it shows only where POEM and LYRICS both hold words, and
 * otherwise Poem has no line (Dann 2026-12-29 18:11 UTC).
 */
import type { InputView, Landing } from './input-views.svelte';
import { fill } from '$lib/phrasing';

/** What the singer has done with a library poem: kept it as it was, or edited it. */
export type LibraryLine = 'kept' | 'edited' | null;

export function introLine(view: InputView, landed: Landing | null, scoreWords: boolean, poemText: string, lyricsText: string, library: LibraryLine = null): string | null {
	if (view === 'poem' && scoreWords && poemText.trim() === '') return 'intake.view.landedLyrics';
	if (view === 'poem' && library) return library === 'kept' ? 'intake.view.libraryPoem' : 'intake.view.libraryPoemEdited';
	if (landed === 'both') return 'intake.view.landedBoth';
	if (landed === 'poem') return 'intake.view.landedPoem';
	if (view === 'lyrics') return 'intake.view.lyricsLine';
	return poemText.trim() && lyricsText.trim() ? 'intake.view.poemLine' : null;
}

/** Which of the two library lines the stored source asks for, once the library has the entry; null otherwise. */
export function libraryLineOf(source: { answered: boolean; edited: boolean } | null, resolved: boolean): LibraryLine {
	if (!source || !resolved || !source.answered) return null;
	return source.edited ? 'edited' : 'kept';
}

/** The poem's details, as the data prints them. */
export interface LibraryNaming {
	author: string;
	title: string;
	site: string;
}

/** Fill `{author}`, `{title}`, and `{site}` in a library line. The data's words go in as they are; nothing is derived. */
export function fillLibraryLine(template: string, naming: LibraryNaming): string {
	return fill(template, { author: naming.author, title: naming.title, site: naming.site });
}

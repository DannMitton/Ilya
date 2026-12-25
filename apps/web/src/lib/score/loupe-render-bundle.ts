/**
 * What the Loupe needs to render one measure from the same inputs as the page: the fields `paginateScore` was given, the `clef` it chose for the
 * whole score, which a single measure could not choose again, and the `spacing` the page was engraved at.
 *
 * The pane builds it when a page has just been drawn, outside any reactive tracking, so it is a snapshot of that drawing.
 */
import { renderScoreOf, verseView, type AnalyzedScore, type ParsedScore, type PreparedSmuflFont, type RenderClef, type UnderlayChannels } from '@ilya/score-parser';
import { channelsOfPlace } from './word-line';

export interface LoupeRenderBundle {
	readingScore: ParsedScore;
	analyzed: AnalyzedScore;
	clef: RenderClef;
	spacing: { lineGap: number; pxPerWhole: number; minGap: number; leftMargin: number };
	font: PreparedSmuflFont | undefined;
	fontFamily: string | undefined;
	/** The page's own words, readings, and melismas, the object `paginateScore` was handed. */
	channels: UnderlayChannels;
	/** The verse the singer tapped, by its printed place, where `bundleForVerse` made this for a later one. */
	place?: number;
	/** The channels and the analysis the pages were drawn from, a later verse's under its derived ids (`melody-pages.ts`). */
	pages?: { channels: UnderlayChannels; analyzed: AnalyzedScore };
}

/**
 * The bundle as one written-out verse sings it: the notated bar with that verse's words, transcription, and marks. `render-seam.ts` hides a later
 * verse's system on the page from every search by note, and the Loupe does not need it: it renders its bar from this. The bundle itself for
 * verse 1, and for a song whose verses are not written out.
 */
export function bundleForVerse(bundle: LoupeRenderBundle | null, place: number): LoupeRenderBundle | null {
	if (!bundle?.pages || place <= 1) return bundle;
	const verse = renderScoreOf(bundle.readingScore).verses[place - 1];
	if (verse === undefined) return bundle;
	const { channels, events } = channelsOfPlace(bundle.pages.channels, bundle.pages.analyzed.events, place);
	return { ...bundle, place, readingScore: verseView(bundle.readingScore, verse), analyzed: { ...bundle.analyzed, events }, channels };
}

/**
 * N.153 stage 2. What the loupe needs to render one measure from the same
 * inputs the page rendered from, handed to it as data instead of read back out
 * of the page's SVG.
 *
 * The pane assembles this inside its untracked page-rebuilt report, so it is a
 * snapshot of the render that just landed and adds no reactive dependency. The
 * fields are the ones `paginateScore` was given, plus `clef`, which
 * `paginateScore` resolves once for the whole score (`chooseClef(readingScore)`)
 * and which a slice must be handed rather than re-derive.
 *
 * N.153 stage 3a adds `spacing`, the four engraving values the page rendered
 * at, so the loupe's render of a system is the page's own drawing of it.
 */
import { renderScoreOf, verseView, type AnalyzedScore, type ParsedScore, type PreparedSmuflFont, type RenderClef } from '@ilya/score-parser';
import { channelsOfPlace, type Channels } from './word-line';

export interface LoupeRenderBundle {
	readingScore: ParsedScore;
	analyzed: AnalyzedScore;
	clef: RenderClef;
	spacing: { lineGap: number; pxPerWhole: number; minGap: number; leftMargin: number };
	font: PreparedSmuflFont | undefined;
	fontFamily: string | undefined;
	ipaPreview: Record<string, string> | undefined;
	withheldIpa: ReadonlySet<string> | undefined;
	cyrPreview: Record<string, string> | undefined;
	sylTypePreview: Record<string, 'whole' | 'start' | 'middle' | 'end'> | undefined;
	melismaPreview: ReadonlySet<string> | undefined;
	/** The verse the singer tapped, by its printed place, where `bundleForVerse` made this for a later one. */
	place?: number;
	/** The channels and the analysis the pages were drawn from, a later verse's under its derived ids (`melody-pages.ts`). */
	pages?: { channels: Channels; analyzed: AnalyzedScore };
}

/**
 * The bundle as one written-out verse sings it (strophic lane B): the notated bar with that verse's words, transcription, and marks. A
 * later verse's page system is not the Loupe's to read (`render-seam.ts` hides it from every lookup by note id), and it does not need to be:
 * the Loupe renders its bar from this. The bundle itself for verse 1, and for a song whose verses are not written out.
 */
export function bundleForVerse(bundle: LoupeRenderBundle | null, place: number): LoupeRenderBundle | null {
	if (!bundle?.pages || place <= 1) return bundle;
	const verse = renderScoreOf(bundle.readingScore).verses[place - 1];
	if (verse === undefined) return bundle;
	const { ipaPreview, withheldIpa, cyrPreview, sylTypePreview, melismaPreview, events } = channelsOfPlace({ ...bundle.pages.channels, events: bundle.pages.analyzed.events }, place);
	return { ...bundle, place, readingScore: verseView(bundle.readingScore, verse), analyzed: { ...bundle.analyzed, events: events ?? {} }, ipaPreview, withheldIpa, cyrPreview, sylTypePreview, melismaPreview };
}

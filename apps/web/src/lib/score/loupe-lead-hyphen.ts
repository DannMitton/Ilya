/**
 * The hyphen that a bar's first syllable owes to the rest of its word in the bar before.
 *
 * The renderer draws a hyphen between consecutive syllables of one word. The Loupe renders one bar alone, so a bar that opens in the middle of
 * a word would have none, and «бя» of «тебя» would read as a word of its own.
 *
 * The mark is added to the drawing the renderer returned, with the renderer's own constants and width estimate: the mirror of the hyphen at
 * the end of a line, centred to the left of the syllable. The drawing's box does not change. Only the Cyrillic row takes it: Ilya's IPA has
 * no hyphens (Dann 2026-12-01).
 */
import { CYR_FONT_SIZE, HYPHEN_HALF, LINE_END_HYPHEN_OFFSET_PX, estimateCyrillicWidthPx, hyphenMark, staffDrawing, type StaffDrawing } from '@ilya/score-parser';
import type { LoupeRenderBundle } from '$lib/score/loupe-render-bundle';


/**
 * The first underlay entry of measure `m` that carries Cyrillic, read as the
 * renderer reads it: a melisma continuation is silent, the singer's pairing
 * outranks the file's text, and the word position takes the same override
 * (`bundle.channels.sylTypePreview` over the file's own type). Null where the bar sings
 * nothing.
 */
export function firstSungSyllable(bundle: LoupeRenderBundle, m: number): { id: string; cyr: string; type: string | undefined } | null {
	for (const ev of bundle.readingScore.vocalLine) {
		if (ev.measureIndex !== m) continue;
		const cyr = bundle.channels.melismaPreview?.has(ev.id) === true ? '' : (bundle.channels.cyrPreview?.[ev.id] ?? ev.syllable?.text ?? '');
		if (cyr) return { id: ev.id, cyr, type: bundle.channels.sylTypePreview?.[ev.id] ?? ev.syllable?.type };
	}
	return null;
}

/**
 * `drawn` with one `<line data-hyphen>` added before the syllable of its first
 * Cyrillic text, where that syllable continues a word (`middle` or `end`).
 * Returned unchanged for `whole`, `start`, no syllable, or a drawing whose first
 * Cyrillic text is not the syllable the score says it is.
 *
 * Where the room to the left is tighter than the mark, the mark is held at
 * `x1 = 0` so it never leaves the drawing; it then sits nearer the ink.
 */
export function withLeadingHyphen(drawn: StaffDrawing, bundle: LoupeRenderBundle, m: number): StaffDrawing {
	const first = firstSungSyllable(bundle, m);
	const word = drawn.firstWord;
	if (!first || !word || (first.type !== 'middle' && first.type !== 'end') || word.text !== first.cyr) return drawn;
	const left = word.align === 'start' ? word.x : word.x - estimateCyrillicWidthPx(first.cyr, CYR_FONT_SIZE) / 2;
	const hx = Math.max(left - LINE_END_HYPHEN_OFFSET_PX, HYPHEN_HALF);
	return staffDrawing({ ...drawn, body: drawn.body + hyphenMark(hx, word.y, first.id) });
}

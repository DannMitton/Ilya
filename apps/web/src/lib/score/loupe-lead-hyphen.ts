/**
 * A1/A3: the Loupe's one bar draws the hyphen its first syllable owes the word's
 * first half, which lives in the bar before and so outside this slice.
 *
 * WHY IT IS ABSENT. The page draws a hyphen between consecutive syllables of one
 * word (`staff-renderer.ts`, "Hyphens: between consecutive syllables"), and in a
 * full system a word's left-hand neighbour is in the same slice. The Loupe
 * renders one measure alone, so its first underlay entry can be `middle` or
 * `end` with no entry before it, and nothing marks that the syllable is not a
 * word of its own: «бя» for «тебя», read by a singer who does not know better.
 *
 * THE MARK IS DRAWN HERE, on the string the renderer returned, so no line of
 * `staff-renderer.ts` changes and the page's path is never touched. It uses the
 * renderer's own constants and its own width estimate, so it is the mirror of
 * N.155's line-end hyphen: centred `LINE_END_HYPHEN_OFFSET_PX` to the LEFT of
 * the syllable's ink instead of to the right.
 *
 * CYRILLIC ROW ONLY. The IPA row carries no hyphen anywhere in Ilya (Dann,
 * 2026-12-01 02:40: "We fdon't use hyphens in IPA").
 *
 * The string's `viewBox` is never touched: the mark is one more child.
 */
import { CYR_FONT_SIZE, HYPHEN_HALF, LINE_END_HYPHEN_OFFSET_PX, estimateCyrillicWidthPx } from '@ilya/score-parser';
import type { LoupeRenderBundle } from '$lib/score/loupe-render-bundle';

/** The renderer's hyphen stroke (`staff-renderer.ts`, every `data-hyphen` line). */
const HYPHEN_STROKE = '#1a1612';
/** The renderer's hyphen height, above the Cyrillic baseline (`hyphenY = cyrY - 4`). */
const HYPHEN_RAISE_PX = 4;

const unesc = (s: string): string => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const round2 = (n: number): number => Math.round(n * 100) / 100;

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
 * `svg` with one `<line data-hyphen>` added before the syllable of its first
 * Cyrillic text, where that syllable continues a word (`middle` or `end`).
 * Returned unchanged for `whole`, `start`, no syllable, or a string whose first
 * Cyrillic text is not the syllable the score says it is.
 *
 * Where the room to the left is tighter than the mark, the mark is held at
 * `x1 = 0` so it never leaves the drawing; it then sits nearer the ink.
 */
export function withLeadingHyphen(svg: string, bundle: LoupeRenderBundle, m: number): string {
	const first = firstSungSyllable(bundle, m);
	if (!first || (first.type !== 'middle' && first.type !== 'end')) return svg;
	const re = new RegExp(`<text x="(-?[\\d.]+)" y="(-?[\\d.]+)" text-anchor="(start|middle)" font-size="${CYR_FONT_SIZE}"[^>]*>([^<]*)</text>`);
	const t = re.exec(svg);
	if (!t || unesc(t[4]) !== first.cyr) return svg;
	const x = Number(t[1]);
	const y = Number(t[2]);
	const left = t[3] === 'start' ? x : x - estimateCyrillicWidthPx(first.cyr, CYR_FONT_SIZE) / 2;
	const hx = Math.max(left - LINE_END_HYPHEN_OFFSET_PX, HYPHEN_HALF);
	const hy = y - HYPHEN_RAISE_PX;
	const line = `<line x1="${round2(hx - HYPHEN_HALF)}" y1="${hy}" x2="${round2(hx + HYPHEN_HALF)}" y2="${hy}" stroke="${HYPHEN_STROKE}" stroke-width="1" data-hyphen="${first.id.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"/>`;
	const close = svg.lastIndexOf('</svg>');
	return close < 0 ? svg : svg.slice(0, close) + line + svg.slice(close);
}

/**
 * The two lines of words under the notes: their type, their baselines, the hyphen, and the mark for a syllable that Ilya
 * declined to transcribe. The spacing (`staff-columns.ts`) and the drawing (`draw-underlay.ts`) both read these.
 */

import { TURNING_COLOUR } from './ink';
import type { VocalLineEvent } from './types';
import type { StaffRenderOptions } from './staff-options';
import { wordUnder } from './underlay-channels';
import { splitBreak, underlayHalves } from './break-mark';
import { estimateCyrillicWidthPx, estimateIpaWidthPx } from './underlay-widths';

/**
 * N.10b: the sigla for a syllable the resolver declined to transcribe.
 *
 * DANN'S RULING, 8 August 2026, and his reasoning is the point: "Human beings
 * will see a question mark sigla and know to seek out a legend. That's what is
 * important here, not the semantics of the sigla itself." A typeset `[?]` was
 * built first and he rejected it, correctly: set in a text face on the IPA
 * line it reads as content, and nothing about it says look this up. A drawn
 * mark in a colour the transcription never uses reads as apparatus.
 *
 * It is the same traced question mark `PageFooter.svelte` already draws for
 * Transcribe's `inferred`, deliberately reused rather than invented. That
 * carries a known ambiguity, put to Dann and accepted by him: on Transcribe
 * the glyph means "the engine had no entry and guessed", here it means
 * "nothing was printed at all". He ruled the recognisability worth more than
 * the distinction.
 *
 * The path lives HERE, in the module that draws it on the page, and
 * `PageFooter` imports it for the legend circle, so the mark and its legend
 * entry cannot drift into being two different glyphs.
 *
 * Markup's own accent, and a colour the underlay's ink and the acoustic marks leave alone.
 */
export const WITHHELD_SIGLA = {
	/** The traced glyph's own coordinate box, from `PageFooter.svelte`. */
	x: 208,
	y: 315,
	w: 493,
	h: 751,
	path: 'M426.5 348.1c-53.8 4.4-96.8 20.7-133.1 50.3-29.3 23.9-51.8 62.6-59.9 103.1-2.1 10.7-4.5 30.4-4.5 37.7v2.8h125.9l.5-3.3c.3-1.7 1-6.6 1.6-10.7 2.7-18.4 10.2-33.1 23.5-46.6 16.8-16.8 34.3-24.3 61.2-26 38.3-2.5 72.4 14.5 86.7 43.1 5.9 11.7 7.1 17.9 7 35.5 0 16.9-1.7 25.8-6.8 37.4-7.6 17.3-25.5 34.2-57.4 54.6-41.3 26.4-54.8 36.7-66.3 50.6-25.5 30.8-32.8 56.2-31.3 108.6l.7 22.8h123.4l.6-18.8c.6-21.6 2.2-29.7 8.7-42.8 4.6-9.4 14.3-21.1 25.1-30.2 7.7-6.6 31.6-22.8 51-34.6 50.9-31.1 79.7-68 89.8-115.1 8.2-38 3.5-81.4-12.4-114-23.1-47.4-71.3-82.9-132.5-97.4-29.8-7.1-68.2-9.7-101.5-7m2 538c-18.7 1.7-38 12-50 26.7-11.4 13.7-15.9 26.8-15.9 45.7 0 8.3.6 14 1.8 18.5 6.2 22.6 23.2 41.1 45.5 49.4 9.8 3.6 15.9 4.6 29 4.6 13.8 0 24.8-2.6 36.2-8.6 38.6-20.3 51-69.7 26.3-105-11.7-16.7-32.4-29.1-51.4-30.9-3.6-.3-8.1-.7-10-.9s-7.1 0-11.5.5',
	colour: TURNING_COLOUR,

	// THE RING, and it is the sigla's graphic identity rather than decoration.
	// Dann, 8 August: "Our siglas are enclosed in a circle. This is a visual
	// identifier." Measured off the two places that already draw one, which
	// agree exactly: `WordStack.svelte:326-338`, the inline mark on Transcribe's
	// page, and `PageFooter.svelte`'s `.legend-circle`. Both are a 16px circle
	// with a 1px ring around a 9px glyph.
	//
	// SCALED TO 75 PERCENT HERE, ratio preserved, because 16px does not fit this
	// page: `cyrY = ipaY + 16` when this was measured (it is 20 since N.141),
	// so a full-size ring centred on the IPA line would sit on the Cyrillic
	// beneath it. 16:1:9 becomes 12:0.75:6.75.
	/** Outer diameter of the ring. 16 x 0.75. */
	diameterPx: 12,
	/** Ring thickness. 1 x 0.75. */
	ringPx: 0.75,
	/** Glyph height inside the ring. 9 x 0.75, holding the 9:16 proportion. */
	glyphPx: 6.75,
	/**
	 * How far the ring's centre sits above the IPA baseline, so the mark reads
	 * as occupying the same optical band as the transcription it stands in for
	 * rather than hanging below it. Leaves the ring's foot about 4.5px clear of
	 * the Cyrillic line's cap.
	 */
	baselineLiftPx: 3.5,
} as const;

/**
 * The ink width the spacing engine must reserve: the ring, not the glyph.
 *
 * 12px, which is within a whisker of the 12.72px the typeset `[?]` measured,
 * so the column spacing Dann walked on 8 August is unchanged by the switch to
 * a sigla. Still wider than a one-letter Cyrillic syllable (`я`, 7.31px),
 * which is why it is fed to `underlayHalfWidth` at all.
 */
const WITHHELD_SIGLA_WIDTH_PX = WITHHELD_SIGLA.diameterPx;

/**
 * Half the rendered width of an event's underlay: the wider of its Cyrillic
 * syllable and its IPA, both measured from real glyph advances rather than a
 * character count (`underlay-widths.ts`).
 *
 * Halved because both lines are centre-anchored on the notehead. The one
 * exception is a melisma-opening syllable, which is left-anchored (Gould r5)
 * and therefore extends its FULL width rightward: that is safe to ignore
 * here, because the columns following a melisma opening carry no syllable at
 * all by the data model, so there is nothing for it to collide with.
 */
export function underlayHalfWidth(ev: VocalLineEvent, options: StaffRenderOptions, side: 'left' | 'right'): number {
  // N.55b R6: a pairing's Cyrillic outranks the score's, because a score
  // with no underlay has none and the singer's decision is the only text
  // there is.
  const cyr = wordUnder(ev, options);
  // N.10b: the withheld sigla occupies the IPA line's slot, so it is ink this
  // function must measure exactly as it measures a transcription. Ink the
  // spacing engine cannot see is ink that collides.
  // Row 163: a trailing # is drawn apart (`break-mark.ts`) and hangs to the right only.
  const { ipa, brk } = splitBreak(options.ipaPreview?.[ev.id] ?? '');
  const sigla = !ipa && !brk && options.withheldIpa?.has(ev.id) === true;
  if (!cyr && !ipa && !brk && !sigla) return 0;
  return underlayHalves(cyr ? estimateCyrillicWidthPx(cyr, CYR_FONT_SIZE) : 0, ipa ? estimateIpaWidthPx(ipa, IPA_FONT_SIZE) : 0, sigla ? WITHHELD_SIGLA_WIDTH_PX : 0, brk, IPA_FONT_SIZE)[side];
}

/**
 * The minimum x-advance from one event's column to the next, and the SINGLE
 * definition of it: `page-layout.ts` calls this rather than mirroring the
 * arithmetic, because that file's own comment warned that a renderer spacing
 * change would otherwise drift silently away from the pagination estimate.
 *
 * Three terms compete and the widest wins:
 *   1. `minGap`, the floor;
 *   2. the duration term, `pxPerWhole` per whole note (still strictly
 *      proportional, which Gould p. 40 prints as the version NOT to use;
 *      contradiction 38, not addressed here);
 *   3. the TEXT term, new in N.6b-1: half the previous column's underlay plus
 *      half this one's, plus half a stave-space of clearance. Gould r8 makes
 *      vocal spacing answer to syllable width as well as rhythm, and r235
 *      sets that half-stave-space as the hard floor with nothing colliding.
 *
 * Before this existed the IPA line held one character, so text width never
 * governed. N.5 gave it full syllable transcriptions and the columns began to
 * collide on the printed page.
 */
/** Half the drawn width of a hyphen: its ink spans `hx ± HYPHEN_HALF`. */
export const HYPHEN_HALF = 2.5;
/** The padding each side of a hyphen's ink, in px. The hyphen loop's `± 2`. */
export const HYPHEN_PAD = 2;
/**
 * The least gap between two syllables' ink, in px, that holds a hyphen and its
 * clearance: the hyphen's width plus a pad each side. N.129 step 2, applied
 * only between two syllables of ONE word (`joinsWord`). DESK INFERENCE from
 * Dann's ruling of 2026-09-14, his to wave off: 9 px is what the drawing loop
 * already demands (`from = right + 2`, `to = left - 2`, hyphen 5 wide), so the
 * spacer now reserves exactly what the loop needs and the loop never omits.
 */
export const HYPHEN_GAP_PX = HYPHEN_HALF * 2 + HYPHEN_PAD * 2;
/**
 * N.155. How far the CENTRE of a line-end hyphen sits right of the last
 * syllable's ink: the same pad an in-system hyphen keeps, then half the mark.
 * DESK DEFAULT, Dann rules on it at the walk. It is the one value that says
 * "immediately after the syllable"; to push the hyphen toward the right margin
 * instead, change this line (or make it a function of the system's width).
 */
export const LINE_END_HYPHEN_OFFSET_PX = HYPHEN_PAD + HYPHEN_HALF;

/**
 * The IPA row's size and its face. It and `CYR_FONT_SIZE` are absolute px that do NOT scale with
 * `lineGap`: the correct value against Gould r12 (lyric x-height about one stave-space) has never
 * been measured, and is held pending a render at three `lineGap` values. Each is both the drawn
 * and the measured size, so when they are scaled there is one place to change.
 */
export const IPA_FONT_SIZE = 12;
export const IPA_FONT_FAMILY = "'IPA Vowel Sans', sans-serif";
/**
 * The Cyrillic row's size, in page units. It is the size the row is drawn at
 * AND the size `underlay-widths.ts` measured its table at, so it is one number.
 */
export const CYR_FONT_SIZE = 12.5;
/**
 * The Cyrillic row's face: Source Serif 4, the face `underlay-widths.ts` measured
 * its table from (N.129, ruled by Dann 2026-09-20: Cyrillic the singer reads is
 * serif). It mirrors `--font-serif` in `apps/web/src/app.css`. Drawn on the row
 * itself, because the SVG root is Source Sans 3 and also feeds measure numbers,
 * tuplet numerals and time-signature digits, which are not Cyrillic.
 * The table is pinned to opsz=12.5, so N.153, which re-engraves a measure at its
 * own size, must re-instance it at that opsz rather than rescale it.
 */
export const CYR_FONT_FAMILY = "'Source Serif 4', Georgia, 'Times New Roman', serif";

/**
 * How far the Cyrillic baseline sits below the IPA baseline, in page units.
 *
 * IT WAS 16, AND N.141 WIDENED IT TO 20. Ruled by Dann 2026-09-15, in
 * advance, for the case where the selection squircle would not fit: *"increase
 * the space between the Cyrillic parent and its IPA child to accommodate the
 * squircle's bottom edge cleanly."* The squircle encloses the IPA row's full
 * ink, descenders included, and stops short of the Cyrillic row, both sides
 * taken from the FACE's metrics (`docs/memory/OPEN.md` §N.141).
 *
 * MEASURED 2026-09-15 in Chrome, as `fontBoundingBox` on the page's own faces:
 * IPA Vowel Sans at 12 descends 3 below its baseline, Source Sans 3 at 12.5 rises 13
 * above its own. The browser returns both as whole numbers, so each carries
 * about half a unit of rounding and the sum about one. At 16 the IPA row's
 * descent and the Cyrillic row's ascent met exactly: no room for the box's
 * edge. The box's outer edge needs descent 3 plus its 2-unit stroke, so the
 * rows touch the box at 18 and 19 leaves one unit of air, which the rounding
 * can eat. 20 is the smallest value that keeps air under the worst case: two
 * units nominal, one at worst.
 *
 * NAMED COST, accepted by the same ruling: every system is four units taller.
 */
export const IPA_TO_CYR_BASELINE = 20;

/**
 * Keep a hyphen's INK inside the gap between two syllables (N.11).
 *
 * The placement loop nudges a hyphen 8 px right when it would sit under a
 * note column. That nudge is unconditional, rightward only, and unbounded,
 * so in a tight pair it pushed the ink inside the following glyph: Dann at
 * the browser, 2026-08-06, found it through «я» in «та-я», through «го» in
 * «е-го», and twice more on Kabalevsky page 2.
 *
 * The gap `[from, to]` is measured from real ink edges by the caller. The
 * hyphen is centred on `hx` and draws `HYPHEN_HALF` either side, so the legal
 * window for the CENTRE is `[from + half, to - half]`.
 *
 * When the gap is narrower than the hyphen itself that window is empty and
 * there is no correct answer; the centre of the gap is the least-bad one,
 * overhanging both neighbours slightly rather than one of them entirely.
 * N.129 step 2: Dann ruled against omission (2026-09-14, "I don't want Ilya
 * dropping hyphens"), and `columnAdvance` now reserves `HYPHEN_GAP_PX` inside
 * a word, so this overhang case is a guard that should not be reached.
 */
export function clampHyphenX(hx: number, from: number, to: number, half = HYPHEN_HALF): number {
  if (to - from < half * 2) return (from + to) / 2;
  return Math.min(Math.max(hx, from + half), to - half);
}

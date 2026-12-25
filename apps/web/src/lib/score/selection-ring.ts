/**
 * The box that marks the taken note, as numbers that MELODY's page and the Loupe both read. The page builds the ring in its
 * SVG; the Loupe renders its own held measure and draws its own ring at the same stroke and reach. `ringBox` turns a taken
 * note's rendered ink into the ring's box.
 *
 * The proportions are Dann's (2026-08-28), chosen by eye against full pages. The height follows the system's IPA baseline
 * (Dann 2026-09-15).
 */

import { CYR_FONT_SIZE, IPA_FONT_FAMILY, IPA_FONT_SIZE, IPA_TO_CYR_BASELINE } from '@ilya/score-parser';

/* The ring's numbers live in `@ilya/score-parser` (`ring-geometry.ts`), because the renderer leaves room for the red
   crossing ring and must read the same padding and stroke. */
import { drawnBox, glyphInk, inkCanvas, ownMarks, staffOfHit } from './event-ink';
import { RING_MIN_W, RING_PAD_X, RING_PAD_Y, RING_STROKE } from '@ilya/score-parser';
export { RING_MIN_W, RING_PAD_X, RING_PAD_Y, RING_RADIUS, RING_REACH, RING_STROKE } from '@ilya/score-parser';

/** The ring's box, in the system's own user units. */
export interface RingBox {
	x: number;
	y: number;
	width: number;
	height: number;
}

/* The ring is a drawn `<rect>`, not a CSS `outline`. An outline boxes an element's layout box, and the layout box of an SVG
   `<text>` is the font's line box: a notehead measures 88 user units tall where its ink is about ten, so the outline would
   run past the system's viewBox and lose its top edge.

   Its height comes from the staff, not from the note: a tall box that spans the stave (Dann 2026-08-28). The vertical extent
   is the union of the stave, recovered from the tap rectangle as `tapBand` recovers it, the stem, and the notehead's ink, so
   a note above the top line stays inside its own mark. The notehead's ink decides where the box sits across the page and how
   wide it is. The renderer crops each system to its ink less one space, and the staff is ink, so the box stays inside the
   viewBox.

   It is for display only: `pointer-events: none`, added by the pane and not by the renderer, so it is in no exported file. */
/* ── The box's proportions ── Chosen by eye against full pages (Dann 2026-08-28): the mark must be subtle and still catch the
   eye despite its muted colour. Measured at one unit to the pixel: a stave space is 5.5, a bare note's ink is 7 wide by 22
   tall, note-to-note ink gaps run 9.19 to 39.01 with a median of 20.99, and an accidental's ink is 3.63 to 5.24 wide. */

/** One element's box: a glyph's ink, or any other element's geometry. */
function markBox(el: Element): { top: number; bottom: number; left: number; right: number } | null {
	if (el.tagName === 'text') return glyphInk(el);
	const b = drawnBox(el);
	return b && { top: b.y, bottom: b.y + b.height, left: b.x, right: b.x + b.width };
}

/**
 * A note's OWN ink: its group's marks and everything bound to it by
 * `data-of-event` (the accidental, its brackets, the augmentation dot).
 * The width is the glyphs' alone, as ruled 2026-08-28: the stem only ever
 * reaches up or down. N.141 leaves the analysis layer out: the turning
 * notehead and its marks are not the note's notation, and Dann ruled
 * 2026-09-14 that the ring encloses the notehead, its accidental, its dot
 * and its own stem.
 */
function eventInk(
	scope: Element,
	group: Element,
	id: string,
): { top: number; bottom: number; left: number; right: number } | null {
	let top = Infinity;
	let bottom = -Infinity;
	let left = Infinity;
	let right = -Infinity;
	for (const el of ownMarks(scope, group, id)) {
		if (el.parentElement === group && el.hasAttribute('data-analysis')) continue;
		const box = markBox(el);
		if (!box) continue;
		top = Math.min(top, box.top);
		bottom = Math.max(bottom, box.bottom);
		if (el.tagName === 'text' || el.hasAttribute('data-of-event') || el.hasAttribute('data-verse-of-event')) {
			left = Math.min(left, box.left);
			right = Math.max(right, box.right);
		}
	}
	return Number.isFinite(top) ? { top, bottom, left, right } : null;
}

/**
 * The system's IPA baseline, as drawn. Read off the IPA row where the
 * system prints one, or off the Cyrillic row `IPA_TO_CYR_BASELINE` below
 * it where every note on the system is a melisma or unplaced. Null where
 * the system has no underlay at all.
 */
export function hasUnderlay(sys: Element): boolean {
	return ipaBaselineOf(sys) !== null;
}

function ipaBaselineOf(sys: Element): number | null {
	let ipa = -Infinity;
	let cyr = -Infinity;
	for (const t of sys.querySelectorAll('text')) {
		/* A measure number (N.126) shares the Cyrillic row's size by ruling,
		   so it has to be named out or it reads as that row. */
		if (t.hasAttribute('data-analysis') || t.hasAttribute('data-bar-number') || t.hasAttribute('data-verse-label')) continue;
		const y = Number(t.getAttribute('y'));
		if (!Number.isFinite(y)) continue;
		if ((t.getAttribute('font-family') ?? '').includes('IPA Vowel Sans')) ipa = Math.max(ipa, y);
		else if (Number(t.getAttribute('font-size')) === CYR_FONT_SIZE) cyr = Math.max(cyr, y);
	}
	if (Number.isFinite(ipa)) return ipa;
	return Number.isFinite(cyr) ? cyr - IPA_TO_CYR_BASELINE : null;
}

/**
 * The IPA FACE's descent at the row's size: how far below its baseline the
 * face declares its ink may go. A property of the font, known before any
 * syllable is drawn, so it is the same for every note on every system,
 * ruled by Dann 2026-09-15. Chrome returns it as a whole number, so it
 * carries about half a unit of rounding. Zero where the canvas cannot say.
 */
function ipaFaceDescent(): number {
	const ctx = inkCanvas();
	if (!ctx) return 0;
	ctx.font = `${IPA_FONT_SIZE}px ${IPA_FONT_FAMILY}`;
	const d = ctx.measureText('a').fontBoundingBoxDescent;
	return Number.isFinite(d) && d > 0 ? d : 0;
}

/**
 * The group that holds a taken entry's own marks, found from its hit
 * rectangle: a note's `[data-event-id]` group, or a rest's.
 *
 * A REST'S GROUP IS ANONYMOUS, by the renderer's choice (`staff-renderer.ts`,
 * N.92 clause 5: `data-event-id` is how `restOrNoteInk` tells a rest's glyph
 * from a note's), and it holds exactly the hit rectangle and the rest's
 * glyph. So a hit rectangle with no `[data-event-id]` above it takes its own
 * parent, and `ringBox` reads the glyph from there as it reads a notehead.
 * Calm-loupe slice 7, 2026-09-28: one squircle for every stop. Before this a
 * taken rest drew no ring on either surface.
 */
export function entryGroup(hit: Element): Element | null {
	const note = hit.closest('[data-event-id], [data-verse-event-id]'); // a later verse's copy carries the second (`render-seam.ts`)
	if (note) return note;
	const own = hit.parentElement;
	return own && own.tagName === 'g' && own !== hit.closest('[data-system], [data-verse-system]') ? own : null;
}

/**
 * The box of the ring for the taken note `id`, or null wherever the page has
 * drawn none: a tap rectangle with no stave height, a group outside any
 * `[data-system]`, or a note with no ink to measure.
 *
 * `hit` is the note's `[data-hit]` rectangle and `group` the `[data-event-id]`
 * group that holds it. The system is found from the group, so the caller
 * passes only the elements it already has.
 */
export function ringBox(hit: Element, group: Element, id: string): RingBox | null {
	/* THE STAVE, off the tap rectangle. */
	const staff = staffOfHit(hit);
	if (!staff) return null;
	const { staffTop, gap } = staff;
	const staffBottom = staffTop + 4 * gap;

	const sysEl = group.closest('[data-system], [data-verse-system]');
	if (!sysEl) return null;

	/* ── THE SQUIRCLE'S GRAMMAR, N.141 STEP 1 ───────────────────────────
	   Ruled by Dann 2026-09-14 and 2026-09-15, in `docs/memory/OPEN.md`
	   §N.141. The WIDTH still follows the taken note's own ink, notehead,
	   accidental and dot. The HEIGHT does not follow the width: the bottom
	   is the IPA baseline, shared by every ring on a system, and the top is
	   a floor of one stave space above the stave, higher for a note whose
	   own ink reaches higher (Dann, 2026-09-20; the top is set below).
	   `RING_ASPECT` is gone, by his ruling of 2026-09-15: "the new grammar
	   wins and `RING_ASPECT` stops being a height floor". The portrait feel
	   survives as `RING_MIN_W`. */
	const own = eventInk(sysEl, group, id);
	if (!own || !Number.isFinite(own.left) || !Number.isFinite(own.right)) return null;

	/* The width holds the note and its IPA syllable (Dann 2026-09-15): *"We need to ask Ilya to consider the IPA when it builds
	   squircles, not just the musical notation."* The box spans both extents, each with the same clearance: the notation's ink,
	   and the syllable's rendered ink, stress mark and superscripts included, found by the renderer's `data-ipa-of` handle. A
	   withheld syllable's sign stands in the same slot and is held the same way. A note with no syllable keeps the notation's
	   width alone.

	   The Cyrillic is not read here: it is outside the box (Dann 2026-09-14). A wider box may reach its neighbours on the page,
	   and a minimum keeps a bare notehead from being shrink-wrapped. */
	let left = own.left;
	let right = own.right;
	for (const el of sysEl.querySelectorAll(
		`[data-ipa-of="${CSS.escape(id)}"], [data-verse-ipa-of="${CSS.escape(id)}"], [data-withheld="${CSS.escape(id)}"]`,
	)) {
		const box = markBox(el);
		if (!box) continue;
		left = Math.min(left, box.left);
		right = Math.max(right, box.right);
	}
	const width = Math.max(RING_MIN_W, right - left + RING_PAD_X * 2);
	const centreX = (left + right) / 2;

	/* THE TOP: ONE STAVE SPACE ABOVE THE STAVE, AND HIGHER FOR A NOTE THAT
	   REACHES HIGHER. Ruled by Dann 2026-09-20, amending his rulings of
	   2026-09-14 and 2026-09-15 (`docs/memory/OPEN.md` §N.141): *"the minumum
	   default should capture the distance between the IPA baseline and maybe
	   one space above the stave? And notes that require more height (such as
	   those above the staff on ledger lines) will get that extra height but
	   the bottom of the squircle will always line up with its siblings."*

	   The floor IS the top, with no `RING_PAD_Y` on the vertical: the edge sits
	   one space above the stave, and a note whose own ink stands higher (notehead,
	   accidental, dot or its own stem, from `eventInk`) gets the same space above
	   that ink. It grows upward only. y grows downward, so `Math.min` takes
	   whichever is higher on the page.

	   EVERY INPUT BELONGS TO THE TAKEN NOTE OR TO THE STAVE. The system's other
	   notes are not read, which is why the page, whose `sysEl` is a system, and
	   the loupe, whose `sysEl` is one measure, give the same box for the same
	   note with nothing passed between them. A beam is not a note's own ink in
	   this sense and may be bisected, ruled 2026-09-14, so beams are not read
	   (`eventInk` reads a group's marks and what is tagged `data-of-event`).
	   The arithmetic is `ringSpan`'s, below, shared with the caret's ring. */
	const { top, bottom } = ringSpan(sysEl, staffTop, staffBottom, gap, own);
	return { x: centreX - width / 2, y: top, width, height: bottom - top };
}

/**
 * The ring's top and bottom, for any mark the ring encloses: `own` is that
 * mark's ink (a note's, a rest's, or a caret's arrowheads). One grammar for
 * every stop, so every ring on a system shares its bottom edge.
 */
function ringSpan(
	sysEl: Element,
	staffTop: number,
	staffBottom: number,
	gap: number,
	own: { top: number; bottom: number },
): { top: number; bottom: number } {
	const highest = Math.min(staffTop, own.top);
	let top = highest - gap;

	/* THE BOTTOM ENCLOSES THE IPA ROW'S FULL INK, descenders included, and
	   stops short of the Cyrillic row. RULED BY DANN 2026-09-15, overruling
	   the desk's midpoint: *"The musical notation is effectively the pitch,
	   and the IPA is the vowel. I want both captured to the exclusion of the
	   original Cyrillic."* So the stroke's INNER edge sits on the IPA face's
	   descent below the IPA baseline: the face's metric, not the glyphs on
	   the system, so a syllable without a descender, and a melisma with no
	   syllable at all, get the same box as one carrying ɲ (his ruling of
	   2026-09-14: "as if there were a verbatim vowel printed there"). Every
	   box on a system shares this edge, and Dann's amendment of 2026-09-20
	   keeps it: the bottom always lines up with its siblings.

	   THE CYRILLIC IS OUTSIDE BY CONSTRUCTION, not by a clamp here: the
	   renderer sets the Cyrillic baseline `IPA_TO_CYR_BASELINE` below the
	   IPA baseline, and that constant was widened for exactly this box.

	   A system with no underlay at all keeps the note's own bottom, padded. */
	const ipaBaseline = ipaBaselineOf(sysEl);
	let bottom =
		ipaBaseline !== null
			? ipaBaseline + ipaFaceDescent() + RING_STROKE / 2
			: Math.max(own.bottom, staffBottom) + RING_PAD_Y;

	/* NEVER TRUNCATED. Kept, and it must not silently change a height: the
	   renderer leaves one stave-space of headroom above a system's highest ink,
	   and the top is held inside the viewBox with its stroke, moving down
	   rather than the box being cut. It cannot pass the note's own highest
	   ink, which is inside the viewBox to begin with. */
	const vb = (sysEl.getAttribute('viewBox') ?? '').split(/\s+/).map(Number);
	if (vb.length === 4 && Number.isFinite(vb[1]) && Number.isFinite(vb[3])) {
		const bleed = RING_STROKE / 2;
		top = Math.min(Math.max(top, vb[1] + bleed), highest);
		bottom = Math.min(bottom, vb[1] + vb[3] - bleed);
	}
	return { top, bottom };
}

/**
 * The ring around a CARET, where the bar stands in a gap (calm-loupe slice 7,
 * 2026-09-28, desk default under Dann's delegation: "one mark for every stop").
 * Dann's words on the walk: *"the squircle doesn't capture the carets as I
 * expected."*
 *
 * `x` is the caret's line and `half` the ring's half-width to its stroke's
 * centre, which the caller sizes against the gap's own room. The top and
 * bottom are `ringBox`'s (`ringSpan`): one stave space above the stave, and
 * the IPA row's descent below, so the ring lines up with its siblings. The
 * arrowheads reach 0.6 of a space past the stave (THE CARET, clause 4), inside
 * both edges.
 */
export function caretRingBox(sysEl: Element, x: number, half: number, staffTop: number, gap: number): RingBox {
	const staffBottom = staffTop + 4 * gap;
	const { top, bottom } = ringSpan(sysEl, staffTop, staffBottom, gap, {
		top: staffTop,
		bottom: staffBottom + gap * 0.6,
	});
	return { x: x - half, y: top, width: half * 2, height: bottom - top };
}

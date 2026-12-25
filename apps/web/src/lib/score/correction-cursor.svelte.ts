/**
 * Where the Corrections panel's bar stands: on an entry, or in a gap between two entries.
 *
 * The page, the Loupe, the drawer, and the dock all read the selection, so the fields are `$state`. The line the bar walks
 * belongs to the song document's corrections, so the page hands in `line`. `cursor` and `inGap` are getters, for the reason
 * `correction-verbs.svelte.ts` gives.
 *
 * `selectedEventId` is the entry; `gapAfter` is the gap; the two are mutually exclusive. `undefined` means the bar is not in
 * a gap, and `null` means the gap before the first entry: three states need three values, or the one place a part can be
 * extended from its head could not be reached.
 */
import type { VocalLineEvent } from '@ilya/score-parser';
import { previousEntry, stepCursor, type Cursor } from './entry';

export class CorrectionCursor {
	selectedEventId = $state<string | null>(null);
	gapAfter = $state<string | null | undefined>(undefined);
	/** Cause 1c. The measure whose caret run the bar stands in, while it is in a gap. */
	gapMeasure = $state<number | undefined>(undefined);

	readonly #line: () => readonly VocalLineEvent[];
	readonly #gapsAreStops: () => boolean;

	/**
	 * `line` returns the line as the page draws it, corrections applied.
	 * `gapsAreStops` answers whether the carets are drawn right now
	 * (`LoupePanel.caretsShown`); it defaults to always, the walk before the
	 * calm-loupe brief.
	 */
	constructor(line: () => readonly VocalLineEvent[], gapsAreStops: () => boolean = () => true) {
		this.#line = line;
		this.#gapsAreStops = gapsAreStops;
	}

	get cursor(): Cursor | null {
		return this.gapAfter !== undefined
			? {
					kind: 'gap',
					after: this.gapAfter,
					...(this.gapMeasure !== undefined ? { measureIndex: this.gapMeasure } : {}),
				}
			: this.selectedEventId
				? { kind: 'entry', id: this.selectedEventId }
				: null;
	}

	get inGap(): boolean {
		return this.gapAfter !== undefined;
	}

	/* The two verbs are arrow fields so the page can hand them to a
	   component as they are, without a wrapper to keep `this`. */

	/** The one function that writes `selectedEventId` and `gapAfter` together. */
	set = (next: Cursor | null): void => {
		if (!next) {
			this.selectedEventId = null;
			this.gapAfter = undefined;
			this.gapMeasure = undefined;
			return;
		}
		if (next.kind === 'entry') {
			this.selectedEventId = next.id;
			this.gapAfter = undefined;
			this.gapMeasure = undefined;
		} else {
			this.selectedEventId = null;
			this.gapAfter = next.after;
			this.gapMeasure = next.measureIndex;
		}
	};

	/**
	 * A BAR LEFT STANDING IN A GAP (loupe remainder brief, item 5). Closing the
	 * panel, or choosing Syllables, hides the carets; a bar still in a gap then
	 * has no caret to show where it is, and nothing is drawn until the next
	 * arrow. This moves it to the gap's anchor, the entry it follows, so the
	 * squircle is back on a note. DESK DEFAULT 2026-09-30 (the brief). A head
	 * gap has no entry before it, so it takes the first entry after it, a CODE
	 * DEFAULT. A bar on an entry, or nowhere, is left alone.
	 */
	leaveGap = (): void => {
		const c = this.cursor;
		if (c?.kind !== 'gap') return;
		const line = this.#line();
		const anchor = previousEntry(line, c);
		if (anchor) return this.set({ kind: 'entry', id: anchor.id });
		const after = stepCursor(line, c, 1);
		if (after?.kind === 'entry') this.set(after);
	};

	/**
	 * The stepper, and the DRAWER's Previous and Next note.
	 *
	 * N.92 slice 3 moved it from `neighbourId` onto `stepCursor`, so it walks
	 * entry, gap, entry rather than note to note. Two things changed with it:
	 * a rest is now a place the bar can stand, because that slice converts one
	 * back to a note, and the gaps between entries are places, because that
	 * slice enters entries into them.
	 *
	 * THE CURSOR STOPS ONLY WHERE THE SINGER CAN SEE A STOP (calm-loupe
	 * brief, desk default 2026-09-28). With no carets drawn, a gap is walked
	 * past to the entry beyond it, and a walk from a gap lands on the next
	 * entry in that direction. At the end of the line the bar stays where it
	 * stood rather than landing in a gap nobody can see.
	 */
	move = (direction: 1 | -1): void => {
		const c = this.cursor;
		if (!c) return;
		const line = this.#line();
		let next = stepCursor(line, c, direction);
		if (!this.#gapsAreStops()) {
			while (next?.kind === 'gap') next = stepCursor(line, next, direction);
		}
		/* CAUSE 1c. A gap stepped into from an entry is the gap the singer sees
		   from that entry's measure: Left from the first entry of k lands on k's
		   head caret, which is also k − 1's tail, and the loupe stays on k. */
		if (c.kind === 'entry' && next?.kind === 'gap') {
			const measureIndex = line.find((e) => e.id === c.id)?.measureIndex;
			if (measureIndex !== undefined) next = { ...next, measureIndex };
		}
		if (next) this.set(next);
	};
}

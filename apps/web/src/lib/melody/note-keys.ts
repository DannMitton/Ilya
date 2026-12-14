/**
 * note-keys.ts: MELODY's notes from the keyboard (freeze scope review, must-fix 6, 2026-12-14; WCAG pass of
 * 2026-11-22, barriers 1 and 2, `docs/sessions/report-sonnet-wcag-pass_r1_2026-11-22.md`).
 *
 * The notes are `data-hit` rectangles inside an SVG the pane injects as a string, so they answered a mouse
 * click only, and a keyboard user could never open the Loupe. This module makes them one composite widget
 * with a roving tabindex, the pattern the app's tablists already use:
 *
 * - Tab reaches the score once, on the taken note or else the first note, and leaves it on the next Tab.
 * - ArrowRight and ArrowLeft move between notes, Home and End to the first and last. Each note is a
 *   `role="button"` named by its bar and its pitch, in ratified words (`loupe.measureTagShort`,
 *   `spokenPitchLabel`, `loupe.rest`).
 * - Enter or Space takes the note and opens the Loupe, as a tap does, and focus moves into the Loupe.
 * - When the Loupe closes, Escape included, focus comes back to the note the Loupe last held.
 *
 * ArrowUp and ArrowDown are not claimed: with a note taken they change its pitch (`correction-keys.ts`),
 * and they must keep doing that wherever focus stands. ArrowLeft and ArrowRight on a focused note stop
 * here, so they move focus and not the Loupe's cursor.
 *
 * Plain DOM, no state of its own beyond the note to return to, so `MarkupPane.svelte` and the page stay
 * under their line ceilings (`scripts/ratchets.json`).
 */

/** The selector for a note's rectangle on a MELODY page. A later pass's copy (`data-verse-hit`) picks its source note, so it is left to the pointer. */
export const NOTE_HIT = '.score-page [data-hit]';

export interface NoteKeysDeps {
	/** The note's accessible name, or null to leave the rectangle as it is drawn. */
	label: (id: string) => string | null;
	/** Takes the note; `open` asks the page to raise the Loupe on it. */
	pick: (id: string, open: boolean) => void;
}

const idOf = (el: Element) => el.getAttribute('data-hit') ?? '';

/**
 * Gives every note on the pages under `root` its role, its name, and its place in the roving order. Run
 * again after every render: `{@html}` replaces the SVG, and its rectangles with it.
 */
export function seatNotes(root: ParentNode, selected: string | null, label: NoteKeysDeps['label']): void {
	const hits = [...root.querySelectorAll(NOTE_HIT)];
	const current = (selected && hits.find((el) => idOf(el) === selected)) || hits.find((el) => el.getAttribute('tabindex') === '0') || hits[0];
	for (const el of hits) {
		const name = label(idOf(el));
		if (!name) continue;
		el.setAttribute('role', 'button');
		el.setAttribute('aria-label', name);
		el.setAttribute('tabindex', el === current ? '0' : '-1');
	}
}

/** Moves the roving stop to `to` and focuses it. */
function rove(hits: Element[], to: Element): void {
	for (const el of hits) el.setAttribute('tabindex', el === to ? '0' : '-1');
	(to as HTMLElement | SVGElement).focus();
}

/** Focuses the Loupe once it has drawn, for a few frames at most: it rises a frame or two after the pick. */
function focusLoupe(tries = 6): void {
	const loupe = document.querySelector<HTMLElement>('.loupe');
	if (loupe) loupe.focus({ preventScroll: true });
	else if (tries > 0) requestAnimationFrame(() => focusLoupe(tries - 1));
}

/**
 * The keyboard on the score, and the way back from the Loupe. Returns the listener's removal. `returnTo`
 * is the note to come back to; the pane calls `back` when the selection clears.
 */
export function createNoteKeys(root: HTMLElement, d: NoteKeysDeps) {
	let returnTo: string | null = null;
	const onKey = (e: KeyboardEvent) => {
		const el = (e.target as Element | null)?.closest?.('[data-hit]');
		if (!el || !root.contains(el) || e.metaKey || e.ctrlKey || e.altKey) return;
		const hits = [...root.querySelectorAll(NOTE_HIT)].filter((h) => h.hasAttribute('role'));
		const at = hits.indexOf(el);
		if (at < 0) return;
		let to: Element | undefined;
		switch (e.key) {
			case 'ArrowRight':
				to = hits[Math.min(at + 1, hits.length - 1)];
				break;
			case 'ArrowLeft':
				to = hits[Math.max(at - 1, 0)];
				break;
			case 'Home':
				to = hits[0];
				break;
			case 'End':
				to = hits[hits.length - 1];
				break;
			case 'Enter':
			case ' ':
				returnTo = idOf(el);
				d.pick(returnTo, true);
				focusLoupe();
				break;
			default:
				return;
		}
		if (to) rove(hits, to);
		e.preventDefault();
		e.stopPropagation();
	};
	root.addEventListener('keydown', onKey);
	return {
		/** The Loupe now holds `id` (the singer moved its cursor): Escape comes back there. */
		follow(id: string | null): void {
			if (id && returnTo) returnTo = id;
		},
		/** The selection cleared: if the keyboard opened the Loupe and focus has nowhere to stand, it comes back to the note. */
		back(): void {
			const id = returnTo;
			returnTo = null;
			if (!id) return;
			const active = document.activeElement;
			if (active && active !== document.body && active.isConnected && !active.closest('.loupe')) return;
			requestAnimationFrame(() => {
				const hits = [...root.querySelectorAll(NOTE_HIT)];
				const to = hits.find((h) => idOf(h) === id);
				if (to) rove(hits, to);
			});
		},
		destroy(): void {
			root.removeEventListener('keydown', onKey);
		},
	};
}

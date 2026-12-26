/**
 * The Loupe's two modes and its panel. The Loupe opens on Syllables with the panel shut, and nothing is remembered between openings (Dann
 * 2026-09-20). The state lives with the page, because `Loupe.svelte` is created and destroyed each time.
 *
 * Syllables draws no carets. Corrections draws them and holds the correction cells. The carets and the pill's fill are one condition: that mode is
 * chosen and its panel is open (`caretsShown`). Two more things follow it, so that nothing changes out of the singer's sight:
 *
 * - With no carets drawn, the arrows move from note to note and never stop on a gap.
 * - The keys that change the music work only while the correction cells are on screen: Up, Down, `+`, `-`, the digits, `.`, and Delete. Left,
 *   Right, Escape, Undo, and Redo always work.
 */
import type { LoupeMode } from './loupe';

export type { LoupeMode };

/* ── ONE KEY, ONE OWNER ─────────────────────────────────────────────────
   The mode pills are tabs, whose own arrows switch them, and the page's arrows move the cursor. With focus left on a pill, one press did both.
   So a pointer's click hands focus back, and the arrows drive the cursor. A keyboard user who tabs onto the pills keeps the arrows of a tab list,
   because the page's handler leaves alone any key aimed inside one. */

/** The page's correction keys stand down for a key aimed inside any of these. */
export const KEYS_OWNED_ELSEWHERE = 'input, textarea, select, [contenteditable="true"], [role="tablist"]';

/** Whether a keydown's target belongs to a field or a tablist, not to the cursor. */
export function keyOwnedElsewhere(target: EventTarget | null): boolean {
	const el = target as { closest?: (selector: string) => unknown } | null;
	return typeof el?.closest === 'function' && el.closest(KEYS_OWNED_ELSEWHERE) != null;
}

/**
 * Lane 192 (WCAG 2.1.4): a bare character, Delete, or Backspace edits the taken note only from the Loupe, the score, or
 * the page itself. With focus on a button elsewhere (a band of CONTROLS, GUIDE), a stray « 5 » or Delete, typed or
 * spoken to a dictation tool, changed the music. The arrows and Escape keep their way.
 */
function editsFromAfar(e: Pick<KeyboardEvent, 'key' | 'target'>): boolean {
	if (e.key.length !== 1 && e.key !== 'Delete' && e.key !== 'Backspace') return false;
	const el = e.target as { closest?: (selector: string) => unknown } | null;
	if (typeof el?.closest !== 'function') return false;
	return el.closest('button, a, summary, [role="button"]') != null && el.closest('.loupe, .score-page') == null;
}

/**
 * Lane 178 (Dann's VoiceOver walk, 2026-12-21): ESCAPE STILL LEAVES FROM A TABLIST. A keyboard user who tabs onto
 * the Loupe's mode pills, as the walk does, pressed Escape and the Loupe stayed, because the guard above handed every
 * key aimed into a tablist to the tablist, which claims only the arrows, Home, and End. Escape is the Loupe's own way
 * out (ruled 2026-08-27), so it passes. A field keeps it: a singer's Escape in a field is the field's.
 */
export function keyStandsDown(e: Pick<KeyboardEvent, 'key' | 'target'> & Partial<Pick<KeyboardEvent, 'metaKey' | 'ctrlKey'>>): boolean {
	if (!e.metaKey && !e.ctrlKey && editsFromAfar(e)) return true;
	if (!keyOwnedElsewhere(e.target)) return false;
	if (e.key !== 'Escape') return true;
	const el = e.target as { closest?: (selector: string) => unknown } | null;
	return typeof el?.closest === 'function' && el.closest('input, textarea, select, [contenteditable="true"]') != null;
}

/**
 * Whether a click on a pill should hand focus back. A pointer click carries
 * `detail` of 1 or more; Enter or Space on a focused pill fires a click with
 * `detail` 0, and that keyboard user keeps focus on the tab.
 */
export function releasesFocus(click: Pick<MouseEvent, 'detail'>): boolean {
	return click.detail > 0;
}

export class LoupePanel {
	mode = $state<LoupeMode>('syllables');
	open = $state(false);

	/** Called when a press hides carets that were drawn (loupe remainder, item 5): the page moves a bar out of a gap. */
	readonly #onCaretsHidden: () => void;

	constructor(onCaretsHidden: () => void = () => {}) {
		this.#onCaretsHidden = onCaretsHidden;
	}

	/** The carets are drawn, the pill is filled, and the gaps are stops. */
	get caretsShown(): boolean {
		return this.mode === 'corrections' && this.open;
	}

	/** Whether pitch, duration, dot, and delete keys act. */
	get musicKeys(): boolean {
		return this.caretsShown;
	}

	/* The verbs are arrow fields so the page can hand them to `<Loupe>` as
	   they are, as `CorrectionCursor`'s are. */

	/**
	 * A press on a mode pill. Choosing a mode opens its panel. A second press on the filled pill closes the panel and keeps the mode, so the
	 * chevron opens the same one again (Dann 2026-09-27).
	 */
	choose = (m: LoupeMode): void => {
		const shown = this.caretsShown;
		if (this.mode === m && this.open) {
			this.open = false;
		} else {
			this.mode = m;
			this.open = true;
		}
		if (shown && !this.caretsShown) this.#onCaretsHidden();
	};

	/** The chevron. Its `aria-expanded` names this field. */
	toggle = (): void => {
		const shown = this.caretsShown;
		this.open = !this.open;
		if (shown && !this.caretsShown) this.#onCaretsHidden();
	};

	/** The loupe closed: back to Syllables, panel shut. */
	reset = (): void => {
		this.mode = 'syllables';
		this.open = false;
	};
}
